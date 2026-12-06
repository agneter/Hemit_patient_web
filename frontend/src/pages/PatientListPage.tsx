import { useEffect, useState } from 'react'
import { getConditions } from '../api/condition'
import { getPatients } from '../api/patient'
import PatientDialog from '../components/patientDialog/PatientDialog'
import type { ConditionResponse, PatientResponse } from '../types/patient'
import './PatientListPage.scss'

function PatientListPage() {
  const [patients, setPatients] = useState<PatientResponse[]>([])
  const [patientSearch, setPatientSearch] = useState('')
  const [conditions, setConditions] = useState<ConditionResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingConditions, setIsLoadingConditions] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [conditionsLoadError, setConditionsLoadError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPatient, setEditingPatient] = useState<PatientResponse | null>(null)
  const normalizedPatientSearch = patientSearch.trim().toLocaleLowerCase()
  const filteredPatients = patients.filter(
    (patient) =>
      (patient.name ?? '').toLocaleLowerCase().includes(normalizedPatientSearch) ||
      patient.id.toLocaleLowerCase().includes(normalizedPatientSearch),
  )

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

  function handlePatientSaved(patient: PatientResponse, isNewPatient: boolean) {
    setPatients((currentPatients) =>
      isNewPatient
        ? [...currentPatients, patient]
        : currentPatients.map((currentPatient) =>
            currentPatient.id === patient.id ? patient : currentPatient,
          ),
    )
    if (isNewPatient) {
      setLoadError(null)
      setPatientSearch('')
    }
  }

  function closePatientDialog() {
    setIsModalOpen(false)
    setEditingPatient(null)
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
        <>
          <div className="patient-search">
            <svg
              className="patient-search-icon"
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input
              type="search"
              aria-label="Søk etter pasient på navn eller ID"
              placeholder="Søk etter pasient på navn eller ID"
              value={patientSearch}
              onChange={(event) => setPatientSearch(event.target.value)}
            />
          </div>
          {filteredPatients.length === 0 ? (
            <p>Ingen treff</p>
          ) : (
            <ul className="patient-list">
              {filteredPatients.map((patient) => (
                <li key={patient.id}>
                  <button
                    type="button"
                    className="patient-card"
                    onClick={() => setEditingPatient(patient)}
                  >
                    <span className="patient-list-details">
                      <strong>{patient.name || 'Navn ikke oppgitt'}</strong>
                      {patient.dateOfBirth && (
                        <time dateTime={patient.dateOfBirth}>
                          {patient.dateOfBirth}
                        </time>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <PatientDialog
        isOpen={isModalOpen || editingPatient !== null}
        patient={editingPatient}
        conditions={conditions}
        isLoadingConditions={isLoadingConditions}
        conditionsLoadError={conditionsLoadError}
        onClose={closePatientDialog}
        onPatientSaved={handlePatientSaved}
      />
    </div>
  )
}

export default PatientListPage