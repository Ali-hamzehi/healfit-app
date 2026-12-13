import type { ComponentPropsWithRef } from 'react'

type ProgressProps = Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'aria-label'
> & {
  label: string
  value: number
  max?: number
  valueText?: string
}

type ProgressBarProps = ProgressProps & {
  caption?: 'label-and-value' | 'value-below'
}

const percentFormat = new Intl.NumberFormat('fa-IR', { style: 'percent' })

function progressValues(value: number, max: number, valueText?: string) {
  const upperBound = Number.isFinite(max) && max > 0 ? max : 100
  const current = Number.isNaN(value)
    ? 0
    : Math.min(Math.max(0, value), upperBound)
  const fraction = current / upperBound
  const percent = percentFormat.format(fraction)
  return {
    max: upperBound,
    value: current,
    fraction,
    percent,
    text: valueText ?? percent,
  }
}

export function ProgressBar({
  label,
  value,
  max = 100,
  valueText,
  caption = 'label-and-value',
  className = '',
  ...props
}: ProgressBarProps) {
  const progress = progressValues(value, max, valueText)

  const track = (
    <progress
      aria-label={label}
      aria-valuetext={valueText}
      value={progress.value}
      max={progress.max}
    />
  )

  return (
    <div {...props} className={'hf-progress-bar ' + className}>
      {caption === 'value-below' ? (
        <>
          {track}
          <div className="hf-progress-copy" aria-hidden="true">
            {progress.text}
          </div>
        </>
      ) : (
        <>
          <div className="hf-progress-copy" aria-hidden="true">
            <span>{label}</span>
            <span>{progress.text}</span>
          </div>
          {track}
        </>
      )}
    </div>
  )
}

export function ProgressRing({
  label,
  value,
  max = 100,
  valueText,
  className = '',
  ...props
}: ProgressProps) {
  const progress = progressValues(value, max, valueText)

  return (
    <div
      {...props}
      className={'hf-progress-ring ' + className}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={progress.max}
      aria-valuenow={progress.value}
      aria-valuetext={valueText}
    >
      <div className="hf-ring-graphic" aria-hidden="true">
        <svg viewBox="0 0 96 96" focusable="false">
          <circle className="hf-ring-track" cx="48" cy="48" r="41" />
          {progress.fraction > 0 && (
            <circle
              className="hf-ring-value"
              cx="48"
              cy="48"
              r="41"
              pathLength="100"
              strokeDasharray={String(progress.fraction * 100) + ' 100'}
              transform="rotate(-90 48 48)"
            />
          )}
        </svg>
        <span>{progress.percent}</span>
      </div>
      <span aria-hidden="true">{label}</span>
      {valueText && (
        <span aria-hidden="true" className="hf-muted">
          {valueText}
        </span>
      )}
    </div>
  )
}
