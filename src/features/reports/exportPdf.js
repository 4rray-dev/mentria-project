// Rapor → PDF (tarayıcının yazdırma görünümü ile).
// jsPDF yerine yazdırma seçildi: Türkçe harfler (ş, ğ, ı, İ) ek font gömmeden doğru çıkar ve grafikler
// ekrandaki SVG'lerin aynısı olarak basılır. Kullanıcı yazdırma penceresinde "PDF olarak kaydet"i seçer;
// önerilen dosya adı sayfa başlığından gelir (akademi-adi_rapor_tarih).
//
// Akış: sayfa A4 genişliğine daraltılır → grafikler yeni genişliğe göre yeniden çizilir → yazdırma açılır →
// pencere kapanınca her şey eski haline döner.

const PRINT_CLASS = 'mentria-printing'
const HIDE_CLASS = 'mentria-print-hide'
const PATH_CLASS = 'mentria-print-path'
const STYLE_ID = 'mentria-print-style'

// A4 dikey, 12 mm kenar boşluğu → yaklaşık 703 px yazılabilir genişlik
const PRINT_WIDTH = 680
// Grafiklerin yeni genişliğe göre yeniden çizilip animasyonunu bitirmesi için bekleme (ms)
const CHART_SETTLE_MS = 1700

const PRINT_CSS = `
@page { size: A4 portrait; margin: 12mm; }
html.${PRINT_CLASS} [data-print-root] { width: ${PRINT_WIDTH}px; max-width: none; }
html.${PRINT_CLASS} [data-print-columns='2'] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
html.${PRINT_CLASS} [data-print-columns='4'] { grid-template-columns: repeat(4, minmax(0, 1fr)); }
html.${PRINT_CLASS} .recharts-line-curve,
html.${PRINT_CLASS} .recharts-dot,
html.${PRINT_CLASS} .recharts-rectangle { stroke: var(--ink); }
@media print {
  html.${PRINT_CLASS} body { background: var(--surface); }
  html.${PRINT_CLASS} .${HIDE_CLASS} { display: none !important; }
  html.${PRINT_CLASS} .${PATH_CLASS} {
    margin: 0 !important;
    padding: 0 !important;
    max-width: none !important;
    min-height: 0 !important;
    position: static !important;
  }
  html.${PRINT_CLASS} [data-print-root] { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  html.${PRINT_CLASS} figure { break-inside: avoid; }
}
`

function ensurePrintStyle() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = PRINT_CSS
  document.head.append(style)
}

// Rapor kökünden body'ye kadar olan yolu işaretler; yol dışındaki her şey (menü, üst bar, bildirimler) basılmaz
function isolate(root) {
  const marked = []
  for (let node = root; node && node !== document.body; node = node.parentElement) {
    node.classList.add(PATH_CLASS)
    marked.push([node, PATH_CLASS])
    for (const sibling of node.parentElement?.children ?? []) {
      if (sibling === node) continue
      sibling.classList.add(HIDE_CLASS)
      marked.push([sibling, HIDE_CLASS])
    }
  }
  return () => marked.forEach(([element, className]) => element.classList.remove(className))
}

/**
 * Yazdırma penceresini açar; pencere kapanınca çözülür.
 * root: basılacak bölüm (data-print-root özniteliği olmalı) · fileName: uzantısız önerilen dosya adı
 * Baskıda görünmeyecekler print:hidden, yalnızca baskıda görünenler hidden print:block ile işaretlenir;
 * ızgaraların baskıdaki sütun sayısı data-print-columns="2" | "4" ile sabitlenir (ekran genişliğinden bağımsız).
 */
export function exportPdf({ root, fileName }) {
  return new Promise((resolve) => {
    const html = document.documentElement
    const wasDark = html.classList.contains('dark')
    const previousTitle = document.title

    ensurePrintStyle()
    // Kâğıt beyaz: koyu temadaki açık renk yazılar baskıda görünmez, o yüzden baskı açık temayla yapılır
    html.classList.remove('dark')
    html.classList.add(PRINT_CLASS)
    const restoreIsolation = isolate(root)
    document.title = fileName

    const cleanup = () => {
      restoreIsolation()
      html.classList.remove(PRINT_CLASS)
      if (wasDark) html.classList.add('dark')
      document.title = previousTitle
      resolve()
    }

    window.setTimeout(() => {
      window.addEventListener('afterprint', cleanup, { once: true })
      window.print()
    }, CHART_SETTLE_MS)
  })
}
