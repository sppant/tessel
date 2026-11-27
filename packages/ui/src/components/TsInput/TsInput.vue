<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

/**
 * Props for TsInput. `class` and `style` fall through to the outer wrapper;
 * every other attribute (e.g. `autocomplete`, `maxlength`, `aria-*`) is forwarded to the native `<input>`.
 */
interface Props {
  /** Current value (use with `v-model`). With `type="number"` a number is emitted for numeric input. */
  modelValue?: string | number
  /** Visible label, rendered as a `<label for>` bound to the input. */
  label?: string
  /** Helper text shown under the control and referenced via `aria-describedby`. */
  hint?: string
  /** Error message. Sets `aria-invalid`, is announced with `role="alert"` and shown in the danger style. */
  error?: string
  /** Native input type. */
  type?: string
  /** Placeholder text. Not a replacement for `label`. */
  placeholder?: string
  /** Disables the input. */
  disabled?: boolean
  /** Makes the input read-only. */
  readonly?: boolean
  /** Marks the input as required (native `required` plus a visible marker). */
  required?: boolean
  /** Form field name. */
  name?: string
  /** Id of the input. Generated when omitted. */
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: undefined,
  hint: undefined,
  error: undefined,
  type: 'text',
  placeholder: undefined,
  disabled: false,
  readonly: false,
  required: false,
  name: undefined,
  id: undefined,
})

const emit = defineEmits<{
  /** Emitted with the new value on every input event. */
  'update:modelValue': [value: string | number]
}>()

defineSlots<{
  /** Content shown inside the control, before the text (e.g. an icon). */
  leading?: () => unknown
  /** Content shown inside the control, after the text (e.g. a unit or button). */
  trailing?: () => unknown
}>()

const attrs = useAttrs()
const generatedId = useId()
const inputId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${inputId.value}-hint`)
const errorId = computed(() => `${inputId.value}-error`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  const extra = attrs['aria-describedby']
  if (typeof extra === 'string' && extra) ids.push(extra)
  return ids.length ? ids.join(' ') : undefined
})

const wrapperAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const inputAttrs = computed(() => {
  const { class: _c, style: _s, 'aria-describedby': _d, ...rest } = attrs
  return rest
})

const inputRef = ref<HTMLInputElement | null>(null)

function onInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  if (props.type === 'number' && value !== '' && Number.isFinite(Number(value))) {
    emit('update:modelValue', Number(value))
  } else {
    emit('update:modelValue', value)
  }
}

/** Moves keyboard focus to the input. */
function focus(): void {
  inputRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="flex w-full flex-col gap-1.5 font-sans" v-bind="wrapperAttrs">
    <label v-if="label" :for="inputId" class="text-sm font-medium text-fg">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="ml-0.5 text-danger">*</span>
    </label>
    <div
      class="flex min-h-10 items-center gap-2 rounded-md border bg-surface px-3 shadow-sm transition-colors duration-fast ease-standard focus-within:ring-2 focus-within:ring-focus focus-within:ring-offset-2 focus-within:ring-offset-bg"
      :class="[
        error ? 'border-danger' : 'border-border-strong hover:border-fg-muted',
        disabled ? 'cursor-not-allowed bg-subtle opacity-70' : '',
      ]"
    >
      <span v-if="$slots.leading" class="inline-flex shrink-0 items-center text-fg-muted">
        <slot name="leading" />
      </span>
      <input
        v-bind="inputAttrs"
        :id="inputId"
        ref="inputRef"
        :value="modelValue"
        :type="type"
        :name="name"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        class="min-w-0 flex-1 bg-transparent py-2 text-base text-fg placeholder:text-fg-muted focus:outline-none disabled:cursor-not-allowed"
        @input="onInput"
      />
      <span v-if="$slots.trailing" class="inline-flex shrink-0 items-center text-fg-muted">
        <slot name="trailing" />
      </span>
    </div>
    <p v-if="hint" :id="hintId" class="text-sm text-fg-muted">{{ hint }}</p>
    <p v-if="error" :id="errorId" role="alert" class="text-sm font-medium text-danger">
      {{ error }}
    </p>
  </div>
</template>
