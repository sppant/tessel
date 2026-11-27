<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'

/** A single tab definition. */
interface TsTabItem {
  /** Unique value; also names the `panel-<value>` slot. */
  value: string
  /** Visible tab label. */
  label: string
  /** Disabled tabs cannot be selected and are skipped by arrow keys. */
  disabled?: boolean
}

/**
 * Tabs following the WAI-ARIA tabs pattern with automatic activation:
 * roving tabindex, Arrow/Home/End keys, disabled tabs skipped.
 */
interface TsTabsProps {
  /** Selected tab value (use with `v-model`). Defaults to the first enabled tab. */
  modelValue?: string
  /** Tabs to render. */
  tabs: TsTabItem[]
  /** Accessible name of the tablist. */
  label?: string
}

const props = withDefaults(defineProps<TsTabsProps>(), { modelValue: undefined, label: undefined })

const emit = defineEmits<{
  /** Emitted with the newly selected tab value. */
  'update:modelValue': [value: string]
}>()

defineSlots<Record<`panel-${string}`, () => unknown>>()

const uid = useId()
const tabId = (value: string) => `${uid}-tab-${value}`
const panelId = (value: string) => `${uid}-panel-${value}`

const firstEnabled = () => props.tabs.find((t) => !t.disabled)?.value
const internal = ref<string | undefined>(props.modelValue ?? firstEnabled())
watch(
  () => props.modelValue,
  (v) => {
    if (v !== undefined) internal.value = v
  },
)

const selected = computed(() => {
  const v = props.modelValue ?? internal.value
  return props.tabs.some((t) => t.value === v) ? v : firstEnabled()
})

const buttons = ref<HTMLElement[]>([])

function select(value: string): void {
  internal.value = value
  if (value !== props.modelValue) emit('update:modelValue', value)
}

function focusAndSelect(index: number): void {
  const tab = props.tabs[index]
  if (!tab || tab.disabled) return
  select(tab.value)
  buttons.value[index]?.focus()
}

function onKeydown(event: KeyboardEvent, index: number): void {
  const enabled = props.tabs.map((t, i) => (t.disabled ? -1 : i)).filter((i) => i >= 0)
  if (enabled.length === 0) return
  const pos = enabled.indexOf(index)
  let target: number | undefined
  switch (event.key) {
    case 'ArrowRight':
      target = enabled[(pos + 1) % enabled.length]
      break
    case 'ArrowLeft':
      target = enabled[(pos - 1 + enabled.length) % enabled.length]
      break
    case 'Home':
      target = enabled[0]
      break
    case 'End':
      target = enabled[enabled.length - 1]
      break
    default:
      return
  }
  event.preventDefault()
  if (target !== undefined) focusAndSelect(target)
}
</script>

<template>
  <div class="font-sans text-fg">
    <div role="tablist" :aria-label="label" class="flex gap-1 border-b border-border">
      <button
        v-for="(tab, i) in tabs"
        :id="tabId(tab.value)"
        :key="tab.value"
        ref="buttons"
        type="button"
        role="tab"
        :aria-selected="selected === tab.value"
        :aria-controls="panelId(tab.value)"
        :tabindex="selected === tab.value ? 0 : -1"
        :disabled="tab.disabled"
        :class="[
          'relative -mb-px rounded-t-md border-b-2 px-4 py-2 text-sm transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50',
          selected === tab.value
            ? 'border-primary text-primary'
            : 'border-transparent text-fg-muted hover:text-fg',
        ]"
        @click="select(tab.value)"
        @keydown="onKeydown($event, i)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div
      v-for="tab in tabs"
      :id="panelId(tab.value)"
      :key="tab.value"
      role="tabpanel"
      tabindex="0"
      :aria-labelledby="tabId(tab.value)"
      :hidden="selected !== tab.value"
      class="py-4 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      <slot :name="`panel-${tab.value}`" />
    </div>
  </div>
</template>
