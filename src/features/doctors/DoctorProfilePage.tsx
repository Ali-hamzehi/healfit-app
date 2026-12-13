import { useCallback } from 'react'
import {
  Clock3,
  GraduationCap,
  Info,
  Layers,
  LockKeyhole,
  PlaySquare,
  Target,
} from 'lucide-react'
import { useParams } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/Feedback'
import { Icon } from '@/components/ui/Icon'
import { Card, HeroCard, SectionHeader } from '@/components/ui/Surfaces'
import type { CatalogService, CatalogViewer } from '@/services/catalog'
import { DoctorIdentity, PackagePreviewCard, StageState } from './CatalogUI'
import { numberText } from './catalog-content'
import { useStageQuery } from './use-stage-query'

export function DoctorProfilePage({
  catalog,
  viewer,
}: {
  catalog: CatalogService
  viewer: CatalogViewer
}) {
  const { doctorId = '' } = useParams()
  const load = useCallback(
    (signal: AbortSignal) => catalog.profile(doctorId, viewer, signal),
    [catalog, doctorId, viewer],
  )
  const { result, retry } = useStageQuery(load)
  if (result?.kind !== 'ready')
    return (
      <StageState
        kind={result?.kind}
        retry={retry}
        unavailable="پروفایل عمومی این پزشک در دسترس نیست"
      />
    )

  const { doctor, packages } = result.data
  const { credentials, schedule, bio, education } = doctor
  return (
    <div className="hf-stage hf-profile">
      <HeroCard className="hf-profile-hero" curve="subscription">
        <DoctorIdentity doctor={doctor} />
      </HeroCard>
      <div className="hf-profile-facts">
        <Card compact className="hf-profile-fact">
          <SectionHeader
            title={
              <>
                <Icon icon={GraduationCap} /> صلاحیت حرفه‌ای
              </>
            }
          />
          {credentials ? (
            <ul>
              <li>{credentials.degree}</li>
              {credentials.academicTitle && (
                <li>{credentials.academicTitle}</li>
              )}
              {credentials.publicLicense && (
                <li>شماره پروانه · {credentials.publicLicense}</li>
              )}
            </ul>
          ) : (
            <p className="hf-muted">جزئیات عمومی مدرک در دسترس نیست.</p>
          )}
        </Card>
        <Card compact className="hf-profile-fact">
          <SectionHeader
            title={
              <>
                <Icon icon={Clock3} /> ساعات پاسخگویی
              </>
            }
          />
          {schedule ? (
            <ul>
              <li>{schedule.days}</li>
              <li>{schedule.hours}</li>
              {schedule.responseWorkingHours !== undefined && (
                <li>
                  زمان پاسخ تنظیم‌شده ·{' '}
                  {numberText(schedule.responseWorkingHours)} ساعت کاری
                </li>
              )}
            </ul>
          ) : (
            <p className="hf-muted">ساعات پاسخگویی اعلام نشده است.</p>
          )}
        </Card>
      </div>
      <Card compact className="hf-profile-bio">
        <SectionHeader
          title={
            <>
              <Icon icon={Info} /> درباره پزشک
            </>
          }
        />
        <p>{bio ?? 'معرفی عمومی پزشک در دسترس نیست.'}</p>
      </Card>
      {!!doctor.expertise.length && (
        <Card compact className="hf-profile-expertise">
          <SectionHeader
            title={
              <>
                <Icon icon={Target} /> حوزه‌های تخصصی
              </>
            }
          />
          <ul>
            {doctor.expertise.map(({ id, label }) => (
              <li key={id}>{label}</li>
            ))}
          </ul>
        </Card>
      )}
      <section className="hf-profile-section" aria-labelledby="doctor-packages">
        <SectionHeader
          headingId="doctor-packages"
          title={
            <>
              <Icon icon={Layers} /> پکیج‌های پزشک
            </>
          }
        />
        {packages.length > 0 ? (
          packages.map((entry) => (
            <PackagePreviewCard key={entry.offer.id} entry={entry} />
          ))
        ) : (
          <EmptyState
            headingLevel={3}
            title="پکیج عمومی در دسترس نیست"
            description={null}
          />
        )}
      </section>
      {!!education?.length && (
        <section
          className="hf-profile-section"
          aria-labelledby="doctor-education"
        >
          <SectionHeader
            headingId="doctor-education"
            title={
              <>
                <Icon icon={PlaySquare} /> محتوای پزشک
              </>
            }
            description="نمایش محتوای آموزشی در این نسخه در دسترس نیست."
          />
          <div className="hf-education-summaries">
            {education.map((item) => (
              <Card key={item.id} compact>
                <h3>{item.title}</h3>
                <p className="hf-muted">
                  {item.access === 'restricted' ? (
                    <>
                      <Icon icon={LockKeyhole} size={16} /> دسترسی محدود
                    </>
                  ) : (
                    'محتوای آزاد'
                  )}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
