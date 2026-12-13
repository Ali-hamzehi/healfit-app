import { Check } from 'lucide-react'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/Progress'
import { HeroCard } from '@/components/ui/Surfaces'
import type { HomeDoctor, HomeDuration } from '@/services/home'
import { validHomeDuration } from './home-duration'
import { toPersianDigits } from '@/utils/localization'

const percentage = new Intl.NumberFormat('fa-IR', { style: 'percent' })
const digits = (value: number) => toPersianDigits(String(value))

export function DoctorSummary({ doctor }: { doctor: HomeDoctor }) {
  return (
    <div className="hf-home-doctor">
      <p className="text-name">{doctor.name}</p>
      <p className="text-meta hf-muted">{doctor.specialty}</p>
    </div>
  )
}

function DurationProgress({ elapsedDays, totalDays }: HomeDuration) {
  const elapsed = percentage.format(elapsedDays / totalDays)
  return (
    <ProgressBar
      className="hf-home-duration"
      label="مدت سپری‌شدهٔ اشتراک"
      value={elapsedDays}
      max={totalDays}
      valueText={elapsed + ' از مدت دوره سپری شده'}
      caption="value-below"
      dir="rtl"
    />
  )
}

export function SubscriptionHero({
  duration,
  doctor,
}: {
  duration?: HomeDuration
  doctor?: HomeDoctor
}) {
  const days = validHomeDuration(duration)
  return (
    <HeroCard className="hf-home-subscription" curve="subscription">
      <h2 className="hf-home-status text-status">
        <span>
          <Icon icon={Check} size={16} />
        </span>
        اشتراک فعال
      </h2>
      {days ? (
        <>
          <div className="hf-home-period">
            <p className="text-body hf-muted">
              روز {digits(days.currentDay)} از {digits(days.totalDays)} — برنامه
              فعلی
            </p>
            <p className="text-remaining-days">
              {digits(days.remainingDays)} روز باقی‌مانده
            </p>
          </div>
          <DurationProgress {...days} />
        </>
      ) : (
        <p className="hf-home-period text-body hf-muted">
          اطلاعات مدت دوره در دسترس نیست
        </p>
      )}
      {doctor && <DoctorSummary doctor={doctor} />}
    </HeroCard>
  )
}
