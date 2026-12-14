import { useState } from 'react'
import {
  BadgeCheck,
  CalendarDays,
  ChevronLeft,
  Circle,
  UserRound,
} from 'lucide-react'
import {
  usePatientLinkState,
  doctorPath,
  packagePath,
  patientRoutes,
} from '@/app/routes'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Card } from '@/components/ui/Surfaces'
import { Icon } from '@/components/ui/Icon'
import { StatusBadge } from '@/components/ui/StatusBadge'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import type { Doctor, PackageOffer, PublicOffer } from '@/services/catalog'
import { formatToman } from '@/utils/localization'
import type { ReactNode } from 'react'

import { denialText, entitlementItems, numberText } from './catalog-content'

const acceptance = {
  open: 'پذیرش فعال',
  limited: 'پذیرش محدود',
  closed: 'پذیرش بسته',
  full: 'ظرفیت تکمیل',
} as const

export function StageState({
  kind,
  retry,
  unavailable = 'این صفحه در دسترس نیست',
  back = patientRoutes.doctors.path,
}: {
  kind?: string
  retry: () => void
  unavailable?: string
  back?: string
}) {
  if (!kind) return <LoadingIndicator />
  if (kind === 'network' || kind === 'offline')
    return (
      <ErrorState
        headingLevel={2}
        title={
          kind === 'offline'
            ? 'اتصال اینترنت برقرار نیست'
            : 'بارگذاری انجام نشد'
        }
        action={
          <Button variant="outline" onClick={retry}>
            تلاش مجدد
          </Button>
        }
      />
    )
  return (
    <EmptyState
      headingLevel={2}
      title={
        kind === 'forbidden'
          ? 'دسترسی به این درخواست امکان‌پذیر نیست'
          : unavailable
      }
      description={null}
      action={
        <ButtonLink to={back} variant="outline">
          {back === patientRoutes.home.path
            ? 'بازگشت به خانه'
            : 'بازگشت به پزشکان'}
        </ButtonLink>
      }
    />
  )
}

export function DoctorPortrait({ name, src }: { name: string; src?: string }) {
  const [failedSource, setFailedSource] = useState<string>()
  return (
    <div className="hf-doctor-portrait">
      {src && failedSource !== src ? (
        <img alt="" src={src} onError={() => setFailedSource(src)} />
      ) : (
        <span aria-label={'تصویر ' + name + ' در دسترس نیست'} role="img">
          <Icon icon={UserRound} size={24} />
        </span>
      )}
    </div>
  )
}

export function DoctorBadges({ doctor }: { doctor: Doctor }) {
  return (
    <div className="hf-doctor-badges">
      <StatusBadge
        className="hf-catalog-badge"
        data-status="verified"
        tone="info"
        icon={BadgeCheck}
      >
        مدارک تأییدشده
      </StatusBadge>
      <StatusBadge
        className="hf-catalog-badge"
        tone={
          doctor.acceptance === 'open'
            ? 'success'
            : doctor.acceptance === 'limited'
              ? 'warning'
              : 'neutral'
        }
        data-status={doctor.acceptance}
        icon={Circle}
      >
        {acceptance[doctor.acceptance]}
      </StatusBadge>
    </div>
  )
}

export function DoctorIdentity({
  doctor,
  level = 2,
}: {
  doctor: Doctor
  level?: 2 | 3
}) {
  const Heading = level === 2 ? 'h2' : 'h3'
  return (
    <div className="hf-doctor-identity">
      <DoctorPortrait name={doctor.name} src={doctor.portrait} />
      <div className="hf-doctor-copy">
        <Heading>{doctor.name}</Heading>
        <p>{doctor.title}</p>
        {doctor.expertise.length > 0 && (
          <p className="hf-doctor-areas">
            {doctor.expertise.map(({ label }) => label).join('، ')}
          </p>
        )}
      </div>
      <DoctorBadges doctor={doctor} />
    </div>
  )
}

export function ProfileLink({
  doctor,
  variant = 'primary',
}: {
  doctor: Doctor
  variant?: 'primary' | 'outline'
}) {
  const state = usePatientLinkState()
  return (
    <ButtonLink
      to={doctorPath(doctor.id)}
      state={state}
      variant={variant}
      aria-label={'مشاهده پروفایل ' + doctor.name}
    >
      مشاهده پروفایل <Icon icon={ChevronLeft} size={16} />
    </ButtonLink>
  )
}

export function PackageOfferBody({
  offer,
  showServices = false,
}: {
  offer: PackageOffer
  showServices?: boolean
}) {
  const [missingPhoto, setMissingPhoto] = useState<string>()
  return (
    <div className="hf-package-preview">
      {offer.photo && missingPhoto !== offer.photo && (
        <img
          className="hf-package-preview-photo"
          src={offer.photo}
          alt=""
          onError={() => setMissingPhoto(offer.photo)}
        />
      )}
      <div>
        <h3>{offer.name}</h3>
        {showServices ? (
          <strong className="hf-package-price">
            {formatToman(offer.basePriceToman)}
          </strong>
        ) : (
          <p className="hf-offer-duration">
            <Icon icon={CalendarDays} size={16} /> {numberText(offer.days)} روز
          </p>
        )}
        {showServices && (
          <ul className="hf-offer-services">
            {entitlementItems(offer).map(({ key, label }) => (
              <li key={key}>
                <Icon icon={BadgeCheck} size={16} /> {label}
              </li>
            ))}
          </ul>
        )}
      </div>
      {!showServices && (
        <strong className="hf-package-price">
          {formatToman(offer.basePriceToman)}
        </strong>
      )}
    </div>
  )
}

export function PackageLink({
  entry,
  children,
}: {
  entry: PublicOffer
  children?: ReactNode
}) {
  const state = usePatientLinkState()
  return (
    <ButtonLink
      to={packagePath(entry.doctor.id, entry.offer.id)}
      state={state}
      variant={entry.eligibility.kind === 'denied' ? 'outline' : 'primary'}
      aria-label={'جزئیات ' + entry.offer.name}
    >
      {children ??
        (entry.eligibility.kind === 'denied' ? 'مشاهده جزئیات' : 'جزئیات پکیج')}
      <Icon icon={ChevronLeft} size={16} />
    </ButtonLink>
  )
}

export function PackagePreviewCard({ entry }: { entry: PublicOffer }) {
  return (
    <Card compact className="hf-package-card">
      <PackageOfferBody offer={entry.offer} />
      {entry.eligibility.kind === 'denied' && (
        <Alert tone="neutral">{denialText[entry.eligibility.reason]}</Alert>
      )}
      <PackageLink entry={entry} />
    </Card>
  )
}
import './doctors.css'
