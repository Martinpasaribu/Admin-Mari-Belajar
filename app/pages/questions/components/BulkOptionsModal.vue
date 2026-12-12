<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
        @click.self="emit('close')"
      >
        <div class="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ListChecks class="w-5 h-5" />
              </div>
              <div>
                <h3 class="font-bold text-slate-800 text-base">Import & Petakan Soal Sekaligus</h3>
                <p class="text-xs text-slate-400">
                  Bisa isi pertanyaan saja, opsi saja, pembahasan saja, atau kombinasi ketiganya
                </p>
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
          <div class="p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scrollbar">
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                  Tempel Teks Pertanyaan / Opsi / Pembahasan
                </label>
                <button
                  v-if="rawText"
                  type="button"
                  @click="rawText = ''"
                  class="text-xs text-rose-500 hover:underline font-medium"
                >
                  Bersihkan teks
                </button>
              </div>

              <textarea
                v-model="rawText"
                rows="9"
                :placeholder="samplePlaceholder"
                class="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-mono"
              />
            </div>

            <!-- Live Preview Hasil Parsing -->
            <div class="space-y-3">
              <span class="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                Preview Hasil Pemetaan
              </span>

              <div v-if="hasAnyParsedData" class="space-y-3">
                <!-- Preview Pertanyaan -->
                <div
                  v-if="parsedResult.question"
                  class="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 text-sm"
                >
                  <div class="text-[11px] font-bold uppercase tracking-wider text-blue-600 mb-1">
                    Pertanyaan
                  </div>
                  <p class="text-slate-800 whitespace-pre-line leading-relaxed">
                    {{ parsedResult.question }}
                  </p>
                </div>

                <!-- Preview Opsi -->
                <div
                  v-if="parsedResult.options.length > 0"
                  class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100 space-y-2"
                >
                  <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Pilihan Jawaban ({{ parsedResult.options.length }} Opsi)
                  </div>
                  <div class="max-h-44 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                    <div
                      v-for="item in parsedResult.options"
                      :key="item.label"
                      class="flex items-start gap-2.5 p-2 rounded-lg bg-white/80 border border-emerald-100/80 text-sm"
                    >
                      <span class="w-6 h-6 rounded-md bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {{ item.label }}
                      </span>
                      <p class="text-slate-700 leading-snug">{{ item.text }}</p>
                    </div>
                  </div>
                </div>

                <!-- Preview Pembahasan -->
                <div
                  v-if="parsedResult.discussion"
                  class="p-3.5 rounded-xl bg-purple-50/70 border border-purple-100 text-sm"
                >
                  <div class="text-[11px] font-bold uppercase tracking-wider text-purple-700 mb-1">
                    Pembahasan
                  </div>
                  <p class="text-slate-800 whitespace-pre-line leading-relaxed">
                    {{ parsedResult.discussion }}
                  </p>
                </div>
              </div>

              <div
                v-else
                class="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400"
              >
                Belum ada bagian yang terdeteksi. Anda bisa menempel pertanyaan, opsi (<code class="font-bold">(a)</code>, <code class="font-bold">A.</code>, <code class="font-bold">B.</code>, ...), dan/atau bagian <code class="font-bold">pembahasan :</code>.
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-between gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
            <span class="text-xs text-slate-400">
              Bagian yang kosong tidak akan menimpa data yang sudah ada.
            </span>

            <div class="flex items-center gap-3">
              <button
                type="button"
                @click="emit('close')"
                class="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/70 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                :disabled="!hasAnyParsedData"
                @click="applyMapping"
                class="px-5 py-2 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Terapkan ke Form
              </button>
            </div>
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

export interface ParsedBulkQuestion {
  question: string;
  options: ParsedOption[];
  discussion: string;
}

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'apply', payload: ParsedBulkQuestion): void;
}>();

const rawText = ref('');

const samplePlaceholder = [
  'Ibu kota Indonesia yang baru adalah...',
  '',
  '(a) Jakarta',
  '(b) Nusantara',
  '(c) Surabaya',
  '(d) Bandung',
  '',
  'pembahasan :',
  'Ibu kota negara Indonesia yang baru adalah Nusantara.'
].join('\n');

// Regex awalan opsi: "(a) ", "(A) ", "A. ", "A) ", "A: ", "A - ", atau "A "
const optionStartRegex = /^\(?([A-Za-z])\)?(?:[.):\-]|\s+)\s*(.*)$/;

// Regex marker bagian pembahasan: "pembahasan", "pembahasan :", "penjelasan:", "discussion:"
const discussionHeaderRegex = /^(?:pembahasan|penjelasan|discussion)\s*:?\s*(.*)$/i;

// Header umum yang diabaikan jika berdiri sendiri di awal blok pertanyaan/opsi
const ignoredHeaders = /^(?:pertanyaan|soal|pilihan\s*jawaban|opsi\s*jawaban|options?)\s*:?$/i;

const parsedResult = computed<ParsedBulkQuestion>(() => {
  if (!rawText.value.trim()) {
    return { question: '', options: [], discussion: '' };
  }

  const lines = rawText.value.split(/\r?\n/);

  let mode: 'question' | 'options' | 'discussion' = 'question';
  const questionLines: string[] = [];
  const discussionLines: string[] = [];
  const options: ParsedOption[] = [];
  let currentOption: ParsedOption | null = null;

  const pushCurrentOption = () => {
    if (currentOption) {
      options.push({
        label: currentOption.label,
        text: currentOption.text.trim(),
      });
      currentOption = null;
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    // Cek apakah baris ini memulai bagian pembahasan
    const discussionMatch = trimmed.match(discussionHeaderRegex);
    if (discussionMatch) {
      pushCurrentOption();
      mode = 'discussion';
      const inlineDiscussion = (discussionMatch[1] || '').trim();
      if (inlineDiscussion) {
        discussionLines.push(inlineDiscussion);
      }
      continue;
    }

    if (mode === 'discussion') {
      // Pertahankan paragraf/baris kosong di pembahasan
      if (!trimmed) {
        if (discussionLines.length > 0 && discussionLines[discussionLines.length - 1] !== '') {
          discussionLines.push('');
        }
      } else {
        discussionLines.push(trimmed);
      }
      continue;
    }

    // Jika baris kosong di fase question/options
    if (!trimmed) {
      if (mode === 'question' && questionLines.length > 0 && questionLines[questionLines.length - 1] !== '') {
        questionLines.push('');
      }
      continue;
    }

    // Abaikan label header umum jika belum masuk opsi/pembahasan
    if (mode === 'question' && ignoredHeaders.test(trimmed)) {
      continue;
    }

    // Cek apakah baris adalah opsi baru ((a), A., B., dst.)
    const optMatch = trimmed.match(optionStartRegex);
    if (optMatch) {
      pushCurrentOption();
      mode = 'options';
      currentOption = {
        label: optMatch[1].toUpperCase(),
        text: (optMatch[2] || '').trim(),
      };
      continue;
    }

    if (mode === 'options' && currentOption) {
      // Lanjutan baris opsi sebelumnya (selama belum ketemu marker pembahasan)
      currentOption.text = currentOption.text ? `${currentOption.text} ${trimmed}` : trimmed;
    } else {
      // Masih bagian pertanyaan
      questionLines.push(trimmed);
    }
  }

  pushCurrentOption();

  const question = questionLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const discussion = discussionLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();

  return {
    question,
    options,
    discussion,
  };
});

const hasAnyParsedData = computed(() => {
  return Boolean(
    parsedResult.value.question ||
    parsedResult.value.options.length > 0 ||
    parsedResult.value.discussion
  );
});

const applyMapping = () => {
  if (!hasAnyParsedData.value) return;
  emit('apply', {
    question: parsedResult.value.question,
    options: parsedResult.value.options,
    discussion: parsedResult.value.discussion,
  });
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