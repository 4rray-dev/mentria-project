import { Checkbox, SearchInput, Select } from '../../components/ui'

/**
 * Mentor listesi arama ve filtreleri. Değerler üst bileşende tutulur.
 * filters: { query, expertise, onlyAvailable } · onChange(yeniFiltreler)
 */
export default function MentorFilters({ filters, expertiseOptions, onChange }) {
  const update = (field, value) => onChange({ ...filters, [field]: value })

  const options = [
    { value: '', label: 'Tüm uzmanlık alanları' },
    ...expertiseOptions.map((area) => ({ value: area, label: area })),
  ]

  return (
    <div className="grid gap-3 md:grid-cols-[1fr_16rem_auto] md:items-center">
      <SearchInput
        label="Mentor ara"
        placeholder="Ada göre ara"
        value={filters.query}
        onValueChange={(text) => update('query', text)}
      />
      <Select
        aria-label="Uzmanlık alanı"
        value={filters.expertise}
        options={options}
        onChange={(event) => update('expertise', event.target.value)}
      />
      <Checkbox
        label="Yalnızca müsait olanlar"
        checked={filters.onlyAvailable}
        onChange={(event) => update('onlyAvailable', event.target.checked)}
      />
    </div>
  )
}
