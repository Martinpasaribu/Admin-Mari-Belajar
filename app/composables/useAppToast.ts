// composables/useToast.ts
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface ToastOptions {
  /** Nama penanda toast (wajib) */
  name: string
  /** Tipe toast untuk menentukan gaya & ikon (wajib) */
  type: ToastType
  /** Judul opsional */
  title?: string
  /** Pesan deskripsi opsional */
  description?: string
  /** Durasi tampil (ms). 0 = tidak auto-close */
  duration?: number
  /** Boleh ditutup manual oleh user */
  dismissible?: boolean
}

export interface ToastItem extends Required<Pick<ToastOptions, 'name' | 'type' | 'duration' | 'dismissible'>> {
  id: string
  title: string
  description: string
}

export const useAppToast = () => {
  const toasts = useState<ToastItem[]>('global-toasts', () => [])
  const timers = new Map<string, ReturnType<typeof setTimeout>>()

  const remove = (name: string) => {
    const timer = timers.get(name)
    if (timer) {
      clearTimeout(timer)
      timers.delete(name)
    }
    toasts.value = toasts.value.filter((t) => t.name !== name)
  }

  const show = (options: ToastOptions) => {
    const {
      name,
      type,
      title,
      description = '',
      duration = type === 'loading' ? 0 : 4000,
      dismissible = type !== 'loading',
    } = options

    if (!name?.trim()) {
      console.warn('[useToast] Parameter "name" wajib diisi.')
      return
    }

    // Hapus timer lama jika toast dengan nama sama sedang aktif
    if (timers.has(name)) {
      clearTimeout(timers.get(name)!)
      timers.delete(name)
    }

    const formattedTitle =
      title?.trim() ||
      name
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase())

    const item: ToastItem = {
      id: `${name}-${Date.now()}`,
      name,
      type,
      title: formattedTitle,
      description,
      duration,
      dismissible,
    }

    // Replace jika name sudah ada, atau tambahkan ke daftar
    const existingIndex = toasts.value.findIndex((t) => t.name === name)
    if (existingIndex !== -1) {
      toasts.value[existingIndex] = item
    } else {
      toasts.value = [...toasts.value, item]
    }

    if (duration > 0) {
      const timer = setTimeout(() => {
        remove(name)
      }, duration)
      timers.set(name, timer)
    }

    return item.id
  }

  const clearAll = () => {
    timers.forEach((timer) => clearTimeout(timer))
    timers.clear()
    toasts.value = []
  }

  return {
    toasts,
    show,
    remove,
    clearAll,
  }
}