<script setup lang="ts">
import { computed, ref, watch } from 'vue'

/** A column definition for TsTable. */
export interface TsTableColumn {
  /** Property of each row that holds this column's value; also used for the `cell-<key>` slot. */
  key: string
  /** Header text. */
  label: string
  /** Renders a sort button in the header when true. */
  sortable?: boolean
  /** Horizontal alignment of header and cells. */
  align?: 'start' | 'end' | 'center'
}

/** The active sort: which column and in which direction. */
export interface TsTableSort {
  key: string
  direction: 'asc' | 'desc'
}

/** Props for TsTable. */
export interface TsTableProps {
  /** Column definitions, in display order. */
  columns: TsTableColumn[]
  /** Row data. Each row is a record keyed by column `key`. */
  rows: Record<string, unknown>[]
  /** Property of each row that uniquely identifies it (used as the v-for key). */
  rowKey: string
  /** Accessible caption describing the table. Also names the scrollable region around it. */
  caption: string
  /** Current sort. Use with `v-model:sort`; `null` or `undefined` means unsorted. */
  sort?: TsTableSort | null
  /** When true the table does not reorder rows itself; the parent sorts them in response to `update:sort`. */
  manualSort?: boolean
  /** Shows skeleton rows and sets `aria-busy` on the table. */
  loading?: boolean
  /** Message shown in a full-width cell when there are no rows. */
  emptyText?: string
}

const props = withDefaults(defineProps<TsTableProps>(), {
  sort: undefined,
  manualSort: false,
  loading: false,
  emptyText: 'No results',
})

const emit = defineEmits<{
  /** Emitted with the new sort (or `null` when sorting is cleared) when a sort button is activated. */
  'update:sort': [sort: TsTableSort | null]
}>()

const SKELETON_ROWS = 5

// Local copy so the table works uncontrolled; the prop wins whenever it changes.
const currentSort = ref<TsTableSort | null>(props.sort ?? null)
watch(
  () => props.sort,
  (value) => {
    currentSort.value = value ?? null
  },
)

function ariaSort(col: TsTableColumn): 'ascending' | 'descending' | 'none' | undefined {
  if (!col.sortable) return undefined
  if (currentSort.value?.key !== col.key) return 'none'
  return currentSort.value.direction === 'asc' ? 'ascending' : 'descending'
}

function toggleSort(col: TsTableColumn): void {
  const active = currentSort.value
  let next: TsTableSort | null
  if (!active || active.key !== col.key) next = { key: col.key, direction: 'asc' }
  else if (active.direction === 'asc') next = { key: col.key, direction: 'desc' }
  else next = null
  currentSort.value = next
  emit('update:sort', next)
}

function compare(a: unknown, b: unknown): number {
  const aNil = a === null || a === undefined
  const bNil = b === null || b === undefined
  if (aNil || bNil) return aNil === bNil ? 0 : aNil ? 1 : -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b))
}

const displayRows = computed(() => {
  const active = currentSort.value
  if (props.manualSort || !active) return props.rows
  const factor = active.direction === 'asc' ? 1 : -1
  return props.rows
    .map((row, index) => ({ row, index }))
    .sort((x, y) => {
      const result = compare(x.row[active.key], y.row[active.key])
      // Missing values stay last in both directions.
      const nil = x.row[active.key] == null || y.row[active.key] == null
      return (nil ? result : result * factor) || x.index - y.index
    })
    .map((entry) => entry.row)
})

function alignClass(col: TsTableColumn): string {
  if (col.align === 'end') return 'text-end'
  if (col.align === 'center') return 'text-center'
  return 'text-start'
}

function cellText(value: unknown): string {
  return value === null || value === undefined ? '' : String(value)
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg'
</script>

<template>
  <!-- Focusable so keyboard users can scroll a table that overflows horizontally. -->
  <div
    role="region"
    :aria-label="caption"
    tabindex="0"
    :class="['w-full overflow-x-auto rounded-lg border border-border bg-surface', focusRing]"
  >
    <table
      class="w-full border-collapse text-sm font-sans text-fg"
      :aria-busy="loading ? 'true' : undefined"
    >
      <caption class="px-4 py-3 text-start font-display text-lg text-fg">
        {{
          caption
        }}
      </caption>
      <thead class="bg-subtle">
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            scope="col"
            :aria-sort="ariaSort(col)"
            :class="[
              'px-4 py-3 font-medium text-fg border-b border-border-strong whitespace-nowrap',
              alignClass(col),
            ]"
          >
            <button
              v-if="col.sortable"
              type="button"
              :class="[
                'inline-flex items-center gap-1 rounded-sm font-medium text-fg hover:text-primary',
                focusRing,
              ]"
              @click="toggleSort(col)"
            >
              {{ col.label }}
              <svg
                class="w-4 h-4 shrink-0"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M5 6.5 8 3.5l3 3" :opacity="ariaSort(col) === 'ascending' ? 1 : 0.35" />
                <path d="M5 9.5 8 12.5l3-3" :opacity="ariaSort(col) === 'descending' ? 1 : 0.35" />
              </svg>
            </button>
            <template v-else>{{ col.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody>
        <template v-if="loading">
          <tr v-for="n in SKELETON_ROWS" :key="`skeleton-${n}`" data-skeleton>
            <td v-for="col in columns" :key="col.key" class="px-4 py-3 border-b border-border">
              <span aria-hidden="true" class="block h-4 rounded-sm bg-subtle animate-pulse"></span>
            </td>
          </tr>
        </template>
        <tr v-else-if="displayRows.length === 0">
          <td :colspan="columns.length" class="px-4 py-8 text-center text-fg-muted">
            {{ emptyText }}
          </td>
        </tr>
        <template v-else>
          <tr v-for="row in displayRows" :key="cellText(row[rowKey])" class="hover:bg-subtle">
            <td
              v-for="col in columns"
              :key="col.key"
              :class="['px-4 py-3 border-b border-border', alignClass(col)]"
            >
              <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">{{
                cellText(row[col.key])
              }}</slot>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>
