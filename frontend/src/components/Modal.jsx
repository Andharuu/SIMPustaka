import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { IconX } from './Icons.jsx'

const FOCUSABLE = ':is(a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]):not([tabindex="-1"])'
const INITIAL_FIELD = 'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [role="combobox"]:not([disabled])'

/**
 * Dialog modal terpusat: ditutup dengan Escape atau klik latar, fokus terkurung
 * di dalam dialog, dan fokus dikembalikan ke pemicu saat ditutup.
 */
export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
  closeDisabled = false,
}) {
  const dialogRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const closeDisabledRef = useRef(closeDisabled)
  const titleId = useId()

  useEffect(() => {
    onCloseRef.current = onClose
    closeDisabledRef.current = closeDisabled
  }, [onClose, closeDisabled])

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement
    document.body.style.overflow = 'hidden'

    // Fokus awal: kolom isian pertama, atau kontrol pertama bila tidak ada.
    const focusTimer = setTimeout(() => {
      const dialog = dialogRef.current
      if (dialog && !dialog.contains(document.activeElement)) {
        const first = dialog.querySelector(INITIAL_FIELD) || dialog.querySelector(FOCUSABLE)
        first?.focus()
      }
    }, 30)

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !closeDisabledRef.current) {
        onCloseRef.current?.()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [open])

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="modal-backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !closeDisabled) {
              onClose()
            }
          }}
        >
          <motion.div
            ref={dialogRef}
            className={`modal modal--${size}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 460, damping: 38 }}
          >
            <div className="modal__header">
              <div>
                <h2 className="modal__title" id={titleId}>{title}</h2>
                {subtitle ? <p className="modal__subtitle">{subtitle}</p> : null}
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--icon btn--sm"
                onClick={onClose}
                disabled={closeDisabled}
                aria-label="Tutup dialog"
                title="Tutup"
              >
                <IconX />
              </button>
            </div>
            <div className="modal__body">{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
