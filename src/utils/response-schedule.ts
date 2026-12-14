import type { ResponseSchedule } from '@/services/clinical-messaging'

const localClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tehran',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const day = 86_400_000

export function responseWindow(
  schedule: ResponseSchedule | undefined,
  now: number,
) {
  const windows = schedule?.windows
  if (!windows?.length || !Number.isFinite(now)) return
  const parts = localClock.formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((value) => value.type === type)?.value
  const weekday = weekdays.indexOf(part('weekday') ?? '')
  const minute = Number(part('hour')) * 60 + Number(part('minute'))
  const start = Math.floor(now / 60_000) * 60_000 - minute * 60_000
  const leaves = schedule?.leave ?? []
  const leave = leaves.find(
    (interval) =>
      now >= Date.parse(interval.startAt) && now < Date.parse(interval.endAt),
  )
  for (let offset = 0; offset < 14; offset++) {
    for (const window of [...windows].sort(
      (a, b) => a.startMinute - b.startMinute,
    )) {
      if (window.weekday !== (weekday + offset) % 7) continue
      const opening = start + offset * day + window.startMinute * 60_000
      const end = start + offset * day + window.endMinute * 60_000
      if (end <= now) continue
      let candidate = Math.max(now, opening)
      for (const absence of [...leaves].sort((a, b) =>
        a.startAt.localeCompare(b.startAt),
      )) {
        if (
          candidate >= Date.parse(absence.startAt) &&
          candidate < Date.parse(absence.endAt)
        )
          candidate = Date.parse(absence.endAt)
      }
      if (candidate >= end) continue
      if (candidate === now) return { withinHours: true } as const
      return {
        withinHours: false,
        nextAt: new Date(candidate).toISOString(),
        onLeave: Boolean(leave),
      } as const
    }
  }
  return { withinHours: false, onLeave: Boolean(leave) } as const
}
