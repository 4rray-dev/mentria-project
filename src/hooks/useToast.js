import { useSyncExternalStore } from 'react'

// Bildirimler (toast) her yerden tek satırla gösterilir:
//   import { toast } from '../hooks/useToast.js'
//   toast.success('Profil kaydedildi')
// Ekrana çizen bileşen: <Toaster /> (src/main.jsx'te bir kez eklendi)

const DEFAULT_DURATION = 4000
const MAX_VISIBLE = 4

let toasts = []
let nextId = 1
const listeners = new Set()
const timers = new Map()

function emitChange() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return toasts
}

export function dismissToast(id) {
  clearTimeout(timers.get(id))
  timers.delete(id)
  toasts = toasts.filter((item) => item.id !== id)
  emitChange()
}

function show(message, { type = 'info', title, duration = DEFAULT_DURATION } = {}) {
  const id = nextId++
  toasts = [...toasts, { id, type, title, message }].slice(-MAX_VISIBLE)
  emitChange()
  if (duration > 0) {
    timers.set(
      id,
      setTimeout(() => dismissToast(id), duration),
    )
  }
  return id
}

/**
 * toast('Mesaj')                       → bilgi
 * toast.success('Kaydedildi')          → başarılı
 * toast.error('Bir hata oluştu')       → hata (6 sn ekranda kalır)
 * toast.warning('...') · toast.info('...')
 * İkinci parametre: { title, duration } · duration: 0 → kendiliğinden kapanmaz
 */
export const toast = Object.assign((message, options) => show(message, options), {
  success: (message, options) => show(message, { ...options, type: 'success' }),
  error: (message, options) => show(message, { duration: 6000, ...options, type: 'error' }),
  warning: (message, options) => show(message, { ...options, type: 'warning' }),
  info: (message, options) => show(message, { ...options, type: 'info' }),
  dismiss: dismissToast,
})

/** Bileşen içinde: const toast = useToast(); toast.success('...') */
export function useToast() {
  return toast
}

/** Toaster bileşeninin kullandığı liste */
export function useToasts() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
