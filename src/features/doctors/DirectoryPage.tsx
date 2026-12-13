import { useCallback, useState } from 'react'
import {
  ChevronLeft,
  Headset,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { patientRoutes, usePatientLinkState } from '@/app/routes'
import { Button, ButtonLink, IconButton } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { EmptyState } from '@/components/feedback/Feedback'
import { BottomSheet } from '@/components/ui/Overlays'
import { BrandCurve, Card } from '@/components/ui/Surfaces'
import type {
  CatalogService,
  DirectoryFilters,
  DirectoryOptions,
} from '@/services/catalog'
import { DoctorIdentity, ProfileLink, StageState } from './CatalogUI'
import { numberText } from './catalog-content'
import { useStageQuery } from './use-stage-query'

const clearFilters = { specialty: '', expertise: '' }
const noOptions: DirectoryOptions = {
  specialties: [],
  expertise: [],
  quickSpecialties: [],
}

function FilterSheet({
  filters,
  options,
  open,
  onClose,
  onApply,
}: {
  filters: DirectoryFilters
  options: DirectoryOptions
  open: boolean
  onClose: () => void
  onApply: (value: DirectoryFilters) => void
}) {
  const [draft, setDraft] = useState(filters)
  return (
    <BottomSheet title="فیلتر پزشکان" open={open} onOpenChange={onClose}>
      <form
        className="hf-filter-sheet"
        onSubmit={(event) => {
          event.preventDefault()
          onApply(draft)
        }}
      >
        <label>
          تخصص
          <select
            value={draft.specialty}
            onChange={(event) =>
              setDraft({ ...draft, specialty: event.currentTarget.value })
            }
          >
            <option value="">همه تخصص‌ها</option>
            {options.specialties.map(({ id, label }) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          حوزه تخصصی
          <select
            value={draft.expertise}
            onChange={(event) =>
              setDraft({ ...draft, expertise: event.currentTarget.value })
            }
          >
            <option value="">همه حوزه‌ها</option>
            {options.expertise.map(({ id, label }) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="hf-catalog-actions">
          <Button type="submit">اعمال فیلترها</Button>
          <Button variant="outline" onClick={() => setDraft(clearFilters)}>
            پاک کردن همه
          </Button>
        </div>
      </form>
    </BottomSheet>
  )
}

export function DirectoryPage({ catalog }: { catalog: CatalogService }) {
  const state = usePatientLinkState()
  const [params, setParams] = useSearchParams()
  const [options, setOptions] = useState<DirectoryOptions>(noOptions)
  const [sheet, setSheet] = useState(false)
  const [composing, setComposing] = useState(false)
  const [composition, setComposition] = useState('')
  const query = params.get('q') ?? ''
  const specialty = params.get('specialty') ?? ''
  const expertise = params.get('expertise') ?? ''
  const filters = { specialty, expertise }
  const load = useCallback(
    (signal: AbortSignal) =>
      catalog.search({ query, specialty, expertise }, signal),
    [catalog, query, specialty, expertise],
  )
  const { result, retry } = useStageQuery(load, query ? 170 : 0)
  const data = result?.kind === 'ready' ? result.data : undefined
  if (data && data.options !== options) setOptions(data.options)

  function update(values: Partial<DirectoryFilters & { q: string }>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { replace: true })
  }

  return (
    <div className="hf-stage hf-directory">
      <div className="hf-directory-search">
        <form
          role="search"
          className="hf-directory-input"
          onSubmit={(event) => event.preventDefault()}
        >
          <Icon icon={Search} size={20} />
          <input
            aria-label="جست‌وجوی پزشک"
            placeholder="جست‌وجوی پزشک"
            enterKeyHint="search"
            value={composing ? composition : query}
            onCompositionStart={() => {
              setComposition(query)
              setComposing(true)
            }}
            onCompositionEnd={(event) => {
              setComposing(false)
              update({ q: event.currentTarget.value })
            }}
            onChange={(event) => {
              if (composing) setComposition(event.currentTarget.value)
              else update({ q: event.currentTarget.value })
            }}
          />
          {query && (
            <IconButton
              label="پاک کردن جست‌وجو"
              icon={X}
              size={16}
              onClick={() => update({ q: '' })}
            />
          )}
        </form>
        <Button
          variant="secondary"
          onClick={() => setSheet(true)}
          aria-haspopup="dialog"
        >
          <Icon icon={SlidersHorizontal} size={20} /> فیلترها
          {(specialty || expertise) && (
            <span className="hf-filter-count">
              {numberText(
                Number(Boolean(specialty)) + Number(Boolean(expertise)),
              )}
            </span>
          )}
        </Button>
      </div>

      <div
        className="hf-directory-chips"
        role="group"
        aria-label="فیلتر سریع تخصص"
      >
        {[{ id: '', label: 'همه تخصص‌ها' }, ...options.quickSpecialties].map(
          ({ id, label }) => (
            <Button
              key={id}
              variant={specialty === id ? 'primary' : 'outline'}
              aria-pressed={specialty === id}
              onClick={() => update({ specialty: id })}
            >
              {label}
            </Button>
          ),
        )}
      </div>

      {(expertise ||
        (specialty &&
          !options.quickSpecialties.some(({ id }) => id === specialty))) && (
        <div className="hf-catalog-actions">
          {expertise && (
            <Button
              variant="outline"
              onClick={() => update({ expertise: '' })}
              aria-label="حذف فیلتر حوزه تخصصی"
            >
              {options.expertise.find(({ id }) => id === expertise)?.label ??
                'حوزه تخصصی'}{' '}
              <Icon icon={X} size={16} />
            </Button>
          )}
          <Button variant="ghost" onClick={() => update(clearFilters)}>
            پاک کردن فیلترها
          </Button>
        </div>
      )}

      <ButtonLink
        to={patientRoutes.doctorReferral.path}
        state={state}
        className="hf-referral-banner"
      >
        <BrandCurve />
        <Icon icon={Headset} size={24} />
        <span>برای انتخاب پزشک کمک می‌خواهم</span>
        <Icon icon={ChevronLeft} size={20} />
      </ButtonLink>

      {!data ? (
        <StageState kind={result?.kind} retry={retry} />
      ) : (
        <>
          <p className="sr-only" role="status">
            {numberText(data.doctors.length)} پزشک
          </p>
          {data.doctors.length ? (
            <ul className="hf-doctor-list">
              {data.doctors.map((doctor) => (
                <li key={doctor.id}>
                  <Card className="hf-directory-card" compact>
                    <DoctorIdentity doctor={doctor} />
                    <ProfileLink doctor={doctor} />
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              headingLevel={2}
              description={null}
              title={
                data.directoryEmpty
                  ? 'هنوز پزشکی در فهرست منتشر نشده است'
                  : query && !specialty && !expertise
                    ? 'پزشکی با این جست‌وجو پیدا نشد'
                    : 'پزشکی با این فیلترها پیدا نشد'
              }
              action={
                data.directoryEmpty ? undefined : (
                  <Button
                    variant="outline"
                    onClick={() => update({ ...clearFilters, q: '' })}
                  >
                    نمایش همه پزشکان
                  </Button>
                )
              }
            />
          )}
        </>
      )}
      {sheet && (
        <FilterSheet
          open
          filters={filters}
          options={options}
          onClose={() => setSheet(false)}
          onApply={(next) => {
            update(next)
            setSheet(false)
          }}
        />
      )}
    </div>
  )
}
