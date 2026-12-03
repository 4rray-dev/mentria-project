import { X } from 'lucide-react'
import { useId, useState } from 'react'
import { Field } from '../../components/ui'
import { cn } from '../../utils/cn.js'
import { MAX_TAG_LENGTH, MAX_TAGS } from './profileFields.js'

const sameTag = (a, b) => a.toLocaleLowerCase('tr') === b.toLocaleLowerCase('tr')

/**
 * Çoklu etiket alanı (uzmanlık alanları, ilgi alanları).
 * Yazıp Enter'a ya da virgüle basınca etiket eklenir; × ile ya da boş alanda Backspace ile silinir.
 * suggestions: akademide kullanılan etiketler, yazarken öneri olarak çıkar.
 *
 * <TagInput id="expertise" label="Uzmanlık alanları" value={tags} onChange={setTags} required />
 */
export default function TagInput({
  id,
  label,
  value,
  onChange,
  suggestions = [],
  hint,
  error,
  required = false,
  max = MAX_TAGS,
}) {
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const listId = useId()
  const isFull = value.length >= max

  const addTag = () => {
    const tag = text.trim().replace(/\s+/g, ' ')
    if (!tag) return
    if (tag.length > MAX_TAG_LENGTH) {
      setNotice(`Bir etiket en fazla ${MAX_TAG_LENGTH} karakter olabilir.`)
      return
    }
    setText('')
    if (value.some((item) => sameTag(item, tag))) {
      setNotice(`"${tag}" zaten ekli.`)
      return
    }
    setNotice('')
    onChange([...value, tag])
  }

  const removeTag = (tag) => {
    setNotice('')
    onChange(value.filter((item) => item !== tag))
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addTag()
    } else if (event.key === 'Backspace' && !text && value.length > 0) {
      removeTag(value[value.length - 1])
    }
  }

  const openSuggestions = suggestions.filter((tag) => !value.some((item) => sameTag(item, tag)))
  const helpText =
    notice ||
    (isFull
      ? `En fazla ${max} etiket ekleyebilirsin.`
      : (hint ?? `Yazıp Enter'a bas. En fazla ${max} etiket.`))

  return (
    <Field id={id} label={label} hint={helpText} error={error} required={required}>
      {(describedBy) => (
        <div
          className={cn(
            'flex min-h-11 flex-wrap items-center gap-2 rounded-input border bg-surface px-3 py-2 transition-colors focus-within:border-ink',
            error ? 'border-danger' : 'border-line hover:border-muted',
          )}
        >
          {value.length > 0 && (
            <ul className="contents" aria-label={`${label}: eklenenler`}>
              {value.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-line py-0.5 pr-1 pl-2.5 text-small text-ink"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="rounded-full p-0.5 hover:bg-page focus-ring"
                    aria-label={`${tag} etiketini kaldır`}
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <input
            id={id}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              if (notice) setNotice('')
            }}
            onKeyDown={handleKeyDown}
            onBlur={addTag}
            disabled={isFull}
            list={openSuggestions.length > 0 ? listId : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            placeholder={isFull ? '' : 'Etiket ekle'}
            className="min-w-32 flex-1 bg-transparent py-1 text-body text-ink outline-none placeholder:text-muted disabled:cursor-not-allowed"
          />
          {openSuggestions.length > 0 && (
            <datalist id={listId}>
              {openSuggestions.map((tag) => (
                <option key={tag} value={tag} />
              ))}
            </datalist>
          )}
        </div>
      )}
    </Field>
  )
}
