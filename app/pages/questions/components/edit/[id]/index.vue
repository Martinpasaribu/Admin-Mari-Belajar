<template>
  <div class="w-full max-w-5xl mx-auto p-6">
    <div class="flex items-center justify-between mb-8">
      <div>
        <button @click="$router.back()" class="text-slate-500 text-sm hover:underline mb-2 flex items-center gap-1">
          ← Kembali
        </button>
        <h1 class="text-2xl font-bold text-slate-900">Edit Pertanyaan</h1>
      </div>
      <div class="flex gap-3">
        <button 
          @click="handleUpdate" 
          :disabled="isUpdating"
          class="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg disabled:opacity-50 transition-all"
        >
          {{ isUpdating ? 'Menyimpan...' : 'Simpan Perubahan' }}
        </button>
      </div>
    </div>

    <div v-if="isLoading" class="flex justify-center p-20">
      <PageLoading
        v-if="isLoading" 
        variant="inline" 
        text="Memuat Soal" 
        subtext="Menyiapkan editor dan lampiran media"
        min-height="min-h-[400px]"
      />
    </div>

    <div v-else class="grid grid-cols-1 gap-8">

      <div class="lg:col-span-2 space-y-6">

        <div class="text-slate-400 capitalize p-2">{{ form.code }}</div>

        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
          
          <div v-if="bab?.section?.length > 0" class="mb-2">
            <label :class="labelClass">Select Section Bab</label>
            <select v-model="form.section" :class="inputClass">
              <option :value="null">Choose section bab</option>
              <option v-for="sec in bab.section" :key="sec._id" :value="sec">
                {{ sec.name }}
              </option>
            </select>
          </div>


          <div>
            <label class="block text-sm font-bold text-slate-700 mb-2">Isi Pertanyaan</label>
            <!-- <textarea 
              v-model="form.question_text"
              rows="4"
              class="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="Tuliskan soal di sini..."
            ></textarea> -->

            <ClientOnly>
              <RichEditor v-model="form.question_text" />
              <template #fallback>
                <div class="h-[250px] w-full bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex items-center justify-center">
                  <span class="text-xs text-slate-400 font-medium">Memuat Editor...</span>
                </div>
              </template>
            </ClientOnly>

          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">Tipe Soal</label>
              <select v-model="form.type" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none">
                <option value="multiple_choice">Pilihan Ganda (Teks)</option>
                <option value="image_options">Pilihan Ganda (Gambar)</option>
                <option value="essay">Essay / Isian</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">Nomor Urut</label>
              <input v-model="form.order" type="number" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
            </div>
          </div>

          <div v-if="form.type !== 'essay'" class="space-y-4">
            <label class="block text-sm font-bold text-slate-700">Pilihan Jawaban & Kunci</label>
            <div v-for="(opt, index) in form.options" :key="index" class="flex items-start gap-3 p-4 border border-slate-100 rounded-xl bg-slate-50">
              <input 
                type="radio" 
                :value="opt.label" 
                v-model="form.correct_answer"
                class="mt-1.5 w-4 h-4 text-blue-600"
              />
              <div class="flex-1 space-y-2">
                <span class="font-bold text-slate-500 text-xs uppercase">Opsi {{ opt.label }}</span>
                <input 
                  v-if="form.type === 'multiple_choice'"
                  v-model="opt.text" 
                  type="text" 
                  class="w-full p-2 bg-white border border-slate-200 rounded-lg outline-none"
                  placeholder="Isi jawaban..."
                />
                <div v-if="form.type === 'image_options'" class="flex items-center gap-3">
                   <img v-if="opt.image?.url" :src="opt.image.url" class="w-16 h-16 object-cover rounded-lg border" />
                   <input type="text" v-model="opt.image.url" placeholder="URL Gambar Opsi" class="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs" />
                </div>
              </div>
            </div>
          </div>

          <div v-else>
            <label class="block text-sm font-bold text-slate-700 mb-2">Kunci Jawaban (Essay)</label>
            <input v-model="form.correct_answer" type="text" class="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500" />
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
          <h3 class="font-bold text-slate-800 border-b pb-2">Pembahasan</h3>
          
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-2 uppercase">Teks Pembahasan</label>
            <!-- <textarea v-model="form.discussion_text" rows="5" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"></textarea> -->
            <ClientOnly>
              <RichEditor v-model="form.discussion_text" />
              <template #fallback>
                <div class="h-[250px] w-full bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex items-center justify-center">
                  <span class="text-xs text-slate-400 font-medium">Memuat Editor...</span>
                </div>
              </template>
            </ClientOnly>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 mb-2 uppercase">URL Video Pembahasan</label>
            <!-- <input v-model="form.discussion_video.url" type="text" class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none" /> -->
              <VideoPicker v-model="form.discussion_video" label="Pilih Video Pembahasan" />
          </div>

          <div v-if="form.question_audio?.url" class="p-4 border border-dashed border-slate-300 rounded-2xl">
            <label :class="labelClass" class="flex items-center gap-2">
              <Music class="w-4 h-4" /> Audio Soal (Optional)
            </label>

            <AudioPicker v-model="form.question_audio" label="Upload Audio MP3" />

          <div v-if="form.question_audio?.url" class="mt-2">
            <audio controls :src="form.question_audio.url" class="w-full"></audio>
          </div>

          </div>

          <hr />

          <div class="flex items-center justify-between">
            <span class="text-sm font-bold text-slate-700">Status Aktif</span>
            <button 
              @click="form.isActive = !form.isActive"
              :class="form.isActive ? 'bg-green-500' : 'bg-slate-300'"
              class="w-12 h-6 rounded-full transition-all relative"
            >
              <div :class="form.isActive ? 'translate-x-6' : 'translate-x-1'" class="absolute top-1 bg-white w-4 h-4 rounded-full transition-transform"></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { IQuestion } from '~/types/questions';
import RichEditor from '~/components/shared/RichEditor.vue';
import VideoPicker from '~/components/shared/VideoPicker.vue';
import AudioPicker from '~/components/shared/AudioPicker.vue';
import { Music } from 'lucide-vue-next';
import PageLoading from '~/components/loading/PageLoading.vue';

const Base_url = useBaseUrl()

// definePageMeta({ layout: 'admin' });

const route = useRoute();
const questionId = route.params.id;
const isUpdating = ref(false);
const bab = ref<any>()
const isLoading = ref(true);
const data = ref<any | null>(null);

// State Form (Default structure)
const form = ref<any>({
  type: 'multiple_choice',
  order: 0,
  options: [
    { label: 'A', text: '', image: { url: '' } },
    { label: 'B', text: '', image: { url: '' } },
    { label: 'C', text: '', image: { url: '' } },
    { label: 'D', text: '', image: { url: '' } },
    { label: 'E', text: '', image: { url: '' } },
  ],
  correct_answer: '',
  question_text: '',
  question_text_base: '',
  discussion_text: '',
  discussion_text_base: '',
  discussion_video: null,
  question_audio: '',
  isActive: true,
  section: null
});

const { syncPlainText } = useTextStripper();

// Daftarkan field yang mau dipantau secara otomatis
syncPlainText(form, [
  { htmlField: 'question_text', baseField: 'question_text_base' },
  { htmlField: 'discussion_text', baseField: 'discussion_text_base' }
]);

// 1. Fetch Data Awal Penting aturan respone

const fetchQuestion = async () => {
  isLoading.value = true;
  try {
    const res = await $fetch<any>(`${Base_url}/questions/${questionId}`);
    // Sesuaikan jika API membungkus data di dalam res.data
    data.value = res?.data ?? res;
  } catch (err) {
    console.error('Gagal mengambil data soal:', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchQuestion();
});

// 2. Masukkan data ke form saat data berhasil diload
watchEffect(() => {
  if (data.value) {
    // 1. Map data ke form

    // 2. Simpan data bab
    bab.value = data.value.bab_key;

    form.value = { 
      ...data.value,
      discussion_video: data.value.discussion_video || { url: '' },
      question_images: data.value.question_images || [],
      question_audio: data.value.question_audio || []
    };

    console.log("data ", JSON.stringify(data.value));

    // 3. Gunakan optional chaining untuk logging agar tidak error jika null
    if (bab.value?.section) {
      console.log("Sections found:", JSON.stringify(bab.value.section));
    } else {
      console.log("Bab atau Section belum dimuat");
    }
  }
});

const performUpload = async (file: any, endpoint: 'upload-single' | 'upload-multiple') => {
  // 1. Cek apakah file ada
  if (!file) return null;

  // 2. LOGIKA KRUSIAL: Cek apakah ini File asli atau hanya data URL lama
  // Jika file adalah instance dari File (hasil input file), maka upload.
  // Jika bukan (misal objek dari database), kembalikan datanya langsung tanpa upload.
  const isFile = file instanceof File;
  const isMultipleFiles = Array.isArray(file) && file[0] instanceof File;

  if (!isFile && !isMultipleFiles) {
    return file; // Langsung kembalikan data lama (URL/Objek)
  }

  const formData = new FormData();
  if (Array.isArray(file)) {
    file.forEach(f => formData.append('files', f));
  } else {
    formData.append('file', file);
  }
  
  const res = await $fetch<any>(`/api/media/${endpoint}`, { 
    method: 'POST', 
    body: formData 
  });
  
  return res.data || res;
}

// 3. Fungsi Update ke Backend
const handleUpdate = async () => {
  isUpdating.value = true;
  try {
        
    // 1. Upload Multimedia Soal
    const [audio, video] = await Promise.all([
      performUpload(form.value.question_audio, 'upload-single'),
      performUpload(form.value.discussion_video, 'upload-single')
    ])

    const images = form.value.question_images.length 
      ? await performUpload(form.value.question_images, 'upload-multiple') 
      : []

          // 2. Upload Gambar Pilihan Jawaban (Jika tipe image_options)
    const processedOptions = await Promise.all(form.value.options.map(async (opt: any) => {
      if (form.value.type === 'image_options' && opt.image) {
        const uploadedImg = await performUpload(opt.image, 'upload-single')
        return { ...opt, image: uploadedImg }
      }
      return opt
    }))

    const cleanVideo = (video && video.url && video.fileId) ? video : null;

    const payload = {
      ...form.value,
      bab_key: form.value.bab_key?._id || form.value.bab_key, 
      section: form.value.section?._id ? form.value.section : form.value.section,
      question_audio: audio || null,
      question_images: images || [],
      discussion_video: cleanVideo, // Kirim null jika data tidak lengkap
      options: form.value.type === 'essay' ? [] : processedOptions
    }

    await $fetch(`${Base_url}/questions/${questionId}`, {
      method: 'PUT',
      body: payload
    });
    
    // Tampilkan notifikasi atau redirect
    alert('Data berhasil diperbarui!');
    navigateTo(`/questions/${questionId}`);
  } catch (error) {
    console.error('Update failed:', error);
    alert('Gagal memperbarui data.');
  } finally {
    isUpdating.value = false;
  }
};


const labelClass = "block text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-widest"
const inputClass = "w-full bg-white px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"

</script>