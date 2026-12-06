<!-- components/AppToast.vue -->
<script lang="ts">
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface ToastOptions {
  /** Nama penanda toast (wajib) */
  name: string
  /** Tipe toast untuk menentukan warna & ikon (wajib) */
  type: ToastType
  /** Judul opsional */
  title?: string
  /** Pesan detail (bisa string atau array pesan error) */
  description?: string | string[]
  /** Durasi tampil dalam ms. 0 = tidak menutup otomatis */
  duration?: number
  /** Tombol tutup manual ditampilkan */
  dismissible?: boolean
}

export interface ToastItem {
  id: string
  name: string
  type: ToastType
  title: string
  description: string[]
  duration: number
  dismissible: boolean
}

const toastTimers = new Map<string, ReturnType<typeof setTimeout>>()

const normalizeDescription = (desc?: string | string[]): string[] => {
  if (!desc) return []
  if (Array.isArray(desc)) {
    return desc.map((item) => String(item).trim()).filter(Boolean)
  }
  const text = String(desc).trim()
  return text ? [text] : []
}

export const useAppToast = () => {
  const toasts = useState<ToastItem[]>('global-app-toasts', () => [])

  const remove = (name: string) => {
    const timer = toastTimers.get(name)
    if (timer) {
      clearTimeout(timer)
      toastTimers.delete(name)
    }
    toasts.value = toasts.value.filter((item) => item.name !== name)
  }

  const show = (options: ToastOptions) => {
    const {
      name,
      type,
      title,
      description,
      duration = type === 'loading' ? 0 : 4000,
      dismissible = type !== 'loading',
    } = options

    if (!name?.trim()) {
      console.warn('[useAppToast] Parameter "name" wajib diisi.')
      return
    }

    if (toastTimers.has(name)) {
      clearTimeout(toastTimers.get(name)!)
      toastTimers.delete(name)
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
      description: normalizeDescription(description),
      duration,
      dismissible,
    }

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
      toastTimers.set(name, timer)
    }

    return item.id
  }

  const clearAll = () => {
    toastTimers.forEach((timer) => clearTimeout(timer))
    toastTimers.clear()
    toasts.value = []
  }

  return {
    toasts,
    show,
    remove,
    clearAll,
  }
}
</script>

<script setup lang="ts">
const { toasts, remove } = useAppToast()

const typeConfig: Record<
  ToastType,
  {
    icon: string
    containerClass: string
    iconClass: string
    iconSpin?: boolean
  }
> = {
  success: {
    icon: 'heroicons:check-circle-20-solid',
    containerClass: 'border-emerald-200 bg-emerald-50 text-emerald-950',
    iconClass: 'text-emerald-600',
  },
  error: {
    icon: 'heroicons:x-circle-20-solid',
    containerClass: 'border-red-200 bg-red-50 text-red-950',
    iconClass: 'text-red-600',
  },
  warning: {
    icon: 'heroicons:exclamation-triangle-20-solid',
    containerClass: 'border-amber-200 bg-amber-50 text-amber-950',
    iconClass: 'text-amber-600',
  },
  info: {
    icon: 'heroicons:information-circle-20-solid',
    containerClass: 'border-sky-200 bg-sky-50 text-sky-950',
    iconClass: 'text-sky-600',
  },
  loading: {
    icon: 'heroicons:arrow-path-20-solid',
    containerClass: 'border-slate-200 bg-white text-slate-900',
    iconClass: 'text-slate-600',
    iconSpin: true,
  },
}
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed right-4 bottom-4 z-[9999] flex w-full max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      <TransitionGroup
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="translate-y-2 opacity-0 scale-95"
        enter-to-class="translate-y-0 opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="translate-y-1 opacity-0 scale-95"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          :data-toast-name="toast.name"
          role="status"
          class="pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg"
          :class="typeConfig[toast.type].containerClass"
        >
          <Icon
            :name="typeConfig[toast.type].icon"
            class="mt-0.5 h-5 w-5 shrink-0"
            :class="[
              typeConfig[toast.type].iconClass,
              typeConfig[toast.type].iconSpin ? 'animate-spin' : '',
            ]"
          />

          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold leading-5">
              {{ toast.title }}
            </p>

            <ul
              v-if="toast.description.length > 1"
              class="mt-1 list-disc space-y-0.5 pl-4 text-xs leading-4 opacity-90"
            >
              <li v-for="(line, idx) in toast.description" :key="idx">
                {{ line }}
              </li>
            </ul>

            <p
              v-else-if="toast.description.length === 1"
              class="mt-0.5 text-xs leading-4 opacity-85"
            >
              {{ toast.description[0] }}
            </p>
          </div>

          <button
            v-if="toast.dismissible"
            type="button"
            aria-label="Tutup notifikasi"
            class="rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
            @click="remove(toast.name)"
          >
            <Icon name="heroicons:x-mark-16-solid" class="h-4 w-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>