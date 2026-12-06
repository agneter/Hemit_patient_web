import Select from 'react-select'
import type { ConditionResponse } from '../../types/patient'
import './ConditionPicker.scss'

interface ConditionPickerProps {
  conditions: ConditionResponse[]
  isLoading: boolean
  error: string | null
  selectedIds: string[]
  onSelectionChange: (selectedIds: string[]) => void
}

interface ConditionOption {
  value: string
  label: string
}

function ConditionPicker({
  conditions,
  isLoading,
  error,
  selectedIds,
  onSelectionChange,
}: ConditionPickerProps) {
  const options: ConditionOption[] = conditions.map((condition) => ({
    value: condition.id,
    label: condition.name || 'Ukjent tilstand',
  }))
  const selectedOptions = options.filter((option) =>
    selectedIds.includes(option.value),
  )

  return (
    <fieldset className="condition-picker">
      <legend>Tilstander</legend>
      {isLoading && <p>Laster tilstander…</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && conditions.length === 0 && (
        <p>Ingen tilstander tilgjengelig.</p>
      )}
      {!isLoading && !error && conditions.length > 0 && (
        <Select<ConditionOption, true>
          aria-label="Tilstander"
          classNamePrefix="condition-select"
          closeMenuOnSelect={false}
          hideSelectedOptions
          isClearable={false}
          isMulti
          isSearchable
          maxMenuHeight={180}
          menuPlacement="top"
          menuShouldScrollIntoView={false}
          noOptionsMessage={() => 'Ingen treff.'}
          onChange={(selected) =>
            onSelectionChange(selected.map((option) => option.value))
          }
          options={options}
          placeholder="Søk etter tilstand"
          value={selectedOptions}
        />
      )}
    </fieldset>
  )
}

export default ConditionPicker
