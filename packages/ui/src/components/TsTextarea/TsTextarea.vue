<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

/**
 * Props for TsTextarea. `class` and `style` fall through to the outer wrapper;
 * every other attribute (e.g. `maxlength`, `aria-*`) is forwarded to the native `<textarea>`.
 */
interface Props {
  /** Current value (use with `v-model`). */
  modelValue?: string | number
  /** Visible label, rendered as a `<label for>` bound to the textarea. */
  label?: string
  /** Helper text shown under the control and referenced via `aria-describedby`. */
  hint?: string
  /** Error message. Sets `aria-invalid`, is announced with `role="alert"` and shown in the danger style. */
  error?: string
  /** Placeholder text. Not a replacement for `label`. */
  placeholder?: string
  /** Disables the textarea. */
  disabled?: boolean
  /** Makes the textarea read-only. */
  readonly?: boolean
  /** Marks the textarea as required (native `required` plus a visible marker). */
  required?: boolean
  /** Form field name. */
  name?: string
  /** Id of the textarea. Generated when omitted. */
  id?: string
  /** Number of visible text rows. */
  rows?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: undefined,
  hint: undefined,
  error: undefined,
  placeholder: undefined,
  disabled: false,
  readonly: false,
  required: false,
  name: undefined,
  id: undefined,
  rows: 3,
})

const emit = defineEmits<{
  /** Emitted with the new value on every input event. */
  'update:modelValue': [value: string]
}>()

const attrs = useAttrs()
const generatedId = useId()
const fieldId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${fieldId.value}-hint`)
const errorId = computed(() => `${fieldId.value}-error`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  const extra = attrs['aria-describedby']
  if (typeof extra === 'string' && extra) ids.push(extra)
  return ids.length ? ids.join(' ') : undefined
})

const wrapperAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const fieldAttrs = computed(() => {
  const { class: _c, style: _s, 'aria-describedby': _d, ...rest } = attrs
  return rest
})

const fieldRef = ref<HTMLTextAreaElement | null>(null)

function onInput(event: Event): void {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}

/** Moves keyboard focus to the textarea. */
function focus(): void {
  fieldRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="flex w-full flex-col gap-1.5 font-sans" v-bind="wrapperAttrs">
    <label v-if="label" :for="fieldId" class="text-sm font-medium text-fg">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="ml-0.5 text-danger">*</span>
    </label>
    <textarea
      v-bind="fieldAttrs"
      :id="fieldId"
      ref="fieldRef"
      :value="modelValue"
      :rows="rows"
      :name="name"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      class="min-h-10 w-full resize-y rounded-md border bg-surface px-3 py-2 text-base text-fg shadow-sm transition-colors duration-fast ease-standard placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-70"
      :class="error ? 'border-danger' : 'border-border-strong hover:border-fg-muted'"
      @input="onInput"
    />
    <p v-if="hint" :id="hintId" class="text-sm text-fg-muted">{{ hint }}</p>
    <p v-if="error" :id="errorId" role="alert" class="text-sm font-medium text-danger">
      {{ error }}
    </p>
  </div>
</template>
