<!-- TableFilter.vue -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { Search, RotateCcw, Filter } from 'lucide-vue-next';

export interface FilterOption {
  label: string;
  value: string | number | boolean;
}

export interface DynamicFilter {
  key: string;
  label: string;
  options: FilterOption[];
}

const props = defineProps<{
  searchPlaceholder?: string;
  dynamicFilters?: DynamicFilter[];
}>();

const emit = defineEmits<{
  (e: 'change', filters: { search: string; [key: string]: any }): void;
  (e: 'reset'): void;
}>();

// State internal filter
const searchQuery = ref('');
const selectedFilters = ref<Record<string, any>>({});

// Emit perubahan filter setiap kali nilai berubah
const handleFilterChange = () => {
  emit('change', {
    search: searchQuery.value,
    ...selectedFilters.value,
  });
};

// Reset semua filter
const resetFilters = () => {
  searchQuery.value = '';
  selectedFilters.value = {};
  emit('reset');
  handleFilterChange();
};

// Auto-emit saat pencarian diisi/dihapus
watch(searchQuery, () => {
  handleFilterChange();
});
</script>

<template>
  <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between gap-4">
    <!-- Input Search -->
    <div class="relative flex-1 max-w-md">
      <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="searchPlaceholder || 'Cari nama atau deskripsi...'"
        class="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
      />
    </div>

    <!-- Additional/Dynamic Filters -->
    <div class="flex flex-wrap items-center gap-3">
      <div 
        v-for="filter in dynamicFilters" 
        :key="filter.key"
        class="relative min-w-[140px]"
      >
        <select
          v-model="selectedFilters[filter.key]"
          @change="handleFilterChange"
          class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
        >
          <option value="">Semua {{ filter.label }}</option>
          <option 
            v-for="opt in filter.options" 
            :key="String(opt.value)" 
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
        <Filter class="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      <!-- Tombol Reset Filter -->
      <button
        @click="resetFilters"
        type="button"
        title="Reset Filter"
        class="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl border border-slate-200 transition-all active:scale-95 flex items-center justify-center"
      >
        <RotateCcw class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>