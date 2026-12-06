import { useEffect, useRef, useState } from 'react'
import type { ConditionResponse, PatientResponse } from '../../types/patient'
import CreatePatientForm from './CreatePatientForm'
import EditPatientConditionsForm from './EditPatientConditionsForm'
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
  const [isSubmitting, setIsSubmitting] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  function handleRequestClose() {
    dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className="patient-dialog"
      onClose={onClose}
      onCancel={(event) => {
        if (isSubmitting) event.preventDefault()
      }}
    >
      <h2>{patient ? 'Rediger' : 'Legg til pasient'}</h2>

      {patient ? (
        <EditPatientConditionsForm
          patient={patient}
          conditions={conditions}
          isLoadingConditions={isLoadingConditions}
          conditionsLoadError={conditionsLoadError}
          onRequestClose={handleRequestClose}
          onSubmittingChange={setIsSubmitting}
          onPatientSaved={onPatientSaved}
        />
      ) : (
        <CreatePatientForm
          conditions={conditions}
          isLoadingConditions={isLoadingConditions}
          conditionsLoadError={conditionsLoadError}
          onRequestClose={handleRequestClose}
          onSubmittingChange={setIsSubmitting}
          onPatientSaved={onPatientSaved}
        />
      )}
    </dialog>
  )
}

export default PatientDialog
