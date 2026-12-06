import { useId, useRef } from 'react'
import type { DateOfBirthValue } from './dateOfBirth'
import './DateOfBirthInput.scss'

interface DateOfBirthInputProps {
  value: DateOfBirthValue
  onChange: (value: DateOfBirthValue) => void
}

function DateOfBirthInput({ value, onChange }: DateOfBirthInputProps) {
  const dayRef = useRef<HTMLInputElement>(null)
  const monthRef = useRef<HTMLInputElement>(null)
  const yearRef = useRef<HTMLInputElement>(null)

  return (
    <fieldset className="date-of-birth-input">
      <legend>Fødselsdato</legend>
      <div className="date-of-birth-fields">
        <input
          ref={dayRef}
          name="dob-day"
          aria-label="Dag"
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
    </fieldset>
  )
}

export default DateOfBirthInput
