<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'

/** A single menu entry. */
interface TsMenuItem {
  /** Identifier emitted with `select`. */
  id: string
  /** Visible label. */
  label: string
  /** Disabled items are announced as disabled and skipped by keyboard navigation. */
  disabled?: boolean
  /** Styles the item as a destructive action. */
  danger?: boolean
}

/**
 * Menu button following the WAI-ARIA menu-button pattern. The trigger opens a
 * `role="menu"` list with roving focus; Escape returns focus to the trigger.
 */
interface TsDropdownMenuProps {
  /** Trigger text. */
  label: string
  /** Menu items. */
  items: TsMenuItem[]
}

const props = defineProps<TsDropdownMenuProps>()

const emit = defineEmits<{
  /** Emitted with the item `id` when an enabled item is activated. */
  select: [id: string]
}>()

defineSlots<{
  /** Overrides the trigger content (the button itself is always rendered). */
  trigger?(): unknown
}>()

const uid = useId()
const triggerId = `${uid}-trigger`
const menuId = `${uid}-menu`

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const triggerEl = ref<HTMLButtonElement | null>(null)
const itemEls = ref<HTMLElement[]>([])

function enabledIndexes(): number[] {
  return props.items.map((item, i) => (item.disabled ? -1 : i)).filter((i) => i >= 0)
}

function focusItem(index: number | undefined): void {
  if (index === undefined) return
  itemEls.value[index]?.focus()
}

async function openMenu(which: 'first' | 'last' = 'first'): Promise<void> {
  open.value = true
  await nextTick()
  const enabled = enabledIndexes()
  focusItem(which === 'first' ? enabled[0] : enabled[enabled.length - 1])
}

function closeMenu(returnFocus = true): void {
  if (!open.value) return
  open.value = false
  if (returnFocus) triggerEl.value?.focus()
}

function onTriggerClick(): void {
  if (open.value) closeMenu(false)
  else void openMenu('first')
}

function onTriggerKeydown(event: KeyboardEvent): void {
  switch (event.key) {
    case 'ArrowDown':
    case 'Enter':
    case ' ':
      event.preventDefault()
      void openMenu('first')
      break
    case 'ArrowUp':
      event.preventDefault()
      void openMenu('last')
      break
    default:
  }
}

/** Space activates on keyup in some browsers; suppress the synthetic click we already handled on keydown. */
function onKeyup(event: KeyboardEvent): void {
  if (event.key === ' ') event.preventDefault()
}

function activate(index: number): void {
  const item = props.items[index]
  if (!item || item.disabled) return
  emit('select', item.id)
  closeMenu(true)
}

function onItemKeydown(event: KeyboardEvent, index: number): void {
  const enabled = enabledIndexes()
  const pos = enabled.indexOf(index)
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      focusItem(enabled[(pos + 1) % enabled.length])
      break
    case 'ArrowUp':
      event.preventDefault()
      focusItem(enabled[(pos - 1 + enabled.length) % enabled.length])
      break
    case 'Home':
      event.preventDefault()
      focusItem(enabled[0])
      break
    case 'End':
      event.preventDefault()
      focusItem(enabled[enabled.length - 1])
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      activate(index)
      break
    case 'Escape':
      event.preventDefault()
      closeMenu(true)
      break
    case 'Tab':
      // Move focus to the trigger first so the browser's default Tab continues from there.
      closeMenu(true)
      break
    default:
  }
}

function onDocumentMousedown(event: MouseEvent): void {
  if (!root.value?.contains(event.target as Node | null)) closeMenu(false)
}

// Document listeners are attached only on the client, while open.
watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('mousedown', onDocumentMousedown)
  else document.removeEventListener('mousedown', onDocumentMousedown)
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined')
    document.removeEventListener('mousedown', onDocumentMousedown)
})
</script>

<template>
  <div ref="root" class="relative inline-block font-sans">
    <button
      :id="triggerId"
      ref="triggerEl"
      type="button"
      aria-haspopup="menu"
      :aria-expanded="open"
      :aria-controls="open ? menuId : undefined"
      class="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm text-fg hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      @click="onTriggerClick"
      @keydown="onTriggerKeydown"
      @keyup="onKeyup"
    >
      <slot name="trigger">{{ label }}</slot>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        class="h-4 w-4 text-fg-muted"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M4 6l4 4 4-4" />
      </svg>
    </button>
    <div
      v-if="open"
      :id="menuId"
      role="menu"
      :aria-labelledby="triggerId"
      class="absolute left-0 top-full z-50 mt-1 min-w-48 rounded-lg border border-border bg-surface-raised p-1 shadow-lg"
    >
      <button
        v-for="(item, i) in items"
        :key="item.id"
        ref="itemEls"
        type="button"
        role="menuitem"
        tabindex="-1"
        :aria-disabled="item.disabled ? 'true' : undefined"
        :class="[
          'flex w-full items-center rounded-md px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
          item.disabled
            ? 'cursor-not-allowed text-fg-muted opacity-60'
            : item.danger
              ? 'text-danger hover:bg-danger-subtle focus:bg-danger-subtle'
              : 'text-fg hover:bg-subtle focus:bg-subtle',
        ]"
        :data-danger="item.danger ? 'true' : undefined"
        @click="activate(i)"
        @keydown="onItemKeydown($event, i)"
        @keyup="onKeyup"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>
