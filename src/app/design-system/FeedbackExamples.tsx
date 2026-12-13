import { useState } from 'react'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  Skeleton,
  Toast,
} from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { BottomSheet, Dialog } from '@/components/ui/Overlays'
import { Checkbox, RadioGroup } from '@/components/ui/Forms'
import { Card, SectionHeader } from '@/components/ui/Surfaces'

const notes = [
  'این متن نمونه رفتار صفحه را هنگام نمایش محتوای بلند نشان می‌دهد. گزینه‌ها با صفحه‌کلید قابل انتخاب هستند و می‌توانید برای دیدن ادامهٔ متن، همین پنجره را پیمایش کنید.',
  'ارتفاع پنجره با فضای قابل مشاهدهٔ مرورگر تنظیم می‌شود. در عرض‌های کم، عنوان و توضیح به خط بعد می‌روند و دکمهٔ پایانی در ادامهٔ محتوا قرار دارد.',
  'پس از بستن پنجره، تمرکز به دکمهٔ بازکننده برمی‌گردد. تغییرات آزمایشی تنها پس از انتخاب دکمهٔ اعمال گزینه‌ها به نمایشگاه منتقل می‌شوند.',
]

export type ShowcaseOverlay = 'dialog' | 'sheet' | 'long-sheet' | null

type FeedbackExamplesProps = {
  overlay: ShowcaseOverlay
  onOverlayChange: (overlay: ShowcaseOverlay) => void
  toast?: string
  onToastChange: (message?: string) => void
}

export function FeedbackExamples({
  overlay,
  onOverlayChange,
  toast,
  onToastChange,
}: FeedbackExamplesProps) {
  const [retried, setRetried] = useState(false)
  const [preferences, setPreferences] = useState({ order: 'new', notes: false })
  const [draft, setDraft] = useState<typeof preferences>()
  const activePreferences = draft ?? preferences
  const sheetOpen = overlay === 'sheet' || overlay === 'long-sheet'
  const longSheet = overlay === 'long-sheet'

  function closeOverlay() {
    setDraft(undefined)
    onOverlayChange(null)
  }

  return (
    <section id="feedback" className="ds-section">
      <SectionHeader title="بازخورد و پنجره‌های موقت" />
      <Alert tone="warning" title="نمونهٔ وضعیت اتصال">
        برای بارگذاری دوباره، اتصال را بررسی کنید.
      </Alert>
      <div className="ds-grid">
        <Card className="ds-stack">
          <LoadingIndicator />
          <Skeleton className="w-3/4" />
          <Skeleton className="w-1/2" />
        </Card>
        <Card>
          <EmptyState
            title="هنوز یادداشتی وجود ندارد"
            description="یادداشت‌های افزوده‌شده در این بخش نمایش داده می‌شوند."
          />
        </Card>
        <Card>
          {retried ? (
            <Alert tone="success" announce="polite" title="نمونه بارگذاری شد">
              امکان ادامهٔ بررسی در دسترس است.
            </Alert>
          ) : (
            <ErrorState
              action={
                <Button variant="outline" onClick={() => setRetried(true)}>
                  تلاش دوباره
                </Button>
              }
            />
          )}
        </Card>
        <Card className="ds-stack">
          <h3 className="text-name">تأیید، گزینه‌ها و پیام کوتاه</h3>
          <div className="ds-actions">
            <Button variant="outline" onClick={() => onOverlayChange('dialog')}>
              باز کردن گفت‌وگو
            </Button>
            <Button
              variant="secondary"
              onClick={() => onOverlayChange('sheet')}
            >
              باز کردن پنل پایین
            </Button>
            <Button
              variant="ghost"
              onClick={() => onOverlayChange('long-sheet')}
            >
              پنل با متن بلند
            </Button>
            <Button
              variant="ghost"
              onClick={() => onToastChange('نمونه ذخیره شد.')}
            >
              نمایش پیام کوتاه
            </Button>
          </div>
        </Card>
      </div>
      <Dialog
        open={overlay === 'dialog'}
        onOpenChange={closeOverlay}
        title="پاک کردن نمونه"
        description="این متن فقط در همین نمایشگاه استفاده می‌شود."
      >
        <div className="ds-actions">
          <Button variant="secondary" onClick={closeOverlay}>
            بازگشت
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              closeOverlay()
              onToastChange('نمونه پاک شد.')
            }}
          >
            پاک کردن
          </Button>
        </div>
      </Dialog>
      <BottomSheet
        open={sheetOpen}
        onOpenChange={closeOverlay}
        title="گزینه‌های نمایش"
        description="ترتیب نمایش موارد نمونه را انتخاب کنید."
      >
        <RadioGroup
          legend="ترتیب"
          value={activePreferences.order}
          onValueChange={(order) => setDraft({ ...activePreferences, order })}
          options={[
            { value: 'new', label: 'جدیدترین' },
            { value: 'old', label: 'قدیمی‌ترین' },
          ]}
        />
        <Checkbox
          label="نمایش توضیحات تکمیلی"
          checked={activePreferences.notes}
          onChange={(event) =>
            setDraft({
              ...activePreferences,
              notes: event.currentTarget.checked,
            })
          }
        />
        {(longSheet || activePreferences.notes) && (
          <div className="ds-notes">
            {(longSheet ? [...notes, ...notes] : notes).map((note, index) => (
              <p key={index}>{note}</p>
            ))}
          </div>
        )}
        <Button
          onClick={() => {
            setPreferences(activePreferences)
            closeOverlay()
            onToastChange('گزینه‌های نمایش اعمال شد.')
          }}
        >
          اعمال گزینه‌ها
        </Button>
      </BottomSheet>
      <Toast tone="success" message={toast} onDismiss={() => onToastChange()} />
    </section>
  )
}
