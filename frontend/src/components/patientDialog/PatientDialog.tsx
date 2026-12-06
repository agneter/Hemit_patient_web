import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { createPatient, updatePatientConditions } from '../../api/patient'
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
import './PatientDialog.scss'

interface PatientDialogProps {
  isOpen: boolean
  patient: PatientResponse | null
  conditions: ConditionResponse[]
  isLoadingConditions: boolean
  conditionsLoadError: string | null
  onClose: () => void
  onPatientSaved: (patient: PatientResponse, isNewPatient: boolean) => void
}

function PatientDialog({
  isOpen,
  patient,
  conditions,
  isLoadingConditions,
  conditionsLoadError,
  onClose,
  onPatientSaved,
}: PatientDialogProps) {
  const [name, setName] = useState('')
  const [createConditionIds, setCreateConditionIds] = useState<string[]>([])
  const [editConditionSelection, setEditConditionSelection] = useState<{
    patientId: string
    conditionIds: string[]
  } | null>(null)
  const [dateOfBirth, setDateOfBirth] = useState<DateOfBirthValue>({
    day: '',
    month: '',
    year: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selectedConditionIds = patient
    ? editConditionSelection?.patientId === patient.id
      ? editConditionSelection.conditionIds
      : patient.conditions.map((condition) => condition.id)
    : createConditionIds
  const parsedDateOfBirth = parseDateOfBirth(dateOfBirth)
  const hasCompleteDateOfBirth = Boolean(
    dateOfBirth.day && dateOfBirth.month && dateOfBirth.year,
  )
  const isFutureDateOfBirth =
    typeof parsedDateOfBirth === 'string' &&
    isDateInFuture(parsedDateOfBirth)
  const isDateOfBirthTooOldValue =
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
          : isDateOfBirthTooOldValue
            ? `Alderen kan ikke være over ${MAXIMUM_PATIENT_AGE} år.`
          : null
      : null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  function handleClose() {
    if (patient) setEditConditionSelection(null)
    setHasAttemptedSubmit(false)
    setSubmitError(null)
    onClose()
  }

  function handleConditionSelectionChange(conditionIds: string[]) {
    if (patient) {
      setEditConditionSelection({ patientId: patient.id, conditionIds })
    } else {
      setCreateConditionIds(conditionIds)
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasAttemptedSubmit(true)
    setSubmitError(null)

    const trimmedName = name.trim()
    if (
      !patient &&
      (!trimmedName ||
        typeof parsedDateOfBirth !== 'string' ||
        isFutureDateOfBirth ||
        isDateOfBirthTooOldValue)
    ) {
      return
    }

    setIsSubmitting(true)

    try {
      let savedPatient: PatientResponse
      if (patient) {
        savedPatient = await updatePatientConditions(
          patient.id,
          selectedConditionIds,
        )
      } else {
        if (
          typeof parsedDateOfBirth !== 'string' ||
          isFutureDateOfBirth ||
          isDateOfBirthTooOldValue
        ) return
        const request: CreatePatientRequest = {
          name: trimmedName,
          dateOfBirth: parsedDateOfBirth,
          conditionIds: selectedConditionIds,
        }
        savedPatient = await createPatient(request)
      }

      if (!patient) {
        setName('')
        setCreateConditionIds([])
        setDateOfBirth({ day: '', month: '', year: '' })
        setHasAttemptedSubmit(false)
      }

      onPatientSaved(savedPatient, patient === null)
      dialogRef.current?.close()
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : patient
            ? 'Kunne ikke oppdatere pasientens tilstander.'
            : 'Kunne ikke opprette pasienten.',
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
      onCancel={(event) => {
        if (isSubmitting) event.preventDefault()
      }}
    >
      <form onSubmit={handleSubmit}>
        <h2>
          {patient
            ? `Rediger`
            : 'Legg til pasient'}
        </h2>

        <label htmlFor="patient-name">Navn</label>
        <input
          id="patient-name"
          autoComplete="off"
          required={!patient}
          readOnly={Boolean(patient)}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? 'patient-name-error' : undefined}
          value={patient ? (patient.name ?? '') : name}
          onChange={(event) =>
            setName(event.target.value.replace(/\p{N}/gu, ''))
          }
        />
        {nameError && (
          <p id="patient-name-error" role="alert">
            {nameError}
          </p>
        )}

        {patient ? (
          <>
            <label htmlFor="patient-date-of-birth">Fødselsdato</label>
            <input
              id="patient-date-of-birth"
              value={patient.dateOfBirth ?? 'Ikke oppgitt'}
              readOnly
            />
          </>
        ) : (
          <DateOfBirthInput
            value={dateOfBirth}
            onChange={setDateOfBirth}
            error={dateOfBirthError}
          />
        )}

        <ConditionPicker
          conditions={conditions}
          isLoading={isLoadingConditions}
          error={conditionsLoadError}
          selectedIds={selectedConditionIds}
          onSelectionChange={handleConditionSelectionChange}
        />

        {submitError && <p role="alert">{submitError}</p>}

        <div className="patient-dialog-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => dialogRef.current?.close()}
            disabled={isSubmitting}
          >
            Avbryt
          </button>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Lagrer…'
              : patient
                ? 'Lagre tilstander'
                : 'Lagre pasient'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default PatientDialog
