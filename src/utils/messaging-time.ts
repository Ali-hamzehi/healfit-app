import { formatJalaliDate } from './localization'

const clock = new Intl.DateTimeFormat('fa-IR-u-nu-arabext', {
  timeZone: 'Asia/Tehran',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export const messageTime = (iso: string) => clock.format(new Date(iso))
export const messageDate = (iso: string) => formatJalaliDate(new Date(iso))
export const messageDateTime = (iso: string) =>
  messageDate(iso) + '، ' + messageTime(iso)
