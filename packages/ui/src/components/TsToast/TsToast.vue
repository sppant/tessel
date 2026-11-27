<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import type { ToastVariant } from './useToast'

/**
 * A single toast. `TsToaster` renders one per queued item. Danger toasts use
 * `role="alert"`, others `role="status"`. The auto-dismiss timer runs only on the
 * client and pauses while the toast is hovered or has focus within. A toast never
 * moves focus.
 */
interface TsToastProps {
  /** Short headline. */
  title: string
  /** Optional supporting text. */
  description?: string
  /** Style and semantics of the toast. */
  variant?: ToastVariant
  /** Milliseconds before the `dismiss` event fires automatically; `0` disables auto-dismiss. */
  duration?: number
}

const props = withDefaults(defineProps<TsToastProps>(), {
  description: undefined,
  variant: 'neutral',
  duration: 5000,
})

const emit = defineEmits<{
  /** Emitted when the dismiss button is used or the timer elapses. */
  dismiss: []
}>()

const role = computed(() => (props.variant === 'danger' ? 'alert' : 'status'))

const variantClass = computed(
  () =>
    ({
      neutral: 'border-border',
      success: 'border-success',
      warning: 'border-warning',
      danger: 'border-danger',
      info: 'border-info',
    })[props.variant],
)

const titleClass = computed(
  () =>
    ({
      neutral: 'text-fg',
      success: 'text-success',
      warning: 'text-warning',
      danger: 'text-danger',
      info: 'text-info',
    })[props.variant],
)

let timer: ReturnType<typeof setTimeout> | undefined
let remaining = props.duration
let startedAt = 0
let hovered: boolean = false
let focused: boolean = false

function start(): void {
  if (props.duration <= 0 || timer !== undefined) return
  startedAt = Date.now()
  timer = setTimeout(() => {
    timer = undefined
    emit('dismiss')
  }, remaining)
}

function pause(): void {
  if (timer === undefined) return
  clearTimeout(timer)
  timer = undefined
  remaining = Math.max(0, remaining - (Date.now() - startedAt))
}

function resumeIfIdle(): void {
  if (!hovered && !focused) start()
}

function onEnter(kind: 'hover' | 'focus'): void {
  if (kind === 'hover') hovered = true
  else focused = true
  pause()
}

function onLeave(): void {
  hovered = false
  resumeIfIdle()
}

function onFocusout(event: FocusEvent): void {
  const root = event.currentTarget as HTMLElement
  if (root.contains(event.relatedTarget as Node | null)) return
  focused = false
  resumeIfIdle()
}

onMounted(start)
onBeforeUnmount(() => {
  if (timer !== undefined) clearTimeout(timer)
  timer = undefined
})
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Hover/focus listeners only pause the auto-dismiss timer; the dismiss button is the interactive control. -->
  <div
    :role="role"
    :data-variant="variant"
    :class="[
      'pointer-events-auto flex items-start gap-3 rounded-lg border border-l-4 bg-surface-raised p-4 font-sans text-fg shadow-lg',
      variantClass,
    ]"
    @mouseenter="onEnter('hover')"
    @mouseleave="onLeave"
    @focusin="onEnter('focus')"
    @focusout="onFocusout"
  >
    <div class="min-w-0 flex-1">
      <p :class="['text-sm font-semibold', titleClass]">{{ title }}</p>
      <p v-if="description" class="mt-1 text-sm text-fg-muted">{{ description }}</p>
    </div>
    <button
      type="button"
      aria-label="Dismiss notification"
      class="-m-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-fg-muted hover:bg-subtle hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      @click="emit('dismiss')"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        class="h-4 w-4"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
      >
        <path d="M3 3l10 10M13 3L3 13" />
      </svg>
    </button>
  </div>
</template>
