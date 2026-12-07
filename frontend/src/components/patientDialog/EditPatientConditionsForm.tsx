import { useState, type SubmitEvent } from 'react'
import { updatePatientConditions } from '../../api/patient'
import Button from '../button/Button'
import ConditionPicker from '../conditionPicker/ConditionPicker'
import type { ConditionResponse, PatientResponse } from '../../types/patient'

interface EditPatientConditionsFormProps {
  patient: PatientResponse
  conditions: ConditionResponse[]
  isLoadingConditions: boolean
  conditionsLoadError: string | null
  onRequestClose: () => void
  onSubmittingChange: (isSubmitting: boolean) => void
  onPatientSaved: (patient: PatientResponse, isNewPatient: boolean) => void
}

function EditPatientConditionsForm({
  patient,
  conditions,
  isLoadingConditions,
  conditionsLoadError,
  onRequestClose,
  onSubmittingChange,
  onPatientSaved,
}: EditPatientConditionsFormProps) {
  const [selectedConditionIds, setSelectedConditionIds] = useState(() =>
    patient.conditions.map((condition) => condition.id),
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    onSubmittingChange(true)
    setSubmitError(null)

    try {
      const updatedPatient = await updatePatientConditions(
        patient.id,
        selectedConditionIds,
      )
      onPatientSaved(updatedPatient, false)
      onRequestClose()
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Kunne ikke oppdatere pasientens tilstander.',
      )
    } finally {
      setIsSubmitting(false)
      onSubmittingChange(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="edit-patient-name">Navn</label>
      <input
        id="edit-patient-name"
        value={patient.name ?? ''}
        readOnly
      />

      <label htmlFor="edit-patient-date-of-birth">Fødselsdato</label>
      <input
        id="edit-patient-date-of-birth"
        value={patient.dateOfBirth ?? 'Ikke oppgitt'}
        readOnly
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
        <Button
          variant="secondary"
          type="button"
          onClick={onRequestClose}
          disabled={isSubmitting}
        >
          Avbryt
        </Button>
        <Button variant="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Lagrer…' : 'Lagre tilstander'}
        </Button>
      </div>
    </form>
  )
}

export default EditPatientConditionsForm
