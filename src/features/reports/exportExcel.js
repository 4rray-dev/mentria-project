// Rapor → Excel (.xlsx). Sayfalar: Özet (filtreler + KPI'lar), Mentor performansı, Risk altındakiler.
// Değerler ekrandaki hesaplamaların aynısıdır (reportCalculations.js); burada yalnızca tabloya dökülür.
// SheetJS (xlsx) büyük bir paket: yalnızca butona basılınca yüklenir.

const collator = new Intl.Collator('tr')
const dateLabel = new Intl.DateTimeFormat('tr', { day: 'numeric', month: 'short', year: 'numeric' })

const EMPTY = '—'
const orEmpty = (value) => (value === null || value === undefined ? EMPTY : value)

function summaryRows({ filterInfo, kpis }) {
  return [
    ['MENTRIA · Mentorluk raporu'],
    [],
    ...filterInfo.map(({ label, value }) => [label, value]),
    [],
    ['Gösterge', 'Değer', 'Açıklama'],
    ['Toplam görüşme', kpis.total, `${kpis.scheduled} tanesi planlı`],
    ['Tamamlanan', kpis.completed, ''],
    ['İptal', kpis.cancelled, ''],
    ['Katılmadı (no-show)', orEmpty(kpis.noShow), ''],
    ['Katılım oranı (%)', orEmpty(kpis.attendanceRate), 'Gerçekleşen / zamanı gelmiş görüşme'],
    ['Hedef tamamlama (%)', orEmpty(kpis.goalCompletion), `${kpis.goalCount} hedefin ortalaması`],
    ['Ort. değerlendirme (1–5)', orEmpty(kpis.ratingAverage), `${kpis.ratingCount} görüşme puanı`],
  ]
}

// Ekrandaki gibi isme göre A→Z
function mentorRows(mentorPerformance) {
  const rows = [...mentorPerformance].sort((a, b) => collator.compare(a.name, b.name))
  return [
    [
      'Mentor',
      'Uzmanlık',
      'Mentee',
      'Kontenjan',
      'Görüşme',
      'Tamamlanan',
      'Ort. puan',
      'Puan sayısı',
    ],
    ...rows.map((row) => [
      row.name,
      row.expertise.join(', '),
      row.menteeCount,
      row.capacity,
      row.sessions,
      row.completed,
      orEmpty(row.ratingAverage),
      row.ratingCount,
    ]),
  ]
}

// Ekrandaki gibi en uzun süredir görüşmeyen en üstte (hesap fonksiyonu zaten bu sırayla döner)
function atRiskRows(atRisk) {
  return [
    ['Mentee', 'Mentor', 'Görüşmesiz gün', 'Son görüşme', 'Gecikmiş adım'],
    ...atRisk.map((row) => [
      row.name,
      row.mentors.join(', '),
      row.days === null ? 'Hiç görüşmedi' : row.days,
      row.lastSessionAt ? dateLabel.format(new Date(row.lastSessionAt)) : EMPTY,
      row.overdueSteps,
    ]),
  ]
}

/**
 * Excel sayfalarını dizi olarak hazırlar (her satır bir dizi). Testte de kullanılabilir.
 * report: { filterInfo, kpis, mentorPerformance, atRisk }
 */
export function buildReportSheets(report) {
  return [
    { name: 'Özet', rows: summaryRows(report), widths: [26, 34, 36] },
    {
      name: 'Mentor performansı',
      rows: mentorRows(report.mentorPerformance),
      widths: [22, 30, 9, 11, 10, 12, 10, 12],
    },
    { name: 'Risk altındakiler', rows: atRiskRows(report.atRisk), widths: [22, 30, 15, 14, 14] },
  ]
}

/**
 * Excel dosyasını oluşturup indirir.
 * report: { fileName (uzantısız), filterInfo, kpis, mentorPerformance, atRisk }
 */
export async function exportExcel(report) {
  const XLSX = await import('xlsx')
  const workbook = XLSX.utils.book_new()

  for (const sheet of buildReportSheets(report)) {
    const worksheet = XLSX.utils.aoa_to_sheet(sheet.rows)
    worksheet['!cols'] = sheet.widths.map((width) => ({ wch: width }))
    XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name)
  }

  XLSX.writeFile(workbook, `${report.fileName}.xlsx`, { compression: true })
}
