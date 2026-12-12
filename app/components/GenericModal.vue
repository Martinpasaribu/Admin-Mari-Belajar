<script setup lang="ts">
import { Loader } from 'lucide-vue-next';

const props = defineProps<{
  show: boolean;
  title: string;
  id: string;
  confirmLabel?: string;
  loading?: boolean;
  size: string
}>();

const emit = defineEmits(['close', 'confirm']);

// Memetakan props size ke class Tailwind
const modalSizeClass = computed(() => {
  switch (props.size) {
    case 'xs': return 'max-w-xs';
    case 'sm': return 'max-w-sm';
    case 'md': return 'max-w-md';
    case 'lg': return 'max-w-lg';
    case 'xl': return 'max-w-xl';
    case '2xl': return 'max-w-2xl';
    case '3xl': return 'max-w-3xl';
    case '4xl': return 'max-w-4xl';
    case '5xl': return 'max-w-5xl';
    case '6xl': return 'max-w-6xl';
    case '7xl': return 'max-w-7xl';
    case '8xl': return 'max-w-8xl';
    case 'full': return 'max-w-[95vw]';
    default: return 'max-w-2xl'; // Default jika tidak diisi
  }
});

// Close on ESC key
onMounted(() => {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && props.show) emit('close');
  });
});


</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" @click="emit('close')"></div> -->

        <div 
          :class="['relative w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col transition-all', modalSizeClass]"
        >
          <div class="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h3 class="text-lg font-bold text-slate-800">{{ title }}</h3>
              <h3 class="text-sm font-normal text-slate-400">{{ id }}</h3>
            </div>
            <button @click="emit('close')" class="text-slate-400 hover:text-slate-600">✕</button>
          </div>

          <div class="p-6">
            <slot />
          </div>

          <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
            <button 
              @click="emit('close')" 
              class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button 
              @click="emit('confirm')" 
              :disabled="loading"
              class="px-6 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
            >
              <span v-if="loading" class="text-lg">
                <Loader :size="17"  class="text-white animate-spin "/>
              </span>
              {{ confirmLabel || 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>