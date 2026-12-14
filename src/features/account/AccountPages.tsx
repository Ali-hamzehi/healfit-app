import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  CalendarDays,
  ChevronLeft,
  ClipboardPlus,
  Download,
  Headset,
  Info,
  LogOut,
  Pencil,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Target,
  UserRound,
} from 'lucide-react'
import { medicalPath, patientRoutes, usePatientLinkState } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { BottomSheet, Dialog } from '@/components/ui/Overlays'
import { HeroCard } from '@/components/ui/Surfaces'
import type { Account } from '@/services/authentication'
import { toPersianDigits } from '@/utils/localization'
import { goalNames } from '@/utils/profile-goals'
import './account.css'

export function AccountSupportLink({
  request,
}: {
  request: 'mobile' | 'deletion'
}) {
  const origin = usePatientLinkState()
  return (
    <ButtonLink
      variant="outline"
      className="hf-account-row"
      to={patientRoutes.supportCreate.path}
      state={{ ...origin, accountRequest: request }}
    >
      <Icon icon={request === 'mobile' ? Phone : Headset} />
      <span>
        {request === 'mobile'
          ? 'درخواست تغییر شماره موبایل'
          : 'درخواست حذف حساب از طریق پشتیبانی'}
        {request === 'deletion' && (
          <small>درخواست با توجه به الزامات نگهداری سوابق بررسی می‌شود.</small>
        )}
      </span>
      <Icon icon={ChevronLeft} />
    </ButtonLink>
  )
}

export function MobileRecovery({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="تغییر شماره موبایل یا بازیابی حساب"
      description="برای بررسی تغییر شمارهٔ ثبت‌شده یا بازیابی حساب، درخواست خود را به پشتیبانی بفرستید. تغییر شماره پس از احراز هویت و تأیید شمارهٔ جدید بررسی می‌شود."
    >
      <AccountSupportLink request="mobile" />
    </BottomSheet>
  )
}

export function AccountPage({
  account,
  mobile,
  medicalSubscription,
  hasUnsent,
  onSignOut,
}: {
  account: Account
  mobile?: string
  medicalSubscription?: string
  hasUnsent: () => boolean
  onSignOut: () => void
}) {
  const [dialog, setDialog] = useState<
    'mobile' | 'logout' | 'install' | 'about'
  >()
  const [unsent, setUnsent] = useState(false)
  const origin = usePatientLinkState()
  const location = useLocation()
  const { profile } = account
  const quickLinks = [
    {
      title: 'سفارش‌ها و پرداخت‌ها',
      icon: ShoppingCart,
      to: patientRoutes.orders.path,
      tinted: true,
    },
    {
      title: 'سوابق اشتراک‌ها',
      icon: CalendarDays,
      to: patientRoutes.history.path,
    },
    {
      title: 'پرونده پزشکی',
      icon: ClipboardPlus,
      to: medicalSubscription
        ? medicalPath('medicalRecord', medicalSubscription)
        : undefined,
    },
    {
      title: 'پشتیبانی هیلفیت',
      icon: Headset,
      to: patientRoutes.support.path,
      tinted: true,
    },
  ]
  return (
    <div className="hf-account">
      {location.state?.profileSaved === true && (
        <Alert tone="success" announce="polite">
          تغییرات ذخیره شد.
        </Alert>
      )}
      <HeroCard className="hf-account-identity">
        <div className="hf-account-person">
          <div className="hf-account-avatar">
            <Icon icon={UserRound} size={24} />
          </div>
          <div className="hf-account-person-info">
            <h2>
              {[profile.firstName, profile.lastName]
                .filter(Boolean)
                .join(' ') || 'نام ثبت نشده'}
            </h2>
            <p>
              <Icon icon={Phone} size={16} />
              {mobile ? (
                <bdi dir="ltr">{toPersianDigits(mobile)}</bdi>
              ) : (
                'شماره در دسترس نیست'
              )}
            </p>
            <p className="hf-account-goal">
              <Icon icon={Target} size={20} />
              هدف اصلی: {profile.goal ? goalNames[profile.goal] : 'ثبت نشده'}
            </p>
            <p className="hf-account-basics">
              {profile.gender === 'female'
                ? 'زن'
                : profile.gender === 'male'
                  ? 'مرد'
                  : 'جنسیت ثبت نشده'}
              {' · '}
              {profile.birthDate ? (
                <bdi dir="ltr">
                  {toPersianDigits(profile.birthDate.replaceAll('-', '/'))}
                </bdi>
              ) : (
                'تاریخ تولد ثبت نشده'
              )}
            </p>
          </div>
        </div>
        <ButtonLink to={patientRoutes.editProfile.path} state={origin}>
          <Icon icon={Pencil} />
          ویرایش اطلاعات شخصی
        </ButtonLink>
      </HeroCard>
      <section aria-label="دسترسی سریع" className="hf-account-grid">
        {quickLinks.map(({ title, icon, to, tinted }) =>
          to ? (
            <ButtonLink
              key={title}
              to={to}
              state={origin}
              variant={tinted ? 'secondary' : 'outline'}
            >
              <Icon icon={icon} size={24} />
              <span>{title}</span>
            </ButtonLink>
          ) : (
            <div className="hf-account-locked" key={title}>
              <Icon icon={icon} size={24} />
              <span>{title}</span>
              <small>در دسترس نیست</small>
            </div>
          ),
        )}
      </section>
      <section aria-label="تنظیمات حساب" className="hf-account-settings">
        <ButtonLink
          variant="outline"
          className="hf-account-row"
          to={patientRoutes.privacy.path}
          state={origin}
        >
          <Icon icon={ShieldCheck} />
          <span>حریم خصوصی و رضایت‌نامه‌ها</span>
          <Icon icon={ChevronLeft} />
        </ButtonLink>
        {(
          [
            ['mobile', 'تغییر شماره موبایل', Phone],
            ['install', 'راهنمای نصب هیلفیت', Download],
            ['about', 'درباره هیلفیت', Info],
          ] as const
        ).map(([name, label, icon]) => (
          <Button
            key={name}
            variant="outline"
            className="hf-account-row"
            onClick={() => setDialog(name)}
          >
            <Icon icon={icon} />
            <span>{label}</span>
            <Icon icon={ChevronLeft} />
          </Button>
        ))}
      </section>
      <Button
        variant="secondary"
        onClick={() => {
          setUnsent(hasUnsent())
          setDialog('logout')
        }}
      >
        <Icon icon={LogOut} />
        خروج از حساب
      </Button>
      <MobileRecovery
        open={dialog === 'mobile'}
        onOpenChange={(open) => {
          if (!open) setDialog(undefined)
        }}
      />
      <BottomSheet
        open={dialog === 'logout'}
        onOpenChange={(open) => {
          if (!open) setDialog(undefined)
        }}
        title="از حساب خارج می‌شوید؟"
        description={
          unsent
            ? 'پیام، پیوست یا پیش‌نویس ارسال‌نشده در این نشست دارید. برای بازگشت و ارسال موارد، در حساب بمانید. خروج این موارد موقت را پاک می‌کند.'
            : 'برای دسترسی دوباره به حساب باید وارد شوید.'
        }
      >
        <div className="hf-account-actions">
          <Button variant="outline" onClick={() => setDialog(undefined)}>
            ماندن در حساب
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              if (!unsent && hasUnsent()) {
                setUnsent(true)
                return
              }
              onSignOut()
            }}
          >
            {unsent ? 'حذف موارد ارسال‌نشده و خروج' : 'تأیید خروج'}
          </Button>
        </div>
      </BottomSheet>
      <Dialog
        open={dialog === 'install' || dialog === 'about'}
        onOpenChange={(open) => {
          if (!open) setDialog(undefined)
        }}
        title={dialog === 'install' ? 'راهنمای نصب هیلفیت' : 'درباره هیلفیت'}
      >
        <p>
          {dialog === 'install'
            ? 'می‌توانید از هیلفیت در مرورگر استفاده کنید. دسترسی به گزینهٔ نصب به مرورگر و دستگاه شما بستگی دارد.'
            : 'هیلفیت برای دسترسی به خدمات تغذیه، پیگیری دوره و ارتباط با تیم درمان طراحی شده است. این نسخه با داده‌های ساختگی اجرا می‌شود.'}
        </p>
      </Dialog>
    </div>
  )
}
