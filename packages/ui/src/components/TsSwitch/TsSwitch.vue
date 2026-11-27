<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

/**
 * Props for TsSwitch, a `<button role="switch">`. `class` and `style` fall through to the outer wrapper;
 * every other attribute is forwarded to the button. When `name` is set, a hidden input with value `on`
 * is rendered while the switch is on, so it takes part in native form submission.
 */
interface Props {
  /** On/off state (use with `v-model`). */
  modelValue?: boolean
  /** Label text, which is the accessible name of the switch (via `aria-labelledby`). */
  label?: string
  /** Helper text referenced via `aria-describedby`. */
  hint?: string
  /** Disables the switch. */
  disabled?: boolean
  /** Form field name for the hidden input. */
  name?: string
  /** Id of the button. Generated when omitted. */
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  label: undefined,
  hint: undefined,
  disabled: false,
  name: undefined,
  id: undefined,
})

const emit = defineEmits<{
  /** Emitted with the new state when the user toggles the switch (click, Space or Enter). */
  'update:modelValue': [value: boolean]
}>()

const attrs = useAttrs()
const generatedId = useId()
const buttonId = computed(() => props.id ?? generatedId)
const labelId = computed(() => `${buttonId.value}-label`)
const hintId = computed(() => `${buttonId.value}-hint`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint) ids.push(hintId.value)
  const extra = attrs['aria-describedby']
  if (typeof extra === 'string' && extra) ids.push(extra)
  return ids.length ? ids.join(' ') : undefined
})

const wrapperAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const buttonAttrs = computed(() => {
  const { class: _c, style: _s, 'aria-describedby': _d, ...rest } = attrs
  return rest
})

const buttonRef = ref<HTMLButtonElement | null>(null)

function toggle(): void {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}

// Enter and Space are handled here and the default is prevented, so the browser's
// own click-on-key activation does not toggle a second time.
function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
    event.preventDefault()
    toggle()
  }
}

function onKeyup(event: KeyboardEvent): void {
  // Space activates buttons on keyup in browsers; suppress that, keydown already toggled.
  if (event.key === ' ' || event.key === 'Spacebar') event.preventDefault()
}

/** Moves keyboard focus to the switch. */
function focus(): void {
  buttonRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="flex flex-col gap-1 font-sans" v-bind="wrapperAttrs">
    <div class="flex items-center gap-3">
      <button
        v-bind="buttonAttrs"
        :id="buttonId"
        ref="buttonRef"
        type="button"
        role="switch"
        :aria-checked="modelValue ? 'true' : 'false'"
        :aria-labelledby="label ? labelId : undefined"
        :aria-describedby="describedBy"
        :disabled="disabled"
        class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-60"
        :class="modelValue ? 'bg-primary' : 'bg-border-strong'"
        @click="toggle"
        @keydown="onKeydown"
        @keyup="onKeyup"
      >
        <span
          aria-hidden="true"
          class="inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-fast ease-standard"
          :class="modelValue ? 'translate-x-5' : 'translate-x-0.5'"
        />
      </button>
      <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -- Clicking the label text is a pointer convenience; keyboard users operate the focusable role="switch" button, which handles Enter and Space. -->
      <span
        v-if="label"
        :id="labelId"
        class="text-base text-fg"
        :class="disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'"
        @click="toggle"
      >
        {{ label }}
      </span>
      <input v-if="name && modelValue" type="hidden" :name="name" value="on" />
    </div>
    <p v-if="hint" :id="hintId" class="ml-14 text-sm text-fg-muted">{{ hint }}</p>
  </div>
</template>
