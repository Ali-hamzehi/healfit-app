import { messageDate, messageTime } from '@/utils/messaging-time'

export const notificationGroups = ['امروز', 'دیروز', 'اعلان‌های قبلی'] as const

export function notificationGroup(timestamp: string, now: number) {
  const date = messageDate(timestamp)
  if (date === messageDate(new Date(now).toISOString()))
    return notificationGroups[0]
  if (date === messageDate(new Date(now - 86_400_000).toISOString()))
    return notificationGroups[1]
  return notificationGroups[2]
}

export function notificationTime(timestamp: string, now: number) {
  return notificationGroup(timestamp, now) === notificationGroups[2]
    ? messageDate(timestamp) + '، ' + messageTime(timestamp)
    : messageTime(timestamp)
}
