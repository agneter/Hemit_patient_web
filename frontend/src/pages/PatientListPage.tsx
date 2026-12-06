import { useEffect, useState } from 'react'
import { getConditions } from '../api/condition'
import { getPatients } from '../api/patient'
import CreatePatientDialog from '../components/createPatientDialog/CreatePatientDialog'
import type { ConditionResponse, PatientResponse } from '../types/patient'
import './PatientListPage.scss'

function PatientListPage() {
  const [patients, setPatients] = useState<PatientResponse[]>([])
  const [conditions, setConditions] = useState<ConditionResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingConditions, setIsLoadingConditions] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [conditionsLoadError, setConditionsLoadError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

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
    let isMounted = true

    getConditions()
      .then((result) => {
        if (isMounted) setConditions(result)
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setConditionsLoadError(
            error instanceof Error ? error.message : 'Kunne ikke hente tilstander.',
          )
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingConditions(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  function openPatientDialog() {
    setIsModalOpen(true)
  }

  function handlePatientCreated(patient: PatientResponse) {
    setPatients((currentPatients) => [...currentPatients, patient])
    setLoadError(null)
  }

  return (
    <div className="patient-list-page">
      <div className="patient-list-heading">
        <h1>Pasienter</h1>
        <button type="button" onClick={openPatientDialog}>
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

      <CreatePatientDialog
        isOpen={isModalOpen}
        conditions={conditions}
        isLoadingConditions={isLoadingConditions}
        conditionsLoadError={conditionsLoadError}
        onClose={() => setIsModalOpen(false)}
        onPatientCreated={handlePatientCreated}
      />
    </div>
  )
}

export default PatientListPage