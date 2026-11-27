<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

/**
 * Props for TsCheckbox, a native `input[type=checkbox]` with custom visuals.
 * `class` and `style` fall through to the outer wrapper; every other attribute is forwarded to the `<input>`.
 */
interface Props {
  /** Checked state (use with `v-model`). */
  modelValue?: boolean
  /** Shows the mixed state: sets the DOM `indeterminate` property and `aria-checked="mixed"`. */
  indeterminate?: boolean
  /** Label text. Use the default slot instead for rich label content. */
  label?: string
  /** Helper text referenced via `aria-describedby`. */
  hint?: string
  /** Error message. Sets `aria-invalid`, is announced with `role="alert"`. */
  error?: string
  /** Disables the checkbox. */
  disabled?: boolean
  /** Form field name. */
  name?: string
  /** Native `value` submitted with the form when checked. */
  value?: string
  /** Id of the input. Generated when omitted. */
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  indeterminate: false,
  label: undefined,
  hint: undefined,
  error: undefined,
  disabled: false,
  name: undefined,
  value: undefined,
  id: undefined,
})

const emit = defineEmits<{
  /** Emitted with the new checked state when the user toggles the checkbox. */
  'update:modelValue': [value: boolean]
}>()

defineSlots<{
  /** Label content, an alternative to the `label` prop. */
  default?: () => unknown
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

function onChange(event: Event): void {
  emit('update:modelValue', (event.target as HTMLInputElement).checked)
}

/** Moves keyboard focus to the checkbox. */
function focus(): void {
  inputRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="flex flex-col gap-1 font-sans" v-bind="wrapperAttrs">
    <div class="flex items-start gap-3">
      <span class="relative mt-0.5 inline-flex h-5 w-5 shrink-0">
        <input
          v-bind="inputAttrs"
          :id="inputId"
          ref="inputRef"
          type="checkbox"
          :checked="modelValue"
          :indeterminate="indeterminate"
          :name="name"
          :value="value"
          :disabled="disabled"
          :aria-checked="indeterminate ? 'mixed' : undefined"
          :aria-invalid="error ? 'true' : undefined"
          :aria-describedby="describedBy"
          class="peer h-5 w-5 cursor-pointer appearance-none rounded-sm border bg-surface transition-colors duration-fast ease-standard checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-60"
          :class="error ? 'border-danger' : 'border-border-strong'"
          @change="onChange"
        />
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 20 20"
          class="pointer-events-none absolute inset-0 hidden h-5 w-5 text-primary-fg peer-checked:block peer-indeterminate:hidden"
        >
          <path
            d="M5 10.5l3.5 3.5L15 7"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 20 20"
          class="pointer-events-none absolute inset-0 hidden h-5 w-5 text-primary-fg peer-indeterminate:block"
        >
          <path
            d="M5.5 10h9"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </span>
      <label
        v-if="label || $slots.default"
        :for="inputId"
        class="text-base leading-6 text-fg"
        :class="disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'"
      >
        <slot>{{ label }}</slot>
      </label>
    </div>
    <p v-if="hint" :id="hintId" class="ml-8 text-sm text-fg-muted">{{ hint }}</p>
    <p v-if="error" :id="errorId" role="alert" class="ml-8 text-sm font-medium text-danger">
      {{ error }}
    </p>
  </div>
</template>
