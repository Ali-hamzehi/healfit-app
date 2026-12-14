import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  Clock3,
  FilePlus2,
  Headphones,
  History,
  Info,
  Layers,
  MessageCircle,
  RefreshCw,
  Utensils,
} from 'lucide-react'
import { medicalPath, patientRoutes, subscriptionPath } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import { Icon } from '@/components/ui/Icon'
import {
  isCurrentTreatment,
  type RecordProgress,
  type SubscriptionView,
} from '@/services/subscriptions'
import { persianNumber } from '@/utils/localization'
import {
  BalanceText,
  CareButton,
  CareDate,
  CareRow,
  PeriodBadge,
  PeriodIdentity,
  PeriodOverview,
  TreatmentDates,
} from './SubscriptionUI'

const historyPath = patientRoutes.history.path

function Entitlements({ period }: { period: SubscriptionView }) {
  return (
    <Card className="hf-care-services">
      <SectionHeader
        title="خدمات باقی‌مانده"
        action={<Icon icon={Layers} size={24} />}
      />
      <ul className="hf-care-service-grid">
        <li>
          <Icon icon={ClipboardList} size={20} />
          <span>برنامه غذایی جدید</span>
          <BalanceText balance={period.plans} />
        </li>
        <li>
          <Icon icon={RefreshCw} size={20} />
          <span>بازنگری برنامه</span>
          <BalanceText balance={period.revisions} />
        </li>
        <li>
          <Icon icon={MessageCircle} size={20} />
          <span>گفتگوی درمانی</span>
          <strong>
            {period.access.sendTherapeuticMessage ? 'در دسترس' : 'غیرفعال'}
          </strong>
        </li>
      </ul>
    </Card>
  )
}

function ActiveCare({
  period,
  queued,
}: {
  period: SubscriptionView
  queued?: SubscriptionView
}) {
  const context = (
    route: 'medicalRecord' | 'nutritionPlan' | 'careConversation',
  ) => subscriptionPath(route, period.id)
  return (
    <>
      <PeriodOverview period={period} mode="active" />
      {period.status === 'near-expiry' && (
        <Alert tone="warning" title="دوره شما رو به پایان است">
          <p>می‌توانید شرایط دورهٔ بعد را بررسی کنید.</p>
        </Alert>
      )}
      <Entitlements period={period} />
      <div className="hf-care-action-grid">
        <CareRow
          title="برنامه غذایی من"
          description={
            period.access.viewCurrentPlan && period.latestPlan
              ? 'مشاهدهٔ برنامهٔ فعلی' +
                (period.latestPlan.version
                  ? ' · نسخهٔ ' + persianNumber.format(period.latestPlan.version)
                  : '')
              : period.access.readPlanHistory
                ? 'مشاهدهٔ نسخه‌های پیشین مجاز'
                : 'برنامه‌ای برای مشاهده در دسترس نیست'
          }
          icon={Utensils}
          tone={period.access.viewCurrentPlan ? 'primary' : 'pink'}
          to={
            period.access.viewCurrentPlan || period.access.readPlanHistory
              ? context('nutritionPlan')
              : undefined
          }
        />
        <CareRow
          title="پرونده پزشکی"
          description={
            period.access.readMedicalHistory
              ? 'مشاهدهٔ اطلاعات پرونده'
              : 'پیگیری تکمیل پرونده'
          }
          icon={FilePlus2}
          tone="pink"
          to={context('medicalRecord')}
        />
        <CareRow
          title="گفتگوی درمانی"
          description={
            period.access.sendTherapeuticMessage
              ? 'ارتباط با تیم درمان'
              : 'ارسال پیام در دسترس نیست'
          }
          icon={MessageCircle}
          tone="warm"
          to={
            period.access.sendTherapeuticMessage ||
            period.access.readConversations
              ? context('careConversation')
              : undefined
          }
        />
        <CareRow
          title="محتوای آموزشی"
          description="آموزش در نسخهٔ فعلی ارائه نمی‌شود."
          icon={BookOpen}
          tone="neutral"
        />
      </div>
      <CareRow
        title={queued ? 'مشاهدهٔ دورهٔ بعد' : 'تمدید دوره'}
        description={
          queued ? 'مشاهدهٔ اشتراک در صف شروع' : 'بررسی خرید دورهٔ بعدی'
        }
        icon={RefreshCw}
        to={subscriptionPath('renewal', period.id)}
      />
      <CareRow
        title="سوابق اشتراک‌ها"
        description="مشاهدهٔ دوره‌های قبلی و جزئیات آن‌ها"
        icon={History}
        to={historyPath}
      />
    </>
  )
}

const recordLabels: Record<RecordProgress['status'], string> = {
  'consent-required': 'ناقص',
  incomplete: 'ناقص',
  submitted: 'ارسال‌شده و در انتظار بررسی',
  complete: 'تکمیل‌شده',
  'needs-completion': 'نیاز به تکمیل',
  unavailable: 'وضعیت در دسترس نیست',
}

function PendingCare({ period }: { period: SubscriptionView }) {
  const consent = period.record.status === 'consent-required'
  const needsRecord =
    consent ||
    period.record.status === 'incomplete' ||
    period.record.status === 'needs-completion'
  const policy = period.automaticStart
  return (
    <>
      <PeriodOverview period={period} mode="dark" />
      <Card className="hf-care-prerequisite">
        <SectionHeader
          title="وضعیت پرونده پزشکی"
          action={<Icon icon={FilePlus2} size={24} />}
        />
        <StatusForRecord status={period.record.status} />
        {needsRecord ? (
          <>
            <CareButton
              primary
              to={
                period.record.requestId
                  ? medicalPath('medicalRequest', period.id, {
                      request: period.record.requestId,
                    })
                  : medicalPath(
                      consent ? 'medicalConsent' : 'medicalIntake',
                      period.id,
                    )
              }
            >
              {period.record.status === 'needs-completion'
                ? 'تکمیل موارد خواسته‌شده'
                : 'تکمیل پرونده پزشکی'}
            </CareButton>
            {consent && (
              <p>پیش از ورود به پرونده، رضایت پزشکی دریافت می‌شود.</p>
            )}
          </>
        ) : (
          <p>
            {period.pendingReason ??
              (period.record.status === 'unavailable'
                ? 'پیش‌نیاز شروع دوره هنوز مشخص نشده است.'
                : 'هنوز اولین برنامه غذایی منتشر نشده است.')}
          </p>
        )}
        {period.purchase.package.renewalFollowUp && (
          <p>برای این دوره فرم پیگیری کوتاه تعریف شده است.</p>
        )}
        {!needsRecord && period.record.required && (
          <CareButton to={medicalPath('medicalReview', period.id)}>
            مشاهده وضعیت بررسی پرونده
          </CareButton>
        )}
      </Card>
      <Card className="hf-care-notice">
        <SectionHeader
          title="زمان شروع دوره درمانی"
          action={<Icon icon={CalendarDays} size={24} />}
        />
        <p>دوره با انتشار اولین برنامه غذایی آغاز می‌شود.</p>
        {policy && (
          <p>
            اگر پرونده تا {persianNumber.format(policy.days)} روز پس از تأیید
            پرداخت تکمیل نشود، دوره خودکار شروع می‌شود.
          </p>
        )}
        <dl className="hf-care-deadline">
          <div>
            <dt>تأیید پرداخت</dt>
            <dd>
              <CareDate value={period.confirmedAt} />
            </dd>
          </div>
          {policy && (
            <div>
              <dt>شروع خودکار در صورت تداوم نقص</dt>
              <dd>
                <CareDate value={policy.at} />
              </dd>
            </div>
          )}
        </dl>
      </Card>
      <CareRow
        title="محتوای آموزشی"
        description={
          period.access.education === 'eligible'
            ? 'مجوز آموزشی این پکیج ثبت شده است. درس‌ها در این نسخه ارائه نمی‌شوند.'
            : 'آموزش در نسخهٔ فعلی ارائه نمی‌شود.'
        }
        icon={BookOpen}
      />
      <CareRow title="سوابق اشتراک‌ها" icon={History} to={historyPath} />
    </>
  )
}

function StatusForRecord({ status }: { status: RecordProgress['status'] }) {
  return (
    <strong
      className="hf-care-record-status"
      data-complete={status === 'complete'}
    >
      {recordLabels[status]}
    </strong>
  )
}

export function QueuedCare({
  current,
  queued,
}: {
  current?: SubscriptionView
  queued: SubscriptionView
}) {
  const { purchase } = queued
  return (
    <>
      <div className="hf-care-timeline">
        {current && (
          <section className="hf-care-timeline-group" data-group="current">
            <h2>دوره فعلی</h2>
            <PeriodOverview
              period={current}
              mode={
                isCurrentTreatment(current.status) ? 'queue-current' : 'dark'
              }
            />
          </section>
        )}
        <section className="hf-care-timeline-group" data-group="next">
          <h2>دوره بعدی</h2>
          <Card className="hf-care-queued-card">
            <PeriodIdentity period={queued} />
            <div className="hf-care-pills">
              <PeriodBadge status="queued" />
              <span className="hf-care-confirmed">خرید تأیید شده</span>
            </div>
            <TreatmentDates window={queued.expected} expected />
            <ul className="hf-care-service-grid">
              <li>
                <Icon icon={ClipboardList} size={20} />
                <span>برنامه غذایی</span>
                <strong>
                  {Number.isSafeInteger(purchase.entitlements.plans) &&
                  purchase.entitlements.plans >= 0
                    ? persianNumber.format(purchase.entitlements.plans)
                    : 'نامشخص'}
                </strong>
              </li>
              <li>
                <Icon icon={RefreshCw} size={20} />
                <span>بازنگری برنامه</span>
                <strong>
                  {Number.isSafeInteger(purchase.entitlements.revisions) &&
                  purchase.entitlements.revisions >= 0
                    ? persianNumber.format(purchase.entitlements.revisions)
                    : 'نامشخص'}
                </strong>
              </li>
              <li>
                <Icon icon={MessageCircle} size={20} />
                <span>گفتگوی درمانی</span>
                <strong>
                  {purchase.entitlements.messaging
                    ? 'پس از شروع دوره'
                    : 'در این پکیج ارائه نمی‌شود'}
                </strong>
              </li>
            </ul>
          </Card>
        </section>
      </div>
      <div className="hf-care-policy">
        {current && (
          <CareRow
            title="دورهٔ فعلی شما طبق روال عادی ادامه دارد."
            icon={CalendarCheck}
          />
        )}
        <CareRow
          title="دورهٔ بعدی هنوز شروع نشده است."
          description={
            queued.expected
              ? 'دورهٔ بعدی پس از پایان دورهٔ فعلی آغاز می‌شود.'
              : 'زمان شروع پس از مشخص‌شدن برنامهٔ دوره تعیین می‌شود.'
          }
          icon={Clock3}
        />
        <CareRow title="تمدید اشتراک خودکار نیست." icon={RefreshCw} />
        <CareRow title="انتقال خدمات به شرایط پکیج بستگی دارد." icon={Layers} />
        {purchase.package.renewalFollowUp && (
          <CareRow
            title="فرم پیگیری کوتاه برای این دوره تعریف شده است."
            icon={FilePlus2}
          />
        )}
      </div>
      <CareButton to={historyPath}>مشاهده سوابق</CareButton>
    </>
  )
}

function ArchivedCare({ period }: { period: SubscriptionView }) {
  const expired = period.status === 'expired'
  const { access } = period
  return (
    <>
      <PeriodOverview period={period} mode="dark" />
      <Card className="hf-care-notice">
        <SectionHeader
          title={
            expired
              ? 'دوره شما به پایان رسیده است'
              : period.status === 'suspended'
                ? 'اشتراک شما تعلیق شده است'
                : 'اشتراک شما لغو شده است'
          }
          action={<Icon icon={CalendarCheck} size={24} />}
        />
        <p>سوابق درمانی مجاز این دوره در حساب شما قابل پیگیری است.</p>
      </Card>
      <div className="hf-care-policy">
        <CareRow
          title="برنامه‌های غذایی قبلی"
          icon={Utensils}
          to={
            access.readPlanHistory
              ? subscriptionPath('nutritionPlan', period.id)
              : undefined
          }
          description={
            access.readPlanHistory
              ? undefined
              : 'برنامه‌ای برای مشاهده در دسترس نیست.'
          }
        />
        <CareRow
          title="پرونده پزشکی"
          icon={FilePlus2}
          to={
            access.readMedicalHistory
              ? subscriptionPath('medicalRecord', period.id)
              : undefined
          }
          description={
            access.readMedicalHistory
              ? undefined
              : 'پرونده‌ای برای مشاهده در دسترس نیست.'
          }
        />
        <CareRow
          title="گفتگوهای قبلی"
          icon={MessageCircle}
          to={
            access.readConversations
              ? subscriptionPath('careConversation', period.id)
              : undefined
          }
          description={
            access.readConversations
              ? undefined
              : 'گفتگویی برای مشاهده در دسترس نیست.'
          }
        />
        <CareRow
          title="پشتیبانی عمومی"
          icon={Headphones}
          to={patientRoutes.support.path}
        />
      </div>
      <Card className="hf-care-notice">
        <SectionHeader
          title="نکات مهم"
          action={<Icon icon={Info} size={24} />}
        />
        <ul className="hf-care-restrictions">
          <li>ارسال پیام درمانی جدید برای این دوره بسته است.</li>
          {expired && (
            <li>
              تیم درمان می‌تواند تا ۷۲ ساعت پس از انقضا به پیام‌های واجد شرایطِ
              پیش از انقضا پاسخ دهد.
            </li>
          )}
          {expired && (
            <li>
              {access.education === 'eligible'
                ? 'دسترسی آموزشی این پکیج پس از انقضا برقرار است.'
                : access.education === 'restricted'
                  ? 'دسترسی آموزشی این پکیج پس از انقضا محدود است.'
                  : 'دسترسی آموزشی پس از انقضا تابع شرایط پکیج است.'}
            </li>
          )}
          {period.status === 'suspended' && (
            <li>
              در زمان تعلیق، دریافت برنامهٔ جدید و درخواست بازنگری متوقف است.
            </li>
          )}
        </ul>
      </Card>
      {expired && (
        <CareButton primary to={subscriptionPath('renewal', period.id)}>
          تمدید اشتراک
        </CareButton>
      )}
      <CareButton to={historyPath}>مشاهده سوابق</CareButton>
    </>
  )
}

export function MyCare({
  period,
  queued,
}: {
  period: SubscriptionView
  queued?: SubscriptionView
}) {
  if (isCurrentTreatment(period.status))
    return <ActiveCare period={period} queued={queued} />
  if (period.status === 'awaiting-start') return <PendingCare period={period} />
  if (period.status === 'queued') return <QueuedCare queued={period} />
  if (period.status === 'unavailable')
    return <PeriodOverview period={period} mode="dark" />
  return <ArchivedCare period={period} />
}
