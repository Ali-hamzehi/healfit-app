import type { ComponentPropsWithRef } from 'react'

type BrandImageProps = Omit<
  ComponentPropsWithRef<'img'>,
  'src' | 'srcSet' | 'children'
>

export function BrandLogo({
  alt = 'هیلفیت',
  className = '',
  ...props
}: BrandImageProps) {
  return (
    <img
      {...props}
      src={import.meta.env.BASE_URL + 'assets/brand/healfit-logo.webp'}
      alt={alt}
      className={'hf-logo ' + className}
    />
  )
}

export function AppIcon({
  alt = 'هیلفیت',
  className = '',
  ...props
}: BrandImageProps) {
  return (
    <img
      {...props}
      src={import.meta.env.BASE_URL + 'assets/brand/apple-icon.webp'}
      alt={alt}
      className={'hf-app-icon ' + className}
    />
  )
}
