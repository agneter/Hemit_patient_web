import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { createPatient } from '../../api/patient'
import ConditionPicker from '../conditionPicker/ConditionPicker'
import DateOfBirthInput from '../dateOfBirthInput/DateOfBirthInput'
import {
  parseDateOfBirth,
  type DateOfBirthValue,
} from '../dateOfBirthInput/dateOfBirth'
import type {
  ConditionResponse,
  CreatePatientRequest,
  PatientResponse,
} from '../../types/patient'
import './CreatePatientDialog.scss'

interface CreatePatientDialogProps {
  isOpen: boolean
  conditions: ConditionResponse[]
  isLoadingConditions: boolean
  conditionsLoadError: string | null
  onClose: () => void
  onPatientCreated: (patient: PatientResponse) => void
}

function CreatePatientDialog({
  isOpen,
  conditions,
  isLoadingConditions,
  conditionsLoadError,
  onClose,
  onPatientCreated,
}: CreatePatientDialogProps) {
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
  const dialogRef = useRef<HTMLDialogElement>(null)

  const parsedDateOfBirth = parseDateOfBirth(dateOfBirth)
  const hasCompleteDateOfBirth = Boolean(
    dateOfBirth.day && dateOfBirth.month && dateOfBirth.year,
  )
  const dateOfBirthError =
    hasAttemptedSubmit &&
    hasCompleteDateOfBirth &&
    typeof parsedDateOfBirth !== 'string'
      ? 'Skriv inn en gyldig dag, måned og et firesifret år.'
      : null

  function handleClose() {
    setHasAttemptedSubmit(false)
    setSubmitError(null)
    onClose()
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasAttemptedSubmit(true)
    setSubmitError(null)

    const trimmedName = name.trim()
    if (!trimmedName || typeof parsedDateOfBirth !== 'string') {
      return
    }

    setIsSubmitting(true)

    const request: CreatePatientRequest = {
      name: trimmedName,
      dateOfBirth: parsedDateOfBirth,
      conditionIds: selectedConditionIds,
    }

    try {
      const createdPatient = await createPatient(request)
      onPatientCreated(createdPatient)
      setName('')
      setSelectedConditionIds([])
      setDateOfBirth({ day: '', month: '', year: '' })
      setHasAttemptedSubmit(false)
      onClose()
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error ? error.message : 'Kunne ikke opprette pasienten.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="patient-dialog"
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit}>
        <h2 id="create-patient-title">Legg til pasient</h2>

        <label htmlFor="patient-name">Navn</label>
        <input
          id="patient-name"
          autoComplete="off"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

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
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Avbryt
          </button>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Lagrer…' : 'Lagre pasient'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default CreatePatientDialog
