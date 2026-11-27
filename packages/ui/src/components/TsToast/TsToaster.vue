<script setup lang="ts">
import TsToast from './TsToast.vue'
import { useToast } from './useToast'

/**
 * Toast viewport. Mount once near the app root. It is always rendered (so the
 * live region exists before the first toast is announced) and lists the toasts
 * queued through `useToast()`.
 */
interface TsToasterProps {
  /** Accessible name of the notifications region. */
  label?: string
}

withDefaults(defineProps<TsToasterProps>(), { label: 'Notifications' })

const { toasts, dismiss } = useToast()
</script>

<template>
  <div
    role="region"
    :aria-label="label"
    class="pointer-events-none fixed bottom-4 right-4 z-50 w-full max-w-sm px-4 sm:px-0"
  >
    <ol aria-live="polite" class="m-0 flex list-none flex-col gap-2 p-0">
      <li v-for="item in toasts" :key="item.id">
        <TsToast
          :title="item.title"
          :description="item.description"
          :variant="item.variant"
          :duration="item.duration"
          @dismiss="dismiss(item.id)"
        />
      </li>
    </ol>
  </div>
</template>
