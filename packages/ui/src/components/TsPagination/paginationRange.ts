/** A visible slot in the pagination: a page number or an ellipsis marker. */
export type PaginationItem = number | 'ellipsis-start' | 'ellipsis-end'

/**
 * Computes the page buttons to show. Always includes the first and last page and
 * `siblingCount` pages on each side of `page`. Gaps become ellipses, except that
 * a gap of exactly one page is shown as that page (so an ellipsis never hides a single page).
 * With many pages the result always has `2 * siblingCount + 5` slots, which keeps the control from shifting while paging.
 */
export function getPaginationRange(
  page: number,
  pageCount: number,
  siblingCount = 1,
): PaginationItem[] {
  const total = Math.max(0, Math.floor(pageCount))
  const sibs = Math.max(0, Math.floor(siblingCount))
  if (total === 0) return []
  const current = Math.min(Math.max(1, Math.floor(page)), total)
  const slots = sibs * 2 + 5

  if (total <= slots) return range(1, total)

  const left = Math.max(current - sibs, 2)
  const right = Math.min(current + sibs, total - 1)
  const showLeftEllipsis = left > 3
  const showRightEllipsis = right < total - 2

  if (!showLeftEllipsis) {
    return [...range(1, 3 + sibs * 2), 'ellipsis-end', total]
  }
  if (!showRightEllipsis) {
    return [1, 'ellipsis-start', ...range(total - (2 + sibs * 2), total)]
  }
  return [1, 'ellipsis-start', ...range(left, right), 'ellipsis-end', total]
}

function range(from: number, to: number): number[] {
  const out: number[] = []
  for (let i = from; i <= to; i += 1) out.push(i)
  return out
}
