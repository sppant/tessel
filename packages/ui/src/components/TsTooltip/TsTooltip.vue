<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'

/**
 * Tooltip shown on hover and keyboard focus of its trigger.
 *
 * Positioning is deliberately simple: the tooltip is absolutely positioned
 * relative to an inline wrapper around the trigger on the requested side. There
 * is no collision detection or flipping; choose a `placement` with enough room.
 * `aria-describedby` is added to the trigger (the first element of the default
 * slot) only while the tooltip is visible.
 */
interface TsTooltipProps {
  /** Tooltip text. */
  text: string
  /** Side of the trigger the tooltip appears on. */
  placement?: 'top' | 'bottom' | 'left' | 'right'
  /** Delay in milliseconds before showing on hover or focus. Hiding is immediate. */
  delay?: number
}

const props = withDefaults(defineProps<TsTooltipProps>(), { placement: 'top', delay: 300 })

defineSlots<{
  /** Trigger content; a single focusable element is expected. */
  default?(): unknown
}>()

const tooltipId = `${useId()}-tooltip`
const wrapper = ref<HTMLElement | null>(null)
const visible = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function clearTimer(): void {
  if (timer !== undefined) clearTimeout(timer)
  timer = undefined
}

function show(): void {
  if (visible.value) return
  clearTimer()
  if (props.delay <= 0) {
    visible.value = true
    return
  }
  timer = setTimeout(() => {
    visible.value = true
    timer = undefined
  }, props.delay)
}

function hide(): void {
  clearTimer()
  visible.value = false
}

function onFocusout(event: FocusEvent): void {
  if (!wrapper.value?.contains(event.relatedTarget as Node | null)) hide()
}

function onDocumentKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') hide()
}

function trigger(): Element | null {
  return wrapper.value?.firstElementChild ?? null
}

function setDescribedBy(on: boolean): void {
  const el = trigger()
  if (!el) return
  const tokens = (el.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .filter((t) => t && t !== tooltipId)
  if (on) tokens.push(tooltipId)
  if (tokens.length) el.setAttribute('aria-describedby', tokens.join(' '))
  else el.removeAttribute('aria-describedby')
}

// DOM work only happens in this client-side watcher (never during setup/SSR).
watch(
  visible,
  async (isVisible) => {
    await nextTick()
    setDescribedBy(isVisible)
    if (isVisible) document.addEventListener('keydown', onDocumentKeydown)
    else document.removeEventListener('keydown', onDocumentKeydown)
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  clearTimer()
  if (typeof document !== 'undefined') document.removeEventListener('keydown', onDocumentKeydown)
})

const positionClass = computed(
  () =>
    ({
      top: 'bottom-full left-1/2 -translate-x-1/2 pb-2',
      bottom: 'top-full left-1/2 -translate-x-1/2 pt-2',
      left: 'right-full top-1/2 -translate-y-1/2 pr-2',
      right: 'left-full top-1/2 -translate-y-1/2 pl-2',
    })[props.placement],
)
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Hover/focus listeners only track visibility; the wrapper itself exposes no action. -->
  <span
    ref="wrapper"
    class="relative inline-flex font-sans"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="onFocusout"
  >
    <slot />
    <!-- The outer element carries padding that bridges the gap to the trigger so the pointer can reach the tooltip (WCAG 1.4.13 hoverable). -->
    <span
      v-if="visible"
      :id="tooltipId"
      role="tooltip"
      :data-placement="placement"
      :class="['absolute z-50', positionClass]"
    >
      <span
        class="block w-max max-w-xs rounded-md border border-border bg-surface-raised px-2 py-1 text-xs text-fg shadow-md"
      >
        {{ text }}
      </span>
    </span>
  </span>
</template>
