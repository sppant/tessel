<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

/** A single choice of a TsSelect. */
export interface TsSelectOption {
  /** Value emitted when this option is chosen; number or string, type is preserved. */
  value: string | number
  /** Text shown for the option. */
  label: string
  /** Disables this option. */
  disabled?: boolean
}

/**
 * Props for TsSelect, a styled native `<select>`. `class` and `style` fall through to the outer wrapper;
 * every other attribute is forwarded to the native `<select>`.
 */
interface Props {
  /** Selected value (use with `v-model`). `null` or `''` shows the placeholder. */
  modelValue?: string | number | null
  /** The choices. */
  options: TsSelectOption[]
  /** Visible label, rendered as a `<label for>` bound to the select. */
  label?: string
  /** Helper text shown under the control and referenced via `aria-describedby`. */
  hint?: string
  /** Error message. Sets `aria-invalid`, is announced with `role="alert"` and shown in the danger style. */
  error?: string
  /** Text of a disabled, hidden-from-list empty option shown while nothing is selected. */
  placeholder?: string
  /** Disables the select. */
  disabled?: boolean
  /** Marks the select as required (native `required` plus a visible marker). */
  required?: boolean
  /** Form field name. */
  name?: string
  /** Id of the select. Generated when omitted. */
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  label: undefined,
  hint: undefined,
  error: undefined,
  placeholder: undefined,
  disabled: false,
  required: false,
  name: undefined,
  id: undefined,
})

const emit = defineEmits<{
  /** Emitted with the original option value (string or number) when the user picks an option. */
  'update:modelValue': [value: string | number]
}>()

const attrs = useAttrs()
const generatedId = useId()
const selectId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${selectId.value}-hint`)
const errorId = computed(() => `${selectId.value}-error`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  const extra = attrs['aria-describedby']
  if (typeof extra === 'string' && extra) ids.push(extra)
  return ids.length ? ids.join(' ') : undefined
})

const wrapperAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const selectAttrs = computed(() => {
  const { class: _c, style: _s, 'aria-describedby': _d, ...rest } = attrs
  return rest
})

const hasPlaceholder = computed(() => props.placeholder !== undefined && props.placeholder !== '')
const currentValue = computed(() => (props.modelValue === null ? '' : String(props.modelValue)))

const selectRef = ref<HTMLSelectElement | null>(null)

function onChange(event: Event): void {
  // Look the option up by position so the original value type (number vs string) is preserved.
  const index = (event.target as HTMLSelectElement).selectedIndex - (hasPlaceholder.value ? 1 : 0)
  const option = props.options[index]
  if (option) emit('update:modelValue', option.value)
}

/** Moves keyboard focus to the select. */
function focus(): void {
  selectRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="flex w-full flex-col gap-1.5 font-sans" v-bind="wrapperAttrs">
    <label v-if="label" :for="selectId" class="text-sm font-medium text-fg">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="ml-0.5 text-danger">*</span>
    </label>
    <div class="relative">
      <select
        v-bind="selectAttrs"
        :id="selectId"
        ref="selectRef"
        :value="currentValue"
        :name="name"
        :disabled="disabled"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        class="min-h-10 w-full cursor-pointer appearance-none rounded-md border bg-surface py-2 pl-3 pr-10 text-base text-fg shadow-sm transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-70"
        :class="error ? 'border-danger' : 'border-border-strong hover:border-fg-muted'"
        @change="onChange"
      >
        <option v-if="hasPlaceholder" value="" disabled hidden>{{ placeholder }}</option>
        <option
          v-for="(option, i) in options"
          :key="i"
          :value="String(option.value)"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </option>
      </select>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 20 20"
        class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
      >
        <path
          d="M5 7.5l5 5 5-5"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>
    <p v-if="hint" :id="hintId" class="text-sm text-fg-muted">{{ hint }}</p>
    <p v-if="error" :id="errorId" role="alert" class="text-sm font-medium text-danger">
      {{ error }}
    </p>
  </div>
</template>
