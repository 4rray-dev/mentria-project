// Tasarım dili kontrolü (docs/tasarim-dili.md). `npm run lint` ile birlikte çalışır.
// Kurala uymayan satırları dosya:satır ile yazar ve hata koduyla çıkar; PR kontrolü kırmızıya düşer.
// Kullanım: npm run check:design
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SRC = join(ROOT, 'src')
const EXTENSIONS = new Set(['.js', '.jsx', '.css'])
const IGNORED_DIRS = new Set(['mocks'])

// Her kural: neyi yakalar, hangi dosyalarda serbest, nasıl düzeltilir
const RULES = [
  {
    name: 'Renk kodu',
    pattern: /#[0-9a-fA-F]{3,8}\b/,
    // Renkler yalnızca index.css'te; akademi rengi hesapları (kontrast) kendi dosyasında
    allow: ['src/index.css', 'src/features/academies/'],
    fix: 'Renk kodu yazma; index.css token sınıflarını kullan (bg-brand, text-ink, border-line…).',
  },
  {
    name: 'Gradyan',
    pattern: /bg-linear-|bg-gradient-|linear-gradient\(|radial-gradient\(/,
    // Tek istisna: giriş ekranındaki koyu marka paneli
    allow: ['src/features/auth/AuthCard.jsx'],
    fix: 'Gradyan kullanma; düz token rengi kullan.',
  },
  {
    name: 'Emoji',
    // Emoji olarak görünen karakterler (©, ↔ gibi işaretler emoji sayılmaz)
    pattern: /\p{Emoji_Presentation}|\uFE0F/u,
    allow: [],
    fix: 'Emoji kullanma; çizgi ikon için lucide-react ya da <Icon3D /> kullan.',
  },
  {
    name: 'Ünlem',
    // Arayüz metninin sonunda ünlem: 'Kaydedildi!' · `Hoş geldin, ${ad}!` · >Tamam!<
    pattern: /(\p{Ll}|\})!(['"`<\s]|$)/u,
    allow: [],
    fix: 'Arayüz metninde ünlem kullanma; sakin bir cümle yaz.',
  },
]

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return IGNORED_DIRS.has(entry.name) ? [] : listFiles(path)
    return EXTENSIONS.has(extname(entry.name)) ? [path] : []
  })
}

const toPosix = (path) => relative(ROOT, path).split('\\').join('/')
// Yorum satırları arayüzde görünmez; kontrol edilmez
const isComment = (line) => /^\s*(\/\/|\/\*|\*|\{\/\*)/.test(line)
const problems = []

for (const file of listFiles(SRC)) {
  const name = toPosix(file)
  const lines = readFileSync(file, 'utf8').split('\n')
  for (const rule of RULES) {
    if (rule.allow.some((allowed) => name.startsWith(allowed))) continue
    lines.forEach((line, index) => {
      if (!isComment(line) && rule.pattern.test(line)) {
        problems.push(`${name}:${index + 1}  ${rule.name}: ${rule.fix}\n    ${line.trim()}`)
      }
    })
  }
}

if (problems.length > 0) {
  console.error(`Tasarım dili kontrolü: ${problems.length} sorun (docs/tasarim-dili.md)\n`)
  console.error(problems.join('\n\n'))
  process.exit(1)
}
console.log('Tasarım dili kontrolü: sorun yok.')
