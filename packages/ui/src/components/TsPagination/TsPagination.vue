<script setup lang="ts">
import { computed } from 'vue'
import { getPaginationRange } from './paginationRange'

/** Props for TsPagination. */
export interface TsPaginationProps {
  /** Current page, 1-based. Use with `v-model:page`. */
  page: number
  /** Total number of pages. */
  pageCount: number
  /** Number of pages shown on each side of the current page before collapsing into an ellipsis. */
  siblingCount?: number
}

const props = withDefaults(defineProps<TsPaginationProps>(), {
  siblingCount: 1,
})

const emit = defineEmits<{
  /** Emitted with the requested page number when a page, previous or next button is activated. */
  'update:page': [page: number]
}>()

const items = computed(() => getPaginationRange(props.page, props.pageCount, props.siblingCount))
const isFirst = computed(() => props.page <= 1)
const isLast = computed(() => props.page >= props.pageCount)

function go(target: number): void {
  if (target < 1 || target > props.pageCount || target === props.page) return
  emit('update:page', target)
}

const base =
  'inline-flex items-center justify-center min-w-10 h-10 px-3 rounded-md border text-sm font-sans transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:cursor-not-allowed'
const idle = 'bg-surface text-fg border-border hover:bg-subtle'
const active = 'bg-primary text-primary-fg border-primary'
</script>

<template>
  <nav aria-label="Pagination">
    <ul class="flex flex-wrap items-center gap-1 list-none m-0 p-0">
      <li>
        <button
          type="button"
          :class="[base, idle]"
          :disabled="isFirst"
          aria-label="Previous page"
          @click="go(page - 1)"
        >
          <span aria-hidden="true">&lsaquo;</span>
        </button>
      </li>
      <template v-for="item in items" :key="item">
        <li v-if="typeof item === 'number'">
          <button
            type="button"
            :class="[base, item === page ? active : idle]"
            :aria-label="`Page ${item}`"
            :aria-current="item === page ? 'page' : undefined"
            @click="go(item)"
          >
            {{ item }}
          </button>
        </li>
        <li
          v-else
          aria-hidden="true"
          class="inline-flex items-center justify-center min-w-10 h-10 text-fg-muted"
        >
          &hellip;
        </li>
      </template>
      <li>
        <button
          type="button"
          :class="[base, idle]"
          :disabled="isLast"
          aria-label="Next page"
          @click="go(page + 1)"
        >
          <span aria-hidden="true">&rsaquo;</span>
        </button>
      </li>
    </ul>
  </nav>
</template>
