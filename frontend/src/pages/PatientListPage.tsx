import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { createPatient, getPatients } from '../api/patient'
import DateOfBirthInput from '../components/dateOfBirthInput/DateOfBirthInput'
import {
  parseDateOfBirth,
  type DateOfBirthValue,
} from '../components/dateOfBirthInput/dateOfBirth'
import type { CreatePatientRequest, PatientResponse } from '../types/patient'
import './PatientListPage.scss'

function PatientListPage() {
  const [patients, setPatients] = useState<PatientResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState<DateOfBirthValue>({
    day: '',
    month: '',
    year: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const parsedDateOfBirth = parseDateOfBirth(dateOfBirth)
  const canSubmit = name.trim().length > 0 && typeof parsedDateOfBirth === 'string'

  useEffect(() => {
    let isMounted = true

    getPatients()
      .then((result) => {
        if (isMounted) setPatients(result)
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setLoadError(
            error instanceof Error ? error.message : 'Kunne ikke hente pasienter.',
          )
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isModalOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isModalOpen && dialog.open) {
      dialog.close()
    }
  }, [isModalOpen])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setSubmitError('Navn må fylles ut.')
      return
    }

    if (typeof parsedDateOfBirth !== 'string') {
      setSubmitError('Skriv inn en gyldig dag, måned og et firesifret år.')
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    const request: CreatePatientRequest = {
      name: trimmedName,
      dateOfBirth: parsedDateOfBirth,
      conditionIds: [],
    }

    try {
      const createdPatient = await createPatient(request)
      setPatients((currentPatients) => [...currentPatients, createdPatient])
      setLoadError(null)
      setName('')
      setDateOfBirth({ day: '', month: '', year: '' })
      setIsModalOpen(false)
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error ? error.message : 'Kunne ikke opprette pasienten.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="patient-list-page">
      <div className="patient-list-heading">
        <h1>Pasienter</h1>
        <button type="button" onClick={() => setIsModalOpen(true)}>
          Legg til pasient
        </button>
      </div>

      {isLoading && <p>Laster pasienter…</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {!isLoading && !loadError && patients.length === 0 && (
        <p>Ingen pasienter registrert ennå.</p>
      )}
      {patients.length > 0 && (
        <ul className="patient-list">
          {patients.map((patient) => (
            <li key={patient.id}>
              <strong>{patient.name || 'Navn ikke oppgitt'}</strong>
              {patient.dateOfBirth && (
                <time dateTime={patient.dateOfBirth}>{patient.dateOfBirth}</time>
              )}
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        className="patient-dialog"
        onClose={() => setIsModalOpen(false)}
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

          <DateOfBirthInput value={dateOfBirth} onChange={setDateOfBirth} />

          {submitError && <p role="alert">{submitError}</p>}

          <div className="patient-dialog-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Avbryt
            </button>
            <button type="submit" disabled={isSubmitting || !canSubmit}>
              {isSubmitting ? 'Lagrer…' : 'Lagre pasient'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  )
}

export default PatientListPage