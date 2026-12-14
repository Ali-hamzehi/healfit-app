import type {
  SupportTicket,
  SupportCategory,
  SupportReply,
} from '@/services/support-tickets'

const day = 86_400_000

export function seedSupportTickets(
  owner: string,
  now: number,
): readonly SupportTicket[] {
  const cases = [
    {
      reference: 'HF-45821',
      subject: 'پیگیری پرداخت سفارش',
      category: 'payment',
      text: 'سلام، اطلاعات سفارش نمونه را ثبت کردم. لطفاً وضعیت بررسی را اطلاع دهید.',
      response:
        'اطلاعات سفارش نمونه برای بررسی دریافت شد. نتیجه از همین درخواست به شما اطلاع داده می‌شود.',
      age: 0,
      closed: false,
    },
    {
      reference: 'HF-45209',
      subject: 'مشکل ورود به حساب',
      category: 'technical',
      text: 'در صفحهٔ ورود نمونه با خطا روبه‌رو شدم.',
      response: 'گزارش خطای نمونه دریافت شد.',
      age: 2,
      closed: true,
    },
    {
      reference: 'HF-44877',
      subject: 'پیگیری درخواست بازپرداخت',
      category: 'refund',
      text: 'درخواست نمونه برای بررسی ثبت می‌کنم.',
      response: 'درخواست نمونه در سوابق پشتیبانی ثبت شد.',
      age: 9,
      closed: true,
    },
  ] as const
  return cases.map(
    ({ reference, subject, category, text, response, age, closed }) => {
      const id = 'ticket-' + reference.toLowerCase()
      const updatedAt = new Date(now - age * day - 22 * 60_000).toISOString()
      const createdAt = new Date(now - age * day - 44 * 60_000).toISOString()
      const initial: SupportReply = {
        id: id + ':initial',
        at: createdAt,
        text,
        author: 'patient',
      }
      return {
        id,
        reference,
        subject,
        category,
        initial,
        owner,
        scope: 'general-support',
        createdAt,
        updatedAt,
        closedAt: closed ? updatedAt : undefined,
        status: closed ? 'closed' : 'reviewing',
        replies: [
          {
            id: id + ':reply',
            at: updatedAt,
            text: response,
            author: 'general-support',
            readByPatient: closed,
          },
        ],
      } satisfies SupportTicket
    },
  )
}

export function acceptsOrderReference(category: SupportCategory) {
  return category === 'payment' || category === 'refund'
}
