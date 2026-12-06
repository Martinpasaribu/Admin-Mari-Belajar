<!-- TruncatedContent.vue -->
<script setup lang="ts">
import { ref } from 'vue';
import { ChevronDown, ChevronUp } from 'lucide-vue-next';

withDefaults(
  defineProps<{
    content: string;
    lineClampClass?: string;
  }>(),
  {
    content: '',
    lineClampClass: 'line-clamp-2',
  }
);

const isExpanded = ref(false);

const toggleExpand = (event: Event) => {
  event.stopPropagation(); // Mencegah baris tabel ter-toggle
  isExpanded.value = !isExpanded.value;
};
</script>

<template>
  <div class="flex flex-col gap-1 items-start">
    <article 
      class="prose prose-slate dark:prose-invert max-w-none 
            prose-headings:text-slate-800 dark:prose-headings:text-white
            prose-p:text-slate-900 dark:prose-p:text-slate-800
            prose-p:leading-relaxed text-xs"
      :class="[!isExpanded ? lineClampClass : '']"
      v-html="content"
    ></article>

    <button 
      v-if="content"
      type="button"
      @click="toggleExpand"
      class="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline mt-0.5 focus:outline-none transition-colors"
    >
      <span>{{ isExpanded ? 'Sembunyikan' : 'Selengkapnya' }}</span>
      <ChevronUp v-if="isExpanded" class="w-3 h-3" />
      <ChevronDown v-else class="w-3 h-3" />
    </button>
  </div>
</template>