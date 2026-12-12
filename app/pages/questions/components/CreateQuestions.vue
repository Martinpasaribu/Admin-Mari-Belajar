<script setup lang="ts">
import { 
  Plus, Trash2, HelpCircle, Video, Music, 
  Image as ImageIcon, Type, FileText, 
  Section,
  ListChecks,
  Settings,
  ChevronDown
} from 'lucide-vue-next';
import ImageUpload from '~/components/shared/ImageUpload.vue';
import VideoPicker from '~/components/shared/VideoPicker.vue';
import DocumentPicker from '~/components/shared/DocumentPicker.vue'
import type { IBab } from '~/types/bab';
import AudioPicker from '~/components/shared/AudioPicker.vue';
import RichEditor from '~/components/shared/RichEditor.vue';
import type { ParsedOption } from './BulkOptionsModal.vue';
import BulkOptionsModal from './BulkOptionsModal.vue';
import { useAppToast } from '~/components/AppToast.vue';
import type { ParsedBulkQuestion } from './BulkOptionsModal.vue';


const plainTextToHtml = (text: string) => {
  return text
    .split(/\n{2,}/)
    .map((block) => `<p>${block.replace(/\n/g, '<br>')}</p>`)
    .join('');
};

const handleApplyBulkQuestion = (payload: ParsedBulkQuestion) => {
  if (payload.question) {
    form.value.question_text = plainTextToHtml(payload.question);
    form.value.question_text_base = payload.question;
  }

  if (payload.options.length > 0) {
    form.value.options = payload.options.map((item) => ({
      label: item.label,
      text: item.text,
      image: null,
    }));

    const validLabels = form.value.options.map((o: any) => o.label);
    if (!validLabels.includes(form.value.correct_answer)) {
      form.value.correct_answer = '';
    }
  }

  if (payload.discussion) {
    form.value.discussion_text = plainTextToHtml(payload.discussion);
    form.value.discussion_text_base = payload.discussion;
  }
};

const props = defineProps<{
   show: boolean
   bab: IBab | null,
}>()

const emit = defineEmits(['close', 'success'])
const isSubmitting = ref(false)

const showBulkModal = ref(false);


// 1. Buat fungsi helper untuk nilai awal agar konsisten
const getInitialForm = () => ({
  bab_key: props.bab?._id || "",
  type: 'multiple_choice',
  question_text: '',
  question_audio: null,
  question_images: [],
  options: [
    { label: 'A', text: '', image: null },
    { label: 'B', text: '', image: null },
    { label: 'C', text: '', image: null },
    { label: 'D', text: '', image: null }
  ],
  correct_answer: '',
  discussion_text: '',
  section: {},
  discussion_video: null,
  discussion_image: null,
  order: 0,
  isActive: true,
  question_text_base: '',
  discussion_text_base: '',
})

const form = ref<any>(getInitialForm())


const { syncPlainText } = useTextStripper();


// Daftarkan field yang mau dipantau secara otomatis
syncPlainText(form, [
  { htmlField: 'question_text', baseField: 'question_text_base' },
  { htmlField: 'discussion_text', baseField: 'discussion_text_base' }
]);


// Update Watcher untuk Reset Form yang lebih aman
watch(() => props.show, (newVal) => {
  if (newVal) {
    form.value.bab_key = (props.bab as any)?._id || "";
  } else {
    // Reset nilai tanpa mengganti referensi objek total agar watcher syncPlainText tidak putus
    Object.assign(form.value, getInitialForm());
  }
})


const addOption = () => {
  const nextLabel = String.fromCharCode(65 + form.value.options.length) // A, B, C...
  form.value.options.push({ label: nextLabel, text: '', image: null })
}

const removeOption = (index: number) => {
  form.value.options.splice(index, 1)
  // Re-label options
  form.value.options.forEach((opt: { label: string; }, i: number) => {
    opt.label = String.fromCharCode(65 + i)
  })
}

const performUpload = async (file: any, endpoint: 'upload-single' | 'upload-multiple') => {
  if (!file) return null
  const formData = new FormData()
  if (Array.isArray(file)) {
    file.forEach(f => formData.append('files', f))
  } else {
    formData.append('file', file)
  }
  
  const res = await $fetch<any>(`/api/media/${endpoint}`, { method: 'POST', body: formData })
  return res.data || res
}


const appToast = useAppToast()

const handleSave = async () => {
  isSubmitting.value = true

  appToast.show({
    name: 'save-question',
    type: 'loading',
    title: 'Menyimpan soal',
    description: 'Sedang mengunggah media dan menyimpan data soal...',
  })

  try {
    const [audio, video, image] = await Promise.all([
      performUpload(form.value.question_audio, 'upload-single'),
      performUpload(form.value.discussion_video, 'upload-single'),
      performUpload(form.value.discussion_image, 'upload-single'),
    ])

    const images = form.value.question_images.length
      ? await performUpload(form.value.question_images, 'upload-multiple')
      : []

    const processedOptions = await Promise.all(
      form.value.options.map(async (opt: any) => {
        if (form.value.type === 'image_options' && opt.image) {
          const uploadedImg = await performUpload(opt.image, 'upload-single')
          return { ...opt, image: uploadedImg }
        }
        return opt
      }),
    )

    const payload = {
      ...form.value,
      question_audio: audio,
      question_images: images,
      discussion_video: video,
      discussion_image: image,
      options: form.value.type === 'essay' ? [] : processedOptions,
    }

    const res = await $fetch<{ success?: boolean; message?: string | string[] }>('/api/questions', {
      method: 'POST',
      body: payload,
    })

    if (res?.success) {
      appToast.show({
        name: 'save-question',
        type: 'success',
        title: 'Berhasil menyimpan',
        description: 'Soal berhasil disimpan.',
      })
      emit('success')
      form.value = getInitialForm()
    } else {
      appToast.show({
        name: 'save-question',
        type: 'error',
        title: 'Validasi gagal',
        description: res?.message || 'Data belum valid.',
      })
    }
  } catch (err: any) {
    appToast.show({
      name: 'save-question',
      type: 'error',
      title: 'Gagal menyimpan soal',
      description: err?.data?.message || err?.message || 'Terjadi kesalahan pada server.',
    })
  } finally {
    isSubmitting.value = false
  }
}

// Copy pertanyaan 

const copied = ref(false)

const stripHtml = (html: string = '') => {
  if (!html) return ''
  if (typeof window === 'undefined') {
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  }
  const div = document.createElement('div')
  div.innerHTML = html
  return (div.textContent || div.innerText || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const buildCopyText = () => {
  // Prioritaskan question_text_base jika sudah tersinkron, atau bersihkan question_text
  const questionText = (form.value.question_text_base || stripHtml(form.value.question_text)).trim()
  const lines: string[] = []

  if (questionText) {
    lines.push(questionText)
  }

  if (form.value.type !== 'essay' && Array.isArray(form.value.options) && form.value.options.length > 0) {
    const formattedOptions = form.value.options
      .map((opt: { label: string; text?: string; image?: any }) => {
        const optText = (opt.text || '').trim()
        if (form.value.type === 'image_options') {
          return `${opt.label}. ${optText || (opt.image ? '[Gambar]' : '')}`.trim()
        }
        return optText ? `${opt.label}. ${optText}` : ''
      })
      .filter(Boolean)

    if (formattedOptions.length > 0) {
      if (lines.length > 0) lines.push('')
      lines.push(...formattedOptions)
    }
  }

  return lines.join('\n').trim()
}

const handleCopyQuestionAndOptions = async () => {
  const textToCopy = buildCopyText()

  if (!textToCopy) {
    appToast.show({
      name: 'copy-question',
      type: 'error',
      title: 'Tidak ada yang disalin',
      description: 'Pertanyaan atau opsi masih kosong.',
    })
    return
  }

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(textToCopy)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = textToCopy
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }

    copied.value = true
    appToast.show({
      name: 'copy-question',
      type: 'success',
      title: 'Berhasil disalin',
      description: 'Pertanyaan dan opsi sudah disalin ke clipboard.',
    })

    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    appToast.show({
      name: 'copy-question',
      type: 'error',
      title: 'Gagal menyalin',
      description: 'Browser tidak mengizinkan akses clipboard.',
    })
  }
}

// const handleKeyDown = (e: KeyboardEvent) => {
//   if (!props.show) return;

//   // Jika tekan Escape -> Tutup Modal
//   if (e.key === 'Escape') {
//     emit('close');
//   }

//   if (e.key === 'Enter' && e.target?.tagName !== 'TEXTAREA') {
//     if (!isSubmitting.value) { // Gunakan state isSubmitting lokal
//       handleSave(); // Panggil fungsi save lokal, bukan emit
//     }
//   }
// };

// onMounted(() => {
//   window.addEventListener('keydown', handleKeyDown);
// });

// onUnmounted(() => {
//   window.removeEventListener('keydown', handleKeyDown);
// });

const showSettings = ref(false);


const labelClass = "block text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-widest"
const inputClass = "w-full bg-white px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
</script>

<template>
  <GenericModal 
    :show="show"
    :id="`Bab : ${bab?.name!} `" 
    title="Tambah Soal Baru" 
    @close="emit('close')" 
    @confirm="handleSave" 
    :loading="isSubmitting"
    size="full"
  >
    <div class="max-h-[75vh] overflow-y-auto px-1 custom-scrollbar">
      
      <div class="flex justify-between py-2">

        <div class="mb-2">
          <label :class="labelClass">Select Section Bab</label>
          <select 
            v-model="form.section" 
            :class="inputClass"
            :disabled="isSubmitting"
          >
            <option :value="null" disabled>{{ isSubmitting ? 'Loading...' : 'Choose section bab' }}</option>
            <option v-for="sec in bab?.section" :key="sec._id" :value="sec">
              {{ sec.name }}
            </option>
          </select>
        </div>
        
        <button
          type="button"
          @click="showSettings = !showSettings"
          :class="[
            'text-xs px-3.5 my-1 rounded-xl font-bold flex items-center gap-1.5 border transition-all',
            showSettings
              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          ]"
        >
          <Settings class="w-3.5 h-3.5" />
          <span>Settings</span>
          <ChevronDown
            :class="['w-3.5 h-3.5 transition-transform', showSettings ? 'rotate-180' : '']"
          />
        </button>

      </div>
      


      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        

        <div class="lg:col-span-7 space-y-8">
          
          
          <div v-if="showSettings">

            <!-- Setting  Question-->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <div>
                <label :class="labelClass">Tipe Soal</label>
                <select v-model="form.type" :class="inputClass">
                  <option value="multiple_choice">Pilihan Ganda</option>
                  <option value="image_options">Pilihan Gambar</option>
                  <option value="essay">Essay / Isian</option>
                </select>
              </div>
              <div>
                <label :class="labelClass">Urutan (No. Soal)</label>
                <input v-model.number="form.order" type="number" :class="inputClass" />
              </div>
              <div class="flex items-end pb-2">
                 <label class="flex items-center gap-3 cursor-pointer">
                    <input v-model="form.isActive" type="checkbox" class="w-5 h-5 accent-blue-600" />
                    <span class="text-sm font-bold text-slate-600">Aktifkan Soal</span>
                 </label>
              </div>
            </div>
  
            <!-- File Pendukung -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="p-4 border border-dashed border-slate-300 rounded-2xl">
                <label :class="labelClass" class="flex items-center gap-2">
                  <Music class="w-4 h-4" /> Audio Soal (Optional)
                </label>
                <AudioPicker v-model="form.question_audio" label="Upload Audio MP3" />
              </div>
              <div class="p-4 border border-dashed border-slate-300 rounded-2xl">
                <label :class="labelClass" class="flex items-center gap-2">
                  <ImageIcon class="w-4 h-4" /> Gambar Pendukung
                </label>
                <div class="mt-8">
                    <h3 class="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em] mb-4">Galeri Gambar</h3>
                    <ImageUpload v-model="form.question_images" multiple label="Tambah Gambar" />
                </div>
              </div>
            </div>

          </div>

          <div class="flex items-center justify-between border-b pb-2">
            <div class="flex items-center gap-2">
              <HelpCircle class="w-5 h-5 text-blue-500" />
              <h3 class="font-bold text-slate-700">Pertanyaan</h3>
            </div>

            <button
              type="button"
              @click="handleCopyQuestionAndOptions"
              class="text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 hover:bg-slate-200 transition-colors"
            >
              <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-600" />
              <Copy v-else class="w-3.5 h-3.5 text-slate-600" />
              <span>{{ copied ? 'Tersalin' : 'Salin Soal & Opsi' }}</span>
            </button>
          </div>

          <div class="space-y-4">

            <ClientOnly>
              <RichEditor v-model="form.question_text" />
              <template #fallback>
                <div class="h-[250px] w-full bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex items-center justify-center">
                  <span class="text-xs text-slate-400 font-medium">Memuat Editor...</span>
                </div>
              </template>
            </ClientOnly>


            
          </div>

          <div class="space-y-4 pt-6 border-t">

            <div class="flex items-center gap-2 border-b pb-2">
              <Video class="w-5 h-5 text-purple-500" />
              <h3 class="font-bold text-slate-700">Pembahasan (Discussion)</h3>
            </div>

            <ClientOnly>
              <RichEditor v-model="form.discussion_text" />
              <template #fallback>
                <div class="h-[250px] w-full bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex items-center justify-center">
                  <span class="text-xs text-slate-400 font-medium">Memuat Editor...</span>
                </div>
              </template>
            </ClientOnly>

            <div class="flex flex-col md:flex-row justify-between items-center gap-2 border-b pb-2">

              <div class="w-full">
                <label :class="labelClass">File Pembahasan (Optional)</label>
                <VideoPicker v-model="form.discussion_video" label="Pilih Video Pembahasan" />
              </div>
  
              <ImageUpload 
                v-model="form.discussion_image" 
                label="Gambar Pembahasan" 
                aspect-ratio="video"
                description="Will be used as card background"
              />

            </div>
            
          </div>

        </div>

        <div class="lg:col-span-5 space-y-4 lg:sticky lg:top-0">
          
          <div v-if="form.type !== 'essay'" class="space-y-4">
            <div class="flex items-center justify-between border-b pb-2">
              <div class="flex items-center gap-2">
                <FileText class="w-5 h-5 text-emerald-500" />
                <h3 class="font-bold text-slate-700">Pilihan Jawaban</h3>
              </div>

                <div class="flex items-center justify-between">

                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      @click="showBulkModal = true"
                      class="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-blue-100 transition-colors"
                    >
                      <ListChecks class="w-3.5 h-3.5" />Petakan
                    </button>
                    <button
                      type="button"
                      @click="addOption"
                      class="text-xs bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-emerald-100 transition-colors"
                    >
                      <Plus class="w-3 h-3" /> Tambah Opsi
                    </button>
                  </div>
                </div>
  
            </div>

            <div class="space-y-3 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
              <div v-for="(opt, index) in form.options" :key="index" class="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 items-start">
                <div class="bg-blue-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0">
                  {{ opt.label }}
                </div>
                
                <div class="flex-1 space-y-3">
                  <input v-if="form.type === 'multiple_choice'" v-model="opt.text" type="text" :class="inputClass" placeholder="Teks jawaban..." />
                  <ImageUpload v-if="form.type === 'image_options'" v-model="opt.image" label="Gambar Jawaban" aspect-ratio="square" />
                </div>

                <button @click="removeOption(index)" class="p-2 text-slate-400 hover:text-red-500">
                  <Trash2 class="w-5 h-5" />
                </button>
              </div>
            </div>

            <div class="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-100 shadow-sm">
              <label :class="labelClass" class="text-emerald-700">Jawaban Benar</label>
              <select v-model="form.correct_answer" :class="inputClass">
                <option value="" disabled>Pilih Label Jawaban Benar</option>
                <option v-for="opt in form.options" :key="opt.label" :value="opt.label">
                  Opsi {{ opt.label }}
                </option>
              </select>
            </div>
          </div>

          <div v-else class="p-5 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-3 shadow-sm">
            <label :class="labelClass" class="text-emerald-700">Kunci Jawaban (Essay)</label>
            <textarea v-model="form.correct_answer" rows="6" :class="inputClass" placeholder="Masukkan kata kunci atau jawaban benar..."></textarea>
          </div>

        </div>
      </div>


    </div>




  <BulkOptionsModal
    :show="showBulkModal"
    @close="showBulkModal = false"
    @apply="handleApplyBulkQuestion"
  />

  </GenericModal>



</template>