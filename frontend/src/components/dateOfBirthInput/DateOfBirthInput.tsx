import { useRef } from 'react'
import type { DateOfBirthValue } from './dateOfBirth'
import './DateOfBirthInput.scss'

interface DateOfBirthInputProps {
  value: DateOfBirthValue
  onChange: (value: DateOfBirthValue) => void
  error: string | null
}

function DateOfBirthInput({ value, onChange, error }: DateOfBirthInputProps) {
  const dayRef = useRef<HTMLInputElement>(null)
  const monthRef = useRef<HTMLInputElement>(null)
  const yearRef = useRef<HTMLInputElement>(null)

  return (
    <fieldset>
      <legend>Fødselsdato</legend>
      <div className="date-of-birth-fields">
        <input
          ref={dayRef}
          name="dob-day"
          aria-label="Dag"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'date-of-birth-error' : undefined}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          autoComplete="off"
          placeholder="DD"
          required
          value={value.day}
          onChange={(event) => {
            const day = event.target.value.replace(/\D/g, '').slice(0, 2)
            onChange({ ...value, day })
            if (day.length === 2) monthRef.current?.focus()
          }}
        />
        <input
          ref={monthRef}
          name="dob-month"
          aria-label="Måned"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'date-of-birth-error' : undefined}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          autoComplete="off"
          placeholder="MM"
          required
          value={value.month}
          onChange={(event) => {
            const month = event.target.value.replace(/\D/g, '').slice(0, 2)
            onChange({ ...value, month })
            if (month.length === 2) yearRef.current?.focus()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Backspace' && !value.month) {
              dayRef.current?.focus()
            }
          }}
        />
        <input
          ref={yearRef}
          name="dob-year"
          aria-label="År"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'date-of-birth-error' : undefined}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          autoComplete="off"
          placeholder="ÅÅÅÅ"
          required
          value={value.year}
          onChange={(event) => {
            const year = event.target.value.replace(/\D/g, '').slice(0, 4)
            onChange({ ...value, year })
          }}
          onKeyDown={(event) => {
            if (event.key === 'Backspace' && !value.year) {
              monthRef.current?.focus()
            }
          }}
        />
      </div>
      {error && (
        <p id="date-of-birth-error" className="date-of-birth-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export default DateOfBirthInput
