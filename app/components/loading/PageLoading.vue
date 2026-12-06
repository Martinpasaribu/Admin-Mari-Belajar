<template>
  <!-- MODE 1: OVERLAY (Menutupi layar dengan backdrop blur, cocok saat submit/update) -->
  <Transition name="fade">
    <div
      v-if="variant === 'overlay'"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/30 backdrop-blur-xs"
    >
      <div class="bg-white px-8 py-6 rounded-2xl shadow-xl border border-slate-100 flex flex-col items-center gap-3 max-w-xs text-center">
        <div class="relative flex items-center justify-center">
          <div class="w-12 h-12 rounded-full border-4 border-blue-100"></div>
          <Loader2 class="w-12 h-12 text-blue-600 animate-spin absolute" />
        </div>
        <div>
          <p class="font-bold text-slate-800 text-sm">{{ text }}</p>
          <p v-if="subtext" class="text-xs text-slate-400 mt-1">{{ subtext }}</p>
        </div>
      </div>
    </div>
  </Transition>

  <!-- MODE 2: SKELETON (Kerangka kartu untuk fetch data halaman) -->
  <div v-if="variant === 'skeleton'" class="w-full space-y-6 animate-pulse">
    <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5">
      <div class="h-4 bg-slate-200 rounded-lg w-1/4"></div>
      <div class="h-40 bg-slate-100 rounded-xl w-full"></div>
      <div class="grid grid-cols-2 gap-4">
        <div class="h-11 bg-slate-100 rounded-xl"></div>
        <div class="h-11 bg-slate-100 rounded-xl"></div>
      </div>
      <div class="space-y-3 pt-2">
        <div class="h-14 bg-slate-100 rounded-xl"></div>
        <div class="h-14 bg-slate-100 rounded-xl"></div>
        <div class="h-14 bg-slate-100 rounded-xl"></div>
      </div>
    </div>
  </div>

  <!-- MODE 3: INLINE / DEFAULT (Untuk menggantikan blok v-if="pending") -->
  <div
    v-else-if="variant === 'inline'"
    :class="[
      'w-full flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white/60',
      minHeight
    ]"
  >
    <div class="relative flex items-center justify-center mb-3">
      <div class="w-10 h-10 rounded-full border-4 border-blue-50"></div>
      <Loader2 class="w-10 h-10 text-blue-600 animate-spin absolute" />
    </div>
    <p class="text-sm font-bold text-slate-700">{{ text }}</p>
    <p v-if="subtext" class="text-xs text-slate-400 mt-1">{{ subtext }}</p>
  </div>
</template>

<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next';

interface Props {
  /** 'inline' untuk area konten, 'overlay' untuk fullscreen/submit, 'skeleton' untuk efek shimmer */
  variant?: 'inline' | 'overlay' | 'skeleton';
  /** Teks utama loading */
  text?: string;
  /** Teks keterangan tambahan (opsional) */
  subtext?: string;
  /** Tinggi minimum khusus mode inline */
  minHeight?: string;
}

withDefaults(defineProps<Props>(), {
  variant: 'inline',
  text: 'Memuat data...',
  subtext: 'Mohon tunggu sebentar',
  minHeight: 'min-h-[300px]'
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>