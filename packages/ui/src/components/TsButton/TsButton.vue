<script setup lang="ts">
import { computed } from 'vue'

/** Props for TsButton. */
interface Props {
  /** Visual style of the button. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  /** Size of the button. `md` is 40px tall, `lg` is 44px (comfortable touch target). */
  size?: 'sm' | 'md' | 'lg'
  /** Shows a spinner, sets `aria-busy` and suppresses click events. The button stays focusable. */
  loading?: boolean
  /** Disables the button (native `disabled`) and suppresses click events. */
  disabled?: boolean
  /** Native button type. */
  type?: 'button' | 'submit' | 'reset'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  loading: false,
  disabled: false,
  type: 'button',
})

const emit = defineEmits<{
  /** Emitted on click unless the button is loading or disabled. */
  click: [event: MouseEvent]
}>()

function onClick(event: MouseEvent): void {
  if (props.loading || props.disabled) {
    event.preventDefault()
    return
  }
  emit('click', event)
}

const variantClasses = {
  primary:
    'bg-primary text-primary-fg border border-transparent shadow-glow hover:bg-primary-hover',
  secondary: 'bg-surface text-fg border border-border hover:border-border-strong hover:bg-subtle',
  ghost: 'bg-transparent text-fg border border-transparent hover:bg-subtle',
  danger: 'bg-danger text-danger-fg border border-transparent hover:bg-danger-hover',
} as const

const sizeClasses = {
  sm: 'min-h-8 px-3 text-sm gap-1.5',
  md: 'min-h-10 px-4 text-base gap-2',
  lg: 'min-h-11 px-5 text-lg gap-2',
} as const

const classes = computed(() => [
  'inline-flex items-center justify-center font-sans font-semibold tracking-tight rounded-md select-none',
  'transition duration-fast ease-standard active:scale-[0.98]',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
  'disabled:opacity-60 disabled:cursor-not-allowed',
  props.loading ? 'cursor-progress' : '',
  variantClasses[props.variant],
  sizeClasses[props.size],
])
</script>

<template>
  <button
    :type="type"
    :class="classes"
    :disabled="disabled"
    :aria-busy="loading ? 'true' : undefined"
    @click="onClick"
  >
    <span
      v-if="loading"
      data-testid="ts-button-spinner"
      aria-hidden="true"
      class="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
    <span v-else-if="$slots.leading" class="inline-flex shrink-0"><slot name="leading" /></span>
    <span class="inline-flex items-center"><slot /></span>
    <span v-if="$slots.trailing" class="inline-flex shrink-0"><slot name="trailing" /></span>
  </button>
</template>
