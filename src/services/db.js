// Veritabanı erişimi (Supabase). Servis dosyaları tabloya yalnızca buradaki fonksiyonlarla erişir.
// Akademi filtresi burada uygulanır; asıl güvenliği veritabanındaki RLS kuralları sağlar
// (supabase/schema.sql): kullanıcı başka akademinin verisini sorgulasa bile boş sonuç alır.

import { supabase } from './supabase.js'

// Supabase hatasını, arayüzün beklediği Error nesnesine çevirir
function toError(error) {
  if (error instanceof Error) return error
  return Object.assign(new Error(error?.message ?? 'Beklenmeyen bir hata oluştu.'), {
    code: error?.code,
    details: error?.details,
  })
}

export function unwrapResult({ data, error }) {
  if (error) throw toError(error)
  return data
}

// Zaman damgaları uygulamanın her yerinde aynı biçimde olsun: 2026-11-20T16:00:00.000Z
// (PostgreSQL "2026-11-20 16:00:00+00" döner; metin olarak karşılaştırılan alanlar bozulmasın)
const TIMESTAMP_FIELD = /_at$/

// row_no: eklenme sırası, yalnızca sıralamada kullanılır; arayüze gönderilmez
const HIDDEN_FIELDS = new Set(['row_no'])

export function normalizeRow(row) {
  if (!row) return row
  const result = {}
  for (const [field, value] of Object.entries(row)) {
    if (HIDDEN_FIELDS.has(field)) continue
    result[field] =
      TIMESTAMP_FIELD.test(field) && typeof value === 'string'
        ? new Date(value).toISOString()
        : value
  }
  return result
}

const normalizeRows = (rows) => (rows ?? []).map(normalizeRow)

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function requireAcademy(academyId) {
  if (!academyId) throw new Error('academyId zorunludur')
}

// filters: { status: 'pending', mentor_id: '…' } gibi alan = değer eşleşmeleri
function applyFilters(query, filters) {
  for (const [field, value] of Object.entries(filters)) {
    query = value === null ? query.is(field, null) : query.eq(field, value)
  }
  return query
}

// Oluşturma ve güncellemede gönderilmeyen alanlar (veritabanı atar ya da değiştirilemez)
const READ_ONLY_FIELDS = new Set(['id', 'academy_id', 'created_at', 'row_no'])

const writableFields = (data) =>
  Object.fromEntries(Object.entries(data).filter(([field]) => !READ_ONLY_FIELDS.has(field)))

/**
 * Bir tablo için akademiye göre filtrelenmiş CRUD fonksiyonları üretir.
 * Tüm fonksiyonlar async'tir; hata olursa Error fırlatır.
 */
export function createCrudService(name) {
  const table = () => supabase.from(name)

  return {
    async list(academyId, filters = {}) {
      requireAcademy(academyId)
      const query = applyFilters(table().select('*').eq('academy_id', academyId), filters)
      return normalizeRows(unwrapResult(await query.order('row_no')))
    },

    async getById(academyId, id) {
      requireAcademy(academyId)
      // Adres çubuğuna elle yazılmış geçersiz id: veritabanı hata vermesin, "bulunamadı" sayılsın
      if (!UUID.test(id ?? '')) return null
      const result = await table()
        .select('*')
        .eq('academy_id', academyId)
        .eq('id', id)
        .maybeSingle()
      return normalizeRow(unwrapResult(result))
    },

    async create(academyId, data) {
      requireAcademy(academyId)
      const result = await table()
        .insert({ ...writableFields(data), academy_id: academyId })
        .select()
        .single()
      return normalizeRow(unwrapResult(result))
    },

    async update(academyId, id, changes) {
      requireAcademy(academyId)
      const result = await table()
        .update(writableFields(changes))
        .eq('academy_id', academyId)
        .eq('id', id)
        .select()
        .maybeSingle()
      const record = unwrapResult(result)
      if (!record) throw new Error(`${name} tablosunda kayıt bulunamadı: ${id}`)
      return normalizeRow(record)
    },

    async remove(academyId, id) {
      requireAcademy(academyId)
      const result = await table().delete().eq('academy_id', academyId).eq('id', id).select('id')
      if (unwrapResult(result).length === 0) {
        throw new Error(`${name} tablosunda kayıt bulunamadı: ${id}`)
      }
    },
  }
}

/**
 * Kaydı ekler ama geri okumaz. Ekleyenin okuma izni olmayan kayıtlar için (ör. başka kullanıcıya
 * gönderilen bildirim: RLS gereği bildirimi yalnızca alıcısı okur). Gönderilen alanları döndürür.
 */
export async function insertWithoutResult(name, academyId, data) {
  requireAcademy(academyId)
  const record = { ...writableFields(data), academy_id: academyId }
  unwrapResult(await supabase.from(name).insert(record))
  return record
}

/**
 * Akademi filtresi OLMADAN arama yapar (süper admin paneli ve raporlar).
 * RLS gereği yalnızca erişim izni olan kayıtlar döner: süper admin hepsini, diğerleri kendi akademisini görür.
 */
export async function findAcrossAcademies(name, filters = {}) {
  const query = applyFilters(supabase.from(name).select('*'), filters)
  return normalizeRows(unwrapResult(await query.order('row_no')))
}

/** Yeni akademi (yalnızca süper admin). academy_id veritabanında akademinin kendi id'si olarak atanır. */
export async function createAcademyRecord(data) {
  const result = await supabase.from('academies').insert(writableFields(data)).select().single()
  return normalizeRow(unwrapResult(result))
}

/** Veritabanı fonksiyonu (RPC) çağırır */
export async function callRpc(fn, args = {}) {
  return unwrapResult(await supabase.rpc(fn, args))
}
