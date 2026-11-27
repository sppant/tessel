<script setup lang="ts">
import { computed } from 'vue'

/** Props for TsCard. */
export interface TsCardProps {
  /** Element rendered as the card root. Use `article` or `section` when the card is a landmark-worthy unit of content. */
  as?: 'div' | 'article' | 'section'
  /** Surface style: `elevated` uses a shadow, `outlined` uses a border. */
  variant?: 'elevated' | 'outlined'
}

const props = withDefaults(defineProps<TsCardProps>(), {
  as: 'div',
  variant: 'elevated',
})

const classes = computed(() => [
  'text-fg rounded-lg font-sans border border-border',
  props.variant === 'elevated' ? 'bg-surface shadow-md' : 'bg-transparent',
])
</script>

<template>
  <component :is="as" :class="classes" :data-variant="variant">
    <div v-if="$slots.header" class="px-5 py-4 border-b border-border font-display text-lg">
      <slot name="header" />
    </div>
    <div class="px-5 py-4">
      <slot />
    </div>
    <div v-if="$slots.footer" class="px-5 py-4 border-t border-border">
      <slot name="footer" />
    </div>
  </component>
</template>
