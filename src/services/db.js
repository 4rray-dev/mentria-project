// Mock veritabanı. src/mocks verisini yalnızca bu dosya okur.
// Tablolar ilk kullanımda mock JSON'dan yüklenir, her değişiklik localStorage'a yazılır.
// Supabase'e geçişte bu dosyanın yerini Supabase istemcisi alır; servis fonksiyonlarının imzaları değişmez.

import academies from '../mocks/academies.json'
import availabilitySlots from '../mocks/availability_slots.json'
import goals from '../mocks/goals.json'
import invitations from '../mocks/invitations.json'
import menteeDetails from '../mocks/mentee_details.json'
import mentorDetails from '../mocks/mentor_details.json'
import mentorshipRequests from '../mocks/mentorship_requests.json'
import milestones from '../mocks/milestones.json'
import notifications from '../mocks/notifications.json'
import profiles from '../mocks/profiles.json'
import sessionNotes from '../mocks/session_notes.json'
import sessions from '../mocks/sessions.json'
import { readJSON, writeJSON } from '../utils/storage.js'

const seedData = {
  academies,
  availability_slots: availabilitySlots,
  goals,
  invitations,
  mentee_details: menteeDetails,
  mentor_details: mentorDetails,
  mentorship_requests: mentorshipRequests,
  milestones,
  notifications,
  profiles,
  session_notes: sessionNotes,
  sessions,
}

const tables = {}

function getTable(name) {
  if (!tables[name]) tables[name] = readJSON(name) ?? structuredClone(seedData[name])
  return tables[name]
}

function saveTable(name) {
  writeJSON(name, tables[name])
}

// Gerçek bir sunucu isteğini taklit eder: 300–500 ms
export function simulateLatency() {
  const ms = 300 + Math.random() * 200
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function requireAcademy(academyId) {
  if (!academyId) throw new Error('academyId zorunludur')
}

// filters: { status: 'pending', mentor_id: 'usr-001' } gibi alan = değer eşleşmeleri
function matchesFilters(record, filters) {
  return Object.entries(filters).every(([field, value]) => record[field] === value)
}

/**
 * Bir tablo için akademiye göre filtrelenmiş CRUD fonksiyonları üretir.
 * Tüm fonksiyonlar async'tir ve kayıtların kopyasını döndürür.
 */
export function createCrudService(name) {
  const findInAcademy = (academyId, id) =>
    getTable(name).find((record) => record.id === id && record.academy_id === academyId)

  return {
    async list(academyId, filters = {}) {
      requireAcademy(academyId)
      await simulateLatency()
      const rows = getTable(name).filter(
        (record) => record.academy_id === academyId && matchesFilters(record, filters),
      )
      return structuredClone(rows)
    },

    async getById(academyId, id) {
      requireAcademy(academyId)
      await simulateLatency()
      const record = findInAcademy(academyId, id)
      return record ? structuredClone(record) : null
    },

    async create(academyId, data) {
      requireAcademy(academyId)
      await simulateLatency()
      const record = {
        ...data,
        id: crypto.randomUUID(),
        academy_id: academyId,
        created_at: new Date().toISOString(),
      }
      getTable(name).push(record)
      saveTable(name)
      return structuredClone(record)
    },

    async update(academyId, id, changes) {
      requireAcademy(academyId)
      await simulateLatency()
      const record = findInAcademy(academyId, id)
      if (!record) throw new Error(`${name} tablosunda kayıt bulunamadı: ${id}`)
      // id, academy_id ve created_at değiştirilemez
      Object.assign(record, changes, {
        id: record.id,
        academy_id: record.academy_id,
        created_at: record.created_at,
      })
      saveTable(name)
      return structuredClone(record)
    },

    async remove(academyId, id) {
      requireAcademy(academyId)
      await simulateLatency()
      const table = getTable(name)
      const index = table.findIndex((record) => record.id === id && record.academy_id === academyId)
      if (index === -1) throw new Error(`${name} tablosunda kayıt bulunamadı: ${id}`)
      table.splice(index, 1)
      saveTable(name)
    },
  }
}

/**
 * Akademi filtresi OLMADAN arama yapar.
 * Yalnızca akademinin henüz bilinmediği durumlar için: giriş, davet koduyla kayıt (auth.js)
 * ve ileride süper admin paneli (FE-32). Sayfa bileşenleri bunu kullanmaz, createCrudService kullanır.
 * Supabase'de karşılığı yetkili bir RPC / Edge Function olur.
 */
export async function findAcrossAcademies(name, filters = {}) {
  await simulateLatency()
  const rows = getTable(name).filter((record) => matchesFilters(record, filters))
  return structuredClone(rows)
}

/**
 * Yeni akademi kaydı (yalnızca süper admin · FE-32).
 * Veri modelinde akademinin academy_id değeri kendi id'sidir; genel create() id'yi ayrı ürettiği için
 * akademi bu fonksiyonla oluşturulur. Supabase'de karşılığı yetkili bir insert / RPC olur.
 */
export async function createAcademyRecord(data) {
  await simulateLatency()
  const id = crypto.randomUUID()
  const record = { ...data, id, academy_id: id, created_at: new Date().toISOString() }
  getTable('academies').push(record)
  saveTable('academies')
  return structuredClone(record)
}
