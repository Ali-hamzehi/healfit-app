import type { ComponentPropsWithRef, ReactNode } from 'react'

type CardProps = ComponentPropsWithRef<'div'> & {
  tone?: 'light' | 'charcoal'
  compact?: boolean
}

export function Card({
  tone = 'light',
  compact = false,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      data-surface={tone}
      data-compact={compact || undefined}
      className={'hf-card ' + className}
    />
  )
}

type BrandCurveVariant = 'corner' | 'welcome' | 'subscription'

type BrandCurveProps = ComponentPropsWithRef<'svg'> & {
  side?: 'start' | 'end'
  variant?: BrandCurveVariant
}

export function BrandCurve({
  side = 'end',
  variant = 'corner',
  className = '',
  ...props
}: BrandCurveProps) {
  return (
    <svg
      {...props}
      viewBox="0 0 240 120"
      preserveAspectRatio={variant === 'corner' ? undefined : 'none'}
      className={'hf-brand-curve ' + className}
      data-side={side}
      aria-hidden="true"
      focusable="false"
    >
      {variant === 'subscription' ? (
        <>
          <path
            d="M0 72C43 42 82 59 123 48C165 36 189 8 240 0C194 21 171 56 122 67C79 77 35 81 0 108Z"
            fill="var(--color-burgundy)"
          />
          <path
            d="M0 96C44 81 66 66 103 43C146 17 194 2 240 0C189 12 158 29 128 55C87 89 56 108 0 120Z"
            fill="var(--color-crimson)"
          />
          <path
            d="M0 113C46 103 68 91 96 73C116 60 136 45 150 38C125 58 112 77 87 97C73 108 56 115 38 120H0Z"
            fill="var(--color-burgundy)"
            opacity=".52"
          />
        </>
      ) : variant === 'welcome' ? (
        <>
          <path
            d="M0 0H240V27C183 37 179 94 118 92C67 90 44 97 0 120Z"
            fill="var(--color-burgundy)"
          />
          <path
            d="M99 0H240V27C182 36 168 86 119 92Z"
            fill="var(--color-crimson)"
          />
          <path
            d="M0 0H228C180 8 161 89 117 86C59 81 39 80 0 103Z"
            fill="var(--color-charcoal)"
          />
        </>
      ) : (
        <>
          <path
            d="M0 120C58 119 83 105 111 78C146 45 172 34 240 36V120Z"
            fill="var(--color-burgundy)"
          />
          <path
            d="M34 120C110 111 145 87 176 50C198 24 217 11 240 6V40C203 46 190 57 164 83C144 103 124 113 96 120Z"
            fill="var(--color-crimson)"
          />
        </>
      )}
    </svg>
  )
}

type HeroCardProps = Omit<CardProps, 'compact'> & {
  curve?: boolean | BrandCurveVariant
}

export function HeroCard({
  tone = 'charcoal',
  curve = tone === 'charcoal',
  children,
  className = '',
  ...props
}: HeroCardProps) {
  return (
    <Card {...props} className={'hf-hero ' + className} tone={tone}>
      {curve && (
        <BrandCurve variant={typeof curve === 'string' ? curve : undefined} />
      )}
      <div className="hf-hero-content">{children}</div>
    </Card>
  )
}

type SectionHeaderProps = Omit<ComponentPropsWithRef<'header'>, 'title'> & {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  level?: 2 | 3 | 4
  headingId?: string
}

export function SectionHeader({
  title,
  description,
  action,
  level = 2,
  headingId,
  className = '',
  ...props
}: SectionHeaderProps) {
  const Heading = level === 2 ? 'h2' : level === 3 ? 'h3' : 'h4'
  return (
    <header {...props} className={'hf-section-header ' + className}>
      <div>
        <Heading id={headingId} className="hf-section-title">
          {title}
        </Heading>
        {description && <p className="hf-muted">{description}</p>}
      </div>
      {action}
    </header>
  )
}

export function Divider({
  className = '',
  ...props
}: ComponentPropsWithRef<'hr'>) {
  return <hr {...props} className={'hf-divider ' + className} />
}
