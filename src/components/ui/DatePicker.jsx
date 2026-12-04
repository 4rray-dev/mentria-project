import Input from './Input.jsx'

/**
 * Basit tarih seçici: tarayıcının kendi takvimini kullanır.
 * Değer formatı: 'YYYY-AA-GG'. Kullanım: <DatePicker label="Hedef tarih" min="2026-12-01" />
 */
export default function DatePicker(props) {
  return <Input type="date" {...props} />
}
