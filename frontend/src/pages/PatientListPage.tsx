import { useEffect, useState } from 'react'
import { getConditions } from '../api/condition'
import { deletePatient, getPatients } from '../api/patient'
import { SearchIcon, TrashIcon } from '../components/icons/PatientIcons'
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
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deletingPatientId, setDeletingPatientId] = useState<string | null>(null)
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

  async function handleDeletePatient(patient: PatientResponse) {
    const patientName = patient.name || 'pasienten'
    if (!window.confirm(`Er du sikker på at du vil slette ${patientName}?`)) {
      return
    }

    setDeleteError(null)
    setDeletingPatientId(patient.id)
    try {
      await deletePatient(patient.id)
      setPatients((currentPatients) =>
        currentPatients.filter((currentPatient) => currentPatient.id !== patient.id),
      )
    } catch (error: unknown) {
      setDeleteError(
        error instanceof Error ? error.message : 'Kunne ikke slette pasienten.',
      )
    } finally {
      setDeletingPatientId(null)
    }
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
      {deleteError && <p role="alert">{deleteError}</p>}
      {!isLoading && !loadError && patients.length === 0 && (
        <p>Ingen pasienter registrert ennå.</p>
      )}
      {patients.length > 0 && (
        <>
          <div className="patient-search">
            <SearchIcon className="patient-search-icon" />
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
                  <div className="patient-card">
                    <div className="patient-card-header">
                      <div className="patient-card-identity">
                        <strong>{patient.name || 'Navn ikke oppgitt'}</strong>
                        <span className="patient-card-id">ID: {patient.id}</span>
                      </div>
                      <div className="patient-card-meta">
                        {patient.dateOfBirth ? (
                          <time
                            className="patient-card-date"
                            dateTime={patient.dateOfBirth}
                          >
                            {patient.dateOfBirth}
                          </time>
                        ) : (
                          <span className="patient-card-date">
                            Fødselsdato ikke oppgitt
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="patient-card-conditions">
                      <span className="patient-card-section-label">Tilstander</span>
                      {patient.conditions.length > 0 ? (
                        <ul className="patient-condition-list">
                          {patient.conditions.map((condition) => (
                            <li key={condition.id}>
                              {condition.name || 'Ukjent tilstand'}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="patient-card-no-conditions">
                          Ingen tilstander registrert
                        </p>
                      )}
                    </div>
                    <div className="patient-card-actions">
                      <button
                        type="button"
                        className="patient-card-edit"
                        aria-label={`Rediger tilstander for ${patient.name || 'pasienten'}`}
                        onClick={() => setEditingPatient(patient)}
                      >
                        Rediger
                      </button>
                      <button
                        type="button"
                        className="patient-card-delete"
                        aria-label={`Slett ${patient.name || 'pasienten'}`}
                        disabled={deletingPatientId === patient.id}
                        onClick={() => void handleDeletePatient(patient)}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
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