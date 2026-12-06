<!-- TableSkeleton.vue -->
<script setup lang="ts">
interface Header {
  key: string;
  label: string;
}

withDefaults(
  defineProps<{
    headers: Header[];
    rowCount?: number;
  }>(),
  {
    rowCount: 5,
  }
);
</script>

<template>
  <tr 
    v-for="n in rowCount" 
    :key="n" 
    class="animate-pulse border-b border-slate-100"
  >
    <!-- Chevron placeholder -->
    <td class="pl-4 py-4">
      <div class="w-6 h-6 bg-slate-200 rounded-md"></div>
    </td>

    <!-- Dynamic Columns placeholder -->
    <td v-for="header in headers" :key="header.key" class="px-4 py-4">
      <!-- Skeleton Badge / Image -->
      <div v-if="header.key === 'isActive'" class="w-12 h-5 bg-slate-200 rounded-md"></div>
      <div v-else-if="header.key === 'order'" class="w-8 h-4 bg-slate-200 rounded-md"></div>
      <div v-else-if="['icon', 'image_bg'].includes(header.key)" class="w-8 h-8 bg-slate-200 rounded-lg"></div>
      
      <!-- Skeleton Text Default -->
      <div v-else class="h-4 bg-slate-200 rounded w-3/4"></div>
    </td>

    <!-- Actions placeholder -->
    <td class="px-6 py-4 text-right">
      <div class="flex justify-end items-center gap-2">
        <div class="w-20 h-7 bg-slate-200 rounded-lg"></div>
        <div class="w-20 h-7 bg-slate-200 rounded-lg"></div>
        <div class="w-8 h-8 bg-slate-200 rounded-lg"></div>
        <div class="w-8 h-8 bg-slate-200 rounded-lg"></div>
      </div>
    </td>
  </tr>
</template>