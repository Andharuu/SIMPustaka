import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { IconAlert, IconAlertTriangle, IconCircleCheck, IconInfo, IconX } from './Icons.jsx'

const ToastContext = createContext(null)

const DEFAULT_TITLES = {
  success: 'Berhasil',
  error: 'Gagal Memproses',
  warning: 'Peringatan',
  info: 'Informasi',
}

const ICONS = {
  success: IconCircleCheck,
  error: IconAlert,
  warning: IconAlertTriangle,
  info: IconInfo,
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const counterRef = useRef(0)
  const timersRef = useRef(new Map())

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const push = useCallback((type, message, title, durationMs = 4500) => {
    if (!message) return
    counterRef.current += 1
    const id = `toast-${counterRef.current}`
    setToasts((current) => [
      ...current.slice(-3),
      { id, type, title: title || DEFAULT_TITLES[type], message },
    ])
    const timer = setTimeout(() => dismiss(id), durationMs)
    timersRef.current.set(id, timer)
  }, [dismiss])

  const api = useMemo(() => ({
    success: (message, title) => push('success', message, title, 4200),
    error: (message, title) => push('error', message, title, 6000),
    warning: (message, title) => push('warning', message, title, 5200),
    info: (message, title) => push('info', message, title, 4200),
  }), [push])

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className="toast-stack" role="region" aria-label="Notifikasi sistem" aria-live="polite">
          <AnimatePresence initial={false}>
            {toasts.map((toast) => {
              const IconComponent = ICONS[toast.type] || IconAlert
              return (
                <motion.div
                  key={toast.id}
                  layout
                  className={`toast toast--${toast.type}`}
                  role={toast.type === 'error' ? 'alert' : 'status'}
                  initial={{ opacity: 0, x: 28, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 28, scale: 0.96, transition: { duration: 0.18 } }}
                  transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                >
                <span className="toast__icon" aria-hidden="true">
                  <IconComponent size={16} />
                </span>
                <div className="toast__body">
                  <div className="toast__title">{toast.title}</div>
                  <div className="toast__message">{toast.message}</div>
                </div>
                <button
                  type="button"
                  className="toast__close"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Tutup notifikasi"
                >
                  <IconX size={14} />
                </button>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast harus dipakai di dalam ToastProvider')
  }
  return context
}
