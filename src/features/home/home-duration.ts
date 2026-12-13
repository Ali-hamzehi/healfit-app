import type { HomeDuration } from '@/services/home'

export function validHomeDuration(duration?: HomeDuration) {
  if (!duration) return undefined

  const { currentDay, elapsedDays, totalDays, remainingDays } = duration
  const valid =
    [currentDay, elapsedDays, totalDays, remainingDays].every(
      (value) => Number.isSafeInteger(value) && value >= 0,
    ) &&
    totalDays > 0 &&
    currentDay <= totalDays &&
    elapsedDays + remainingDays === totalDays

  return valid ? duration : undefined
}
