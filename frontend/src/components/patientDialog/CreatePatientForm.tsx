import { useState, type SubmitEvent } from 'react'
import { createPatient } from '../../api/patient'
import ConditionPicker from '../conditionPicker/ConditionPicker'
import DateOfBirthInput from '../dateOfBirthInput/DateOfBirthInput'
import {
  isDateInFuture,
  isDateOfBirthTooOld,
  MAXIMUM_PATIENT_AGE,
  parseDateOfBirth,
  type DateOfBirthValue,
} from '../dateOfBirthInput/dateOfBirth'
import type {
  ConditionResponse,
  CreatePatientRequest,
  PatientResponse,
} from '../../types/patient'

interface CreatePatientFormProps {
  conditions: ConditionResponse[]
  isLoadingConditions: boolean
  conditionsLoadError: string | null
  onRequestClose: () => void
  onSubmittingChange: (isSubmitting: boolean) => void
  onPatientSaved: (patient: PatientResponse, isNewPatient: boolean) => void
}

function CreatePatientForm({
  conditions,
  isLoadingConditions,
  conditionsLoadError,
  onRequestClose,
  onSubmittingChange,
  onPatientSaved,
}: CreatePatientFormProps) {
  const [name, setName] = useState('')
  const [selectedConditionIds, setSelectedConditionIds] = useState<string[]>([])
  const [dateOfBirth, setDateOfBirth] = useState<DateOfBirthValue>({
    day: '',
    month: '',
    year: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)

  const parsedDateOfBirth = parseDateOfBirth(dateOfBirth)
  const hasCompleteDateOfBirth = Boolean(
    dateOfBirth.day && dateOfBirth.month && dateOfBirth.year,
  )
  const isFutureDateOfBirth =
    typeof parsedDateOfBirth === 'string' &&
    isDateInFuture(parsedDateOfBirth)
  const isBirthDateTooOld =
    typeof parsedDateOfBirth === 'string' &&
    isDateOfBirthTooOld(parsedDateOfBirth)
  const nameError =
    hasAttemptedSubmit && !name.trim()
      ? 'Navn må fylles ut.'
      : null
  const dateOfBirthError =
    hasAttemptedSubmit && hasCompleteDateOfBirth
      ? typeof parsedDateOfBirth !== 'string'
        ? 'Skriv inn en gyldig dag, måned og et firesifret år.'
        : isFutureDateOfBirth
          ? 'Fødselsdato kan ikke være i fremtiden.'
          : isBirthDateTooOld
            ? `Alderen kan ikke være over ${MAXIMUM_PATIENT_AGE} år.`
            : null
      : null

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasAttemptedSubmit(true)
    setSubmitError(null)

    const trimmedName = name.trim()
    if (
      !trimmedName ||
      typeof parsedDateOfBirth !== 'string' ||
      isFutureDateOfBirth ||
      isBirthDateTooOld
    ) {
      return
    }

    setIsSubmitting(true)
    onSubmittingChange(true)

    const request: CreatePatientRequest = {
      name: trimmedName,
      dateOfBirth: parsedDateOfBirth,
      conditionIds: selectedConditionIds,
    }

    try {
      const createdPatient = await createPatient(request)
      setName('')
      setSelectedConditionIds([])
      setDateOfBirth({ day: '', month: '', year: '' })
      setHasAttemptedSubmit(false)
      onPatientSaved(createdPatient, true)
      onRequestClose()
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error ? error.message : 'Kunne ikke opprette pasienten.',
      )
    } finally {
      setIsSubmitting(false)
      onSubmittingChange(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="create-patient-name">Navn</label>
      <input
        id="create-patient-name"
        autoComplete="off"
        required
        aria-invalid={Boolean(nameError)}
        aria-describedby={nameError ? 'patient-name-error' : undefined}
        value={name}
        onChange={(event) =>
          setName(event.target.value.replace(/\p{N}/gu, ''))
        }
      />
      {nameError && (
        <p id="patient-name-error" role="alert">
          {nameError}
        </p>
      )}

      <DateOfBirthInput
        value={dateOfBirth}
        onChange={setDateOfBirth}
        error={dateOfBirthError}
      />

      <ConditionPicker
        conditions={conditions}
        isLoading={isLoadingConditions}
        error={conditionsLoadError}
        selectedIds={selectedConditionIds}
        onSelectionChange={setSelectedConditionIds}
      />

      {submitError && <p role="alert">{submitError}</p>}

      <div className="patient-dialog-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={onRequestClose}
          disabled={isSubmitting}
        >
          Avbryt
        </button>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Lagrer…' : 'Lagre pasient'}
        </button>
      </div>
    </form>
  )
}

export default CreatePatientForm
