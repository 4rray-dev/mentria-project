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

/* ---------- Demo verisinin tarihleri ---------- */

// Mock veri 30 Kasım – 6 Aralık 2026 haftası "bu hafta" olacak şekilde yazıldı: önceki 3 ayın görüşmeleri,
// notları, hedefleri ve önümüzdeki haftanın planlı görüşmeleri. Uygulama başka bir hafta açılınca bütün
// tarihler o haftaya kaydırılır; böylece demo hangi gün yapılırsa yapılsın geçmiş ve yaklaşan görüşmeler
// görünür. Kayma tam hafta (7 günün katı): haftanın günü değişmez (müsaitlikler "Pazartesi 19:00" gibi).
// Supabase'e geçişte bu bölüm kaldırılır.
// Mock verinin "bu hafta"sının Pazartesi'si (İstanbul saatiyle)
const MOCK_WEEK_START = Date.parse('2026-11-30T00:00:00+03:00')
const DAY_MS = 24 * 60 * 60 * 1000
const DATE_OFFSET_KEY = 'demo_date_offset_days'
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
]
// Bildirim metinlerindeki "3 Aralık" gibi tarihler
// (\b Türkçe harfleri tanımaz: "Aralık" sonu için harf olmayan karakter aranır)
const TEXT_DATE = new RegExp(`\\b(\\d{1,2}) (${MONTHS.join('|')})(?!\\p{L})`, 'gu')

// Kayma bir kez hesaplanır ve saklanır; sonra ilk kez yüklenen tablolar da aynı miktarda kayar.
// Tarayıcıda daha önce kaydedilmiş tablo varsa (eski veri) kayma 0 kalır, veriler birbirinden kopmaz.
function getDateOffsetDays() {
  const saved = readJSON(DATE_OFFSET_KEY)
  if (typeof saved === 'number') return saved
  const hasSavedTables = Object.keys(seedData).some((name) => readJSON(name) !== null)
  const days = hasSavedTables ? 0 : Math.floor((Date.now() - MOCK_WEEK_START) / DAY_MS / 7) * 7
  writeJSON(DATE_OFFSET_KEY, days)
  return days
}

function shiftTextDates(text, createdAt, days) {
  const year = new Date(createdAt).getUTCFullYear()
  return text.replace(TEXT_DATE, (match, day, month) => {
    const date = new Date(Date.UTC(year, MONTHS.indexOf(month), Number(day)) + days * DAY_MS)
    return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
  })
}

function shiftValue(value, days) {
  if (Array.isArray(value)) return value.map((item) => shiftValue(item, days))
  if (typeof value !== 'string') return value
  if (ISO_DATETIME.test(value)) return new Date(Date.parse(value) + days * DAY_MS).toISOString()
  if (ISO_DATE.test(value)) {
    return new Date(Date.parse(`${value}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
  }
  return value
}

function shiftRecord(record, days) {
  const shifted = Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, shiftValue(value, days)]),
  )
  if (typeof record.message === 'string') {
    shifted.message = shiftTextDates(record.message, record.created_at, days)
  }
  return shifted
}

function seedTable(name) {
  const rows = structuredClone(seedData[name])
  const days = getDateOffsetDays()
  return days === 0 ? rows : rows.map((record) => shiftRecord(record, days))
}

/* ---------- Tablolar ---------- */

const tables = {}

function getTable(name) {
  if (!tables[name]) tables[name] = readJSON(name) ?? seedTable(name)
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
