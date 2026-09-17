// app/composables/useBaseUrl.ts

export const useBaseUrl = (): string => {
  const runtime = useRuntimeConfig()
  return (runtime.public.apiBase as string) || 'http://localhost:5002/api/v1'
}