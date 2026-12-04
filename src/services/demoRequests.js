// Tanıtım sayfasındaki demo talepleri (FE-23).
// Akademiye bağlı değildir: talebi henüz MENTRIA kullanmayan bir kurum gönderir.
// ⚠️ Mock: Supabase gelince demo_requests tablosuna (yalnızca ekleme izni olan) yazılacak.
import { readJSON, writeJSON } from '../utils/storage.js'
import { simulateLatency } from './db.js'

const TABLE = 'demo_requests'

export async function createDemoRequest(data) {
  await simulateLatency()
  const record = { ...data, id: crypto.randomUUID(), created_at: new Date().toISOString() }
  writeJSON(TABLE, [...(readJSON(TABLE) ?? []), record])
  return structuredClone(record)
}
