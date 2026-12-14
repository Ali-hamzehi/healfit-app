import { useId, useState } from 'react'
import { ChevronLeft, MessageCircle } from 'lucide-react'
import { Icon } from '@/components/ui/Icon'
import { Card } from '@/components/ui/Surfaces'
import type { HomeSnapshot } from '@/services/home'
import { toPersianDigits } from '@/utils/localization'
import { formatHomeDate } from './home-format'
import type { HomeAction } from './home-actions'
import { HomeActionLink } from './HomeActionLink'

const decorativePhoto =
  import.meta.env.BASE_URL + 'assets/authentication/nutrition-reference.jpg'

function NutritionImage({ available }: { available: boolean }) {
  const maskId = useId()
  const [failed, setFailed] = useState(false)
  return (
    <>
      <svg className="hf-home-mask" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={maskId} clipPathUnits="objectBoundingBox">
            <path d="M0 0H1C.81 .02 .75 .19 .69 .38C.61 .61 .59 .89 .32 1H0Z" />
          </clipPath>
        </defs>
      </svg>
      <div
        className="hf-home-plan-image"
        aria-hidden="true"
        style={{ clipPath: 'url(#' + maskId + ')' }}
      >
        {available && !failed && (
          <img
            src={decorativePhoto}
            alt=""
            width={258}
            height={260}
            onError={() => setFailed(true)}
          />
        )}
      </div>
    </>
  )
}

export function NutritionPlanPreview({
  plan,
  action,
  showPhoto,
}: {
  plan: HomeSnapshot['plan']
  action?: HomeAction
  showPhoto: boolean
}) {
  if (plan.visibility !== 'published')
    return (
      <Card className="hf-home-plan-unavailable">
        <h2 className="text-section">آخرین برنامه غذایی</h2>
        <p className="text-body hf-muted">
          برنامه غذایی در حال حاضر در دسترس نیست
        </p>
      </Card>
    )

  const dateLabel = formatHomeDate(plan.updatedAt)

  return (
    <Card className="hf-home-plan">
      <NutritionImage available={showPhoto} />
      <div className="hf-home-plan-content">
        <h2 className="text-plan-title">
          <span className="text-name">آخرین</span> <strong>برنامه غذایی</strong>
        </h2>
        <p className="text-meta hf-muted">
          {dateLabel ? (
            <>
              آخرین به‌روزرسانی:{' '}
              <time dateTime={plan.updatedAt}>{dateLabel}</time>
            </>
          ) : (
            'تاریخ به‌روزرسانی در دسترس نیست'
          )}
          {plan.version && <> · نسخهٔ {toPersianDigits(String(plan.version))}</>}
        </p>
        {action && (
          <HomeActionLink action={action} primary>
            <Icon icon={ChevronLeft} size={16} />
          </HomeActionLink>
        )}
      </div>
    </Card>
  )
}

export function CommunicationStrip({
  unread,
  action,
  restricted = false,
}: {
  unread?: number
  action?: HomeAction
  restricted?: boolean
}) {
  const known =
    typeof unread === 'number' && Number.isSafeInteger(unread) && unread >= 0
  const count = known
    ? unread === 0
      ? 'پیام خوانده‌نشده‌ای ندارید'
      : toPersianDigits(String(unread)) + ' پیام خوانده‌نشده'
    : 'تعداد پیام‌ها در دسترس نیست'

  return (
    <div className="hf-home-communication">
      <p className="text-name">
        <Icon icon={MessageCircle} size={20} />
        <span>
          {restricted ? 'امکان ارسال پیام درمانی جدید وجود ندارد' : count}
        </span>
      </p>
      {action && <HomeActionLink action={action} />}
    </div>
  )
}
