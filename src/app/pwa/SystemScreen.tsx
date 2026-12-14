import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { AppIcon, BrandLogo } from '@/components/ui/Brand'
import { Card, HeroCard } from '@/components/ui/Surfaces'

export function SystemScreen({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description: string
  actions?: ReactNode
  children?: ReactNode
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [title])
  return (
    <main className="hf-system" aria-labelledby="hf-system-title">
      <BrandLogo className="hf-system-logo" />
      <HeroCard tone="charcoal" curve="subscription" className="hf-system-hero">
        <AppIcon alt="" />
        <h1 ref={heading} id="hf-system-title" tabIndex={-1}>
          {title}
        </h1>
        <p>{description}</p>
      </HeroCard>
      {(children || actions) && (
        <Card className="hf-system-details">
          {children}
          {actions && <div className="hf-system-actions">{actions}</div>}
        </Card>
      )}
    </main>
  )
}
