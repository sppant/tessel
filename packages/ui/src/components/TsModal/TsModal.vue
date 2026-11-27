<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useSlots, watch } from 'vue'
import { focusFirst, trapTab } from '../../composables/useFocusTrap'
import { useScrollLock } from '../../composables/useScrollLock'

/**
 * Modal dialog rendered in a portal on `body`. Traps focus, locks body scroll and
 * restores focus to the previously focused element on close.
 *
 * SSR: the dialog is only rendered after the component has mounted on the client
 * (`open` is ignored during server render), so the server never touches
 * `document`/`window` and hydration cannot mismatch. An initially-open modal
 * therefore appears right after hydration.
 */
interface TsModalProps {
  /** Whether the dialog is open. Use with `v-model:open`. */
  open?: boolean
  /** Dialog title; labels the dialog via `aria-labelledby`. */
  title: string
  /** Optional description; wired up through `aria-describedby`. */
  description?: string
  /** Close when the overlay (scrim) is clicked. */
  closeOnOverlay?: boolean
  /** Close when Escape is pressed. */
  closeOnEsc?: boolean
}

const props = withDefaults(defineProps<TsModalProps>(), {
  open: false,
  description: undefined,
  closeOnOverlay: true,
  closeOnEsc: true,
})

const emit = defineEmits<{
  /** Emitted with `false` when the dialog asks to be closed. */
  'update:open': [value: boolean]
  /** Emitted when the dialog asks to be closed. */
  close: []
}>()

defineSlots<{
  /** Dialog body. */
  default?(): unknown
  /** Footer area, typically action buttons. */
  footer?(): unknown
}>()

const slots = useSlots()
const uid = useId()
const titleId = `${uid}-title`
const descId = `${uid}-desc`

const mounted = ref(false)
const panel = ref<HTMLElement | null>(null)
const visible = computed(() => props.open && mounted.value)

const scroll = useScrollLock()
let previouslyFocused: HTMLElement | null = null

onMounted(() => {
  mounted.value = true
})

function release(): void {
  scroll.unlock()
  const el = previouslyFocused
  previouslyFocused = null
  if (el && typeof el.focus === 'function' && el.isConnected) el.focus()
}

watch(
  visible,
  async (isOpen) => {
    if (isOpen) {
      previouslyFocused =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      scroll.lock()
      await nextTick()
      if (panel.value) focusFirst(panel.value)
    } else {
      release()
    }
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  if (visible.value) release()
})

function requestClose(): void {
  emit('update:open', false)
  emit('close')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    if (props.closeOnEsc) {
      event.stopPropagation()
      requestClose()
    }
    return
  }
  if (panel.value) trapTab(event, panel.value)
}

function onOverlayClick(event: MouseEvent): void {
  if (event.target === event.currentTarget && props.closeOnOverlay) requestClose()
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-base ease-standard"
      leave-active-class="transition-opacity duration-base ease-standard"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Scrim click is a pointer shortcut; keyboard users close with Escape or the Close button, and the real dialog is the role="dialog" child. -->
      <div
        v-if="visible"
        class="ts-modal fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 font-sans"
        data-testid="ts-modal-overlay"
        @click="onOverlayClick"
        @keydown="onKeydown"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-labelledby="titleId"
          :aria-describedby="description ? descId : undefined"
          class="ts-modal-panel relative flex max-h-full w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-surface-raised p-6 text-fg shadow-lg transition duration-base ease-standard focus-visible:outline-none"
        >
          <header class="flex flex-col gap-1 pr-10">
            <h2 :id="titleId" class="font-display text-xl text-fg">{{ title }}</h2>
            <p v-if="description" :id="descId" class="text-sm text-fg-muted">{{ description }}</p>
          </header>
          <div v-if="slots.default" class="text-base text-fg">
            <slot />
          </div>
          <footer v-if="slots.footer" class="flex flex-wrap items-center justify-end gap-2">
            <slot name="footer" />
          </footer>
          <button
            type="button"
            aria-label="Close"
            class="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-fg-muted hover:bg-subtle hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            @click="requestClose"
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
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Restrained scale-in for the panel; the duration comes from the `duration-base` utility. */
.ts-modal-panel {
  transform: scale(1);
}
.ts-modal.opacity-0 .ts-modal-panel {
  opacity: 0;
  transform: scale(0.97) translateY(var(--ts-space-1));
}
</style>
