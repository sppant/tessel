<script setup lang="ts">
import { computed } from 'vue'

/** Props for TsBadge. */
export interface TsBadgeProps {
  /** Visual tone of the badge. Colour is never the only carrier of meaning: always provide text in the default slot. */
  variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
}

const props = withDefaults(defineProps<TsBadgeProps>(), {
  variant: 'neutral',
})

const variantClasses: Record<NonNullable<TsBadgeProps['variant']>, string> = {
  neutral: 'bg-subtle text-fg-muted border-border',
  primary: 'bg-primary-subtle text-primary border-primary/30',
  success: 'bg-success-subtle text-success border-success/30',
  warning: 'bg-warning-subtle text-warning border-warning/30',
  danger: 'bg-danger-subtle text-danger border-danger/30',
  info: 'bg-info-subtle text-info border-info/30',
}

const classes = computed(() => [
  'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-sans font-semibold uppercase tracking-wider leading-none whitespace-nowrap',
  variantClasses[props.variant],
])
</script>

<template>
  <span :class="classes" :data-variant="variant"><slot /></span>
</template>
