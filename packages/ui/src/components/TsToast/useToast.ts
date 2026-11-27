import { ref, type Ref } from 'vue'

/** Visual and semantic style of a toast. `danger` is announced assertively (`role="alert"`). */
export type ToastVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

/** Options accepted by `toast()`. */
export interface ToastOptions {
  /** Short headline. */
  title: string
  /** Optional supporting text. */
  description?: string
  /** Style/semantics. Defaults to `'neutral'`. */
  variant?: ToastVariant
  /** Milliseconds before auto-dismiss (default 5000); `0` keeps the toast until dismissed. */
  duration?: number
}

/** A toast as stored in the queue (defaults resolved). */
export interface ToastItem {
  id: string
  title: string
  description?: string
  variant: ToastVariant
  duration: number
}

/**
 * Module-level state shared by every `useToast()` caller and the `TsToaster`.
 * It is only ever mutated from `toast()`/`dismiss()` calls made in the browser:
 * on the server these are no-ops, so no state leaks between SSR requests.
 */
const toasts = ref<ToastItem[]>([])
let counter = 0

const isClient = (): boolean => typeof window !== 'undefined'

function toast(options: ToastOptions): string {
  const id = `ts-toast-${++counter}`
  if (!isClient()) return id
  toasts.value = [
    ...toasts.value,
    {
      id,
      title: options.title,
      description: options.description,
      variant: options.variant ?? 'neutral',
      duration: options.duration ?? 5000,
    },
  ]
  return id
}

function dismiss(id: string): void {
  if (!isClient()) return
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

export function useToast(): {
  toast: (options: ToastOptions) => string
  dismiss: (id: string) => void
  toasts: Readonly<Ref<ToastItem[]>>
} {
  return { toast, dismiss, toasts: toasts as Readonly<Ref<ToastItem[]>> }
}
