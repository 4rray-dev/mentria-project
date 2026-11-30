// ⚠️ GEÇİCİ OTURUM
// FE-10 (AuthContext) gelene kadar rotaları ve menüleri test edebilmek için var.
// FE-10'da bu dosya silinir, useTempSession() çağrıları useAuth() ile değiştirilir.
import { useSyncExternalStore } from 'react'
import { ROLES } from '../utils/roles.js'
import { readJSON, writeJSON } from '../utils/storage.js'

const STORAGE_KEY = 'tempRole'

// Mock verideki akademilere uygun örnek kullanıcılar.
// (FE-05 kuralı gereği mocks klasörü burada doğrudan import edilmiyor.)
const DEMO_USERS = {
  [ROLES.SUPER_ADMIN]: {
    id: 'usr-demo-sa',
    role: ROLES.SUPER_ADMIN,
    first_name: 'Selin',
    last_name: 'Aydın',
    academy_id: null,
    academy_name: null,
  },
  [ROLES.ACADEMY_ADMIN]: {
    id: 'usr-demo-aa',
    role: ROLES.ACADEMY_ADMIN,
    first_name: 'Kerem',
    last_name: 'Yıldız',
    academy_id: 'acd-01',
    academy_name: 'Kuzey Yazılım Akademisi',
  },
  [ROLES.MENTOR]: {
    id: 'usr-001',
    role: ROLES.MENTOR,
    first_name: 'Elif',
    last_name: 'Şahin',
    academy_id: 'acd-01',
    academy_name: 'Kuzey Yazılım Akademisi',
  },
  [ROLES.MENTEE]: {
    id: 'usr-demo-me',
    role: ROLES.MENTEE,
    first_name: 'Ayşe',
    last_name: 'Yılmaz',
    academy_id: 'acd-01',
    academy_name: 'Kuzey Yazılım Akademisi',
  },
}

let currentRole = readJSON(STORAGE_KEY)
const listeners = new Set()

function emitChange() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return currentRole
}

export function signInAs(role) {
  currentRole = role
  writeJSON(STORAGE_KEY, role)
  emitChange()
}

export function signOut() {
  currentRole = null
  writeJSON(STORAGE_KEY, null)
  emitChange()
}

export function useTempSession() {
  const role = useSyncExternalStore(subscribe, getSnapshot)
  const user = (role && DEMO_USERS[role]) || null
  return { user, signInAs, signOut }
}
