// app/composables/useNavigation.ts

export const useAppNavigation = () => {
  
  const router = useRouter()
  
  /**
   * Navigasi ke daftar soal berdasarkan Bab tertentu
   * @param babId - ID dari Bab yang dipilih
   */
  const goToQuestionsByBab = (babId: string) => {
    return navigateTo({
      path: '/questions',
      query: { bab_id: babId }
    })
  }
  const goToBabBySubCategory = (subCategory: string) => {
    return navigateTo({
      path: '/bab',
      query: { sub_category: subCategory }
    })
  }
  const goToSubCategoryByCategory = (Category: string) => {
    return navigateTo({
      path: '/sub-categories',
      query: { category: Category }
    })
  }

    // Tambahkan ini di app/composables/useNavigation.ts
  const goToQuestionDetail = (id: string) => {
    return router.push(`/questions/${id}`)
  }

  /**
   * Navigasi ke halaman utama semua soal
   */
  const goToAllQuestions = () => {
    return navigateTo('/admin/questions')
  }

  // Kamu bisa tambah fungsi navigasi lainnya di sini nanti
  // Contoh: const goToEditBab = (id: string) => ...

  return {
    goToQuestionsByBab,
    goToAllQuestions,
    goToQuestionDetail,
    goToBabBySubCategory,
    goToSubCategoryByCategory
  }
}