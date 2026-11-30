// localStorage erişimi tek yerden yapılır.
// Tarayıcı izin vermezse (gizli sekme, dolu kota vb.) uygulama çökmez; veri yalnızca bellekte kalır.

const PREFIX = 'mentria:'

export function readJSON(key) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch (error) {
    console.warn(`localStorage'a yazılamadı: ${key}`, error)
  }
}
