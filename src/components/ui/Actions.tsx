import type { ComponentPropsWithRef, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'
import type { IconProps } from './Icon'

type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'

type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: ButtonVariant
  loading?: boolean
}

export function Button({
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={'hf-button ' + className}
      data-variant={variant}
    >
      {loading && (
        <span className="hf-spin" aria-hidden="true">
          <Icon icon={LoaderCircle} />
        </span>
      )}
      {children}
    </button>
  )
}

export function ButtonLink({
  variant = 'primary',
  className = '',
  ...props
}: ComponentPropsWithRef<typeof Link> & { variant?: ButtonVariant }) {
  return (
    <Link
      {...props}
      className={'hf-button ' + className}
      data-variant={variant}
    />
  )
}

type IconButtonProps = Omit<ButtonProps, 'children' | 'aria-label'> &
  IconProps & { label: string }

export function IconButton({
  label,
  icon,
  size,
  directional,
  variant = 'ghost',
  loading,
  className = '',
  ...props
}: IconButtonProps) {
  return (
    <Button
      {...props}
      aria-label={label}
      className={'hf-icon-button ' + className}
      variant={variant}
      loading={loading}
    >
      {!loading && <Icon icon={icon} size={size} directional={directional} />}
    </Button>
  )
}

type TextLinkProps =
  | (ComponentPropsWithRef<'a'> & {
      href: string
      to?: never
      children: ReactNode
    })
  | (ComponentPropsWithRef<typeof Link> & { href?: never; children: ReactNode })

export function TextLink(props: TextLinkProps) {
  const className = 'hf-text-link ' + (props.className ?? '')
  if (props.to !== undefined) {
    return <Link {...props} className={className} />
  }

  return <a {...props} className={className} />
}
