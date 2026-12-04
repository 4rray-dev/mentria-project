import { RotateCcw } from 'lucide-react'
import { useId } from 'react'
import { Button, Card, DatePicker, Select } from '../../components/ui'
import { cn } from '../../utils/cn.js'
import { DEFAULT_FILTERS, RANGE_OPTIONS, rangeToInputs } from '../../utils/reportCalculations.js'

/**
 * Rapor filtreleri. Değerler üst bileşende URL'de tutulur; burası yalnızca gösterir ve değişikliği bildirir.
 *
 * <ReportFilters filters={filters} range={{ start, end }} onChange={setFilters}
 *   mentors={[{ id, name }]} expertiseOptions={['Frontend']} academies={[{ id, name }]} />
 * academies yalnızca süper admin için verilir.
 */
export default function ReportFilters({
  filters,
  range,
  onChange,
  mentors,
  expertiseOptions,
  academies,
}) {
  const groupName = useId()
  const isDefault = ['range', 'from', 'to', 'mentor', 'expertise'].every(
    (key) => filters[key] === DEFAULT_FILTERS[key],
  )

  const update = (changes) => onChange({ ...filters, ...changes })

  const selectRange = (value) => {
    // Özel'e geçince tarih alanları o an görünen aralıkla dolu gelsin
    if (value === 'custom') update({ range: value, ...rangeToInputs(range) })
    else update({ range: value, from: '', to: '' })
  }

  return (
    <Card padding="sm" className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <fieldset>
          <legend className="mb-2 text-small font-bold">Tarih aralığı</legend>
          <div className="inline-flex flex-wrap gap-1 rounded-full border border-line bg-page p-1">
            {RANGE_OPTIONS.map((option) => (
              <label key={option.value} className="relative">
                <input
                  type="radio"
                  name={groupName}
                  value={option.value}
                  checked={filters.range === option.value}
                  onChange={() => selectRange(option.value)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'flex h-9 cursor-pointer items-center rounded-full px-4 text-small text-muted transition-colors hover:text-ink',
                    'peer-checked:bg-brand peer-checked:font-bold peer-checked:text-on-brand',
                    'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                  )}
                >
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {filters.range === 'custom' && (
          <div className="flex flex-wrap gap-3">
            <DatePicker
              label="Başlangıç"
              size="sm"
              value={filters.from}
              max={filters.to || undefined}
              onChange={(event) => update({ from: event.target.value })}
            />
            <DatePicker
              label="Bitiş"
              size="sm"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(event) => update({ to: event.target.value })}
            />
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        {academies && (
          <Select
            label="Akademi"
            size="sm"
            options={academies.map((academy) => ({ value: academy.id, label: academy.name }))}
            value={filters.academy}
            onChange={(event) => onChange({ ...DEFAULT_FILTERS, academy: event.target.value })}
          />
        )}
        <Select
          label="Mentor"
          size="sm"
          options={[
            { value: '', label: 'Tüm mentorlar' },
            ...mentors.map((mentor) => ({ value: mentor.id, label: mentor.name })),
          ]}
          value={filters.mentor}
          onChange={(event) => update({ mentor: event.target.value })}
        />
        <Select
          label="Uzmanlık alanı"
          size="sm"
          options={[
            { value: '', label: 'Tüm uzmanlıklar' },
            ...expertiseOptions.map((expertise) => ({ value: expertise, label: expertise })),
          ]}
          value={filters.expertise}
          onChange={(event) => update({ expertise: event.target.value })}
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={isDefault}
          onClick={() => onChange({ ...DEFAULT_FILTERS, academy: filters.academy })}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Filtreleri sıfırla
        </Button>
      </div>
    </Card>
  )
}
