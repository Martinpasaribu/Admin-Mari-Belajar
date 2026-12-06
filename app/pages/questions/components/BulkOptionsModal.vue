<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
        @click.self="emit('close')"
      >
        <div class="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ListChecks class="w-5 h-5" />
              </div>
              <div>
                <h3 class="font-bold text-slate-800 text-base">Import & Petakan Pilihan Jawaban</h3>
                <p class="text-xs text-slate-400">Tempel teks opsi A, B, C, D, E sekaligus—otomatis terpetakan</p>
              </div>
            </div>
            <button
              type="button"
              @click="emit('close')"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Body -->
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                Tempel Teks Pilihan Jawaban
              </label>
              <textarea
                v-model="rawText"
                rows="8"
                placeholder="Contoh:&#10;Pilihan Jawaban&#10;A. Semua peserta yang berasal dari luar kota lulus tahap awal.&#10;B. Sebagian peserta yang lulus tahap awal berasal dari luar kota.&#10;C. Sebagian peserta yang berasal dari luar kota tidak lulus tahap awal.&#10;D. Tidak ada peserta luar kota yang mengikuti tes wawancara.&#10;E. Tidak dapat ditarik kesimpulan."
                class="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-mono"
              />
            </div>

            <!-- Live Preview Hasil Parsing -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                  Preview Hasil Pemetaan ({{ parsedOptions.length }} Opsi)
                </span>
                <button
                  v-if="rawText"
                  type="button"
                  @click="rawText = ''"
                  class="text-xs text-rose-500 hover:underline font-medium"
                >
                  Bersihkan teks
                </button>
              </div>

              <div
                v-if="parsedOptions.length > 0"
                class="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar"
              >
                <div
                  v-for="item in parsedOptions"
                  :key="item.label"
                  class="flex items-start gap-3 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 text-sm"
                >
                  <span class="w-6 h-6 rounded-md bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {{ item.label }}
                  </span>
                  <p class="text-slate-700 leading-snug">{{ item.text }}</p>
                </div>
              </div>

              <div
                v-else
                class="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400"
              >
                Belum ada opsi yang terdeteksi. Pastikan diawali huruf seperti <code class="font-bold">A.</code>, <code class="font-bold">B.</code>, <code class="font-bold">C.</code>, dst.
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
            <button
              type="button"
              @click="emit('close')"
              class="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/70 transition-colors"
            >
              Batal
            </button>
            <button
              type="button"
              :disabled="parsedOptions.length === 0"
              @click="applyMapping"
              class="px-5 py-2 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Terapkan {{ parsedOptions.length }} Opsi
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ListChecks, X } from 'lucide-vue-next';

export interface ParsedOption {
  label: string;
  text: string;
}

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'apply', options: ParsedOption[]): void;
}>();

const rawText = ref('');

// Regex mencocokkan awalan label opsi seperti: "A. ", "A) ", "A: ", "A - ", atau "A "
const optionStartRegex = /^([A-Za-z])(?:[.):\-]|\s+)\s*(.*)$/;

// Baris header umum yang harus diabaikan jika tidak berawalan opsi
const ignoredHeaders = /^(pilihan\s*jawaban|opsi\s*jawaban|options?)\s*:?$/i;

const parsedOptions = computed<ParsedOption[]>(() => {
  if (!rawText.value.trim()) return [];

  const lines = rawText.value.split(/\r?\n/);
  const results: ParsedOption[] = [];
  let current: ParsedOption | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (!current && ignoredHeaders.test(line)) {
      continue;
    }

    const match = line.match(optionStartRegex);
    if (match) {
      if (current) {
        results.push({
          label: current.label,
          text: current.text.trim()
        });
      }
      current = {
        label: match[1].toUpperCase() ,
        text: match[2].trim()
      };
    } else if (current) {
      // Lanjutan baris dari opsi sebelumnya
      current.text = current.text ? `${current.text} ${line}` : line;
    }
  }

  if (current) {
    results.push({
      label: current.label,
      text: current.text.trim()
    });
  }

  return results;
});

const applyMapping = () => {
  if (parsedOptions.value.length === 0) return;
  emit('apply', parsedOptions.value);
  rawText.value = '';
  emit('close');
};
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>