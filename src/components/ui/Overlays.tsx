import { useEffect, useId, useRef } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { X } from 'lucide-react'
import { IconButton } from './Actions'
import { createPortal } from 'react-dom'

type OverlayProps = Omit<
  ComponentPropsWithoutRef<'dialog'>,
  'title' | 'onClose' | 'onCancel' | 'aria-labelledby' | 'aria-describedby'
> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  dismissible?: boolean
}

function ModalOverlay({
  open,
  onOpenChange,
  title,
  description,
  dismissible = true,
  children,
  className = '',
  placement,
  ...props
}: OverlayProps & { placement: 'dialog' | 'sheet' }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return

    const previousFocus = document.activeElement
    dialog.showModal()
    dialog.scrollTop = 0
    headingRef.current?.focus({ preventScroll: true })

    return () => {
      if (dialog.open) dialog.close()
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true })
      }
    }
  }, [open])

  return createPortal(
    <dialog
      {...props}
      ref={dialogRef}
      className={'hf-overlay ' + className}
      data-placement={placement}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault()
        if (dismissible) onOpenChange(false)
      }}
      onClose={(event) => {
        if (open && !event.currentTarget.open) onOpenChange(false)
      }}
    >
      <div className="hf-overlay-content">
        {placement === 'sheet' && (
          <div className="hf-sheet-handle" aria-hidden="true" />
        )}
        <header className="hf-overlay-header">
          <h2 id={titleId} ref={headingRef} tabIndex={-1}>
            {title}
          </h2>
          {dismissible && (
            <IconButton
              icon={X}
              label="بستن"
              onClick={() => onOpenChange(false)}
            />
          )}
        </header>
        {description && (
          <div id={descriptionId} className="hf-muted">
            {description}
          </div>
        )}
        {children}
      </div>
    </dialog>,
    document.body,
  )
}

export function Dialog(props: OverlayProps) {
  return <ModalOverlay {...props} placement="dialog" />
}

export function BottomSheet(props: OverlayProps) {
  return <ModalOverlay {...props} placement="sheet" />
}
