import pdf from './nutrition-assets/sample-plan.pdf?url'
import png from './nutrition-assets/sample-plan.png?url'
import jpeg from './nutrition-assets/sample-plan.jpg?url'
import type { NutritionMime } from '@/services/nutrition'

const syntheticFiles = {
  'application/pdf': pdf,
  'image/png': png,
  'image/jpeg': jpeg,
}

export async function fetchSyntheticNutritionFile(
  mime: NutritionMime,
  signal: AbortSignal,
) {
  // URLs belong to bundled fictional samples. Real files must be authorized
  // and delivered by the backend document service.
  const response = await fetch(syntheticFiles[mime], {
    signal,
    cache: 'no-store',
  })
  if (!response.ok) return new Blob()
  return new Blob([await response.arrayBuffer()], { type: mime })
}
