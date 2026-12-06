import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getConditions } from '../api/condition'
import { getPatients } from '../api/patient'
import type { PatientResponse } from '../types/patient'
import PatientListPage from './PatientListPage'

vi.mock('../api/condition', () => ({
  getConditions: vi.fn(),
}))

vi.mock('../api/patient', () => ({
  deletePatient: vi.fn(),
  getPatients: vi.fn(),
}))

vi.mock('../components/patientDialog/PatientDialog', () => ({
  default: () => null,
}))

const patients: PatientResponse[] = [
  {
    id: 'patient-with-age',
    name: 'Kari Nordmann',
    dateOfBirth: '1990-04-03',
    age: 30,
    conditions: [],
  },
  {
    id: 'patient-without-date',
    name: 'Ola Nordmann',
    dateOfBirth: null,
    age: null,
    conditions: [],
  },
]

beforeEach(() => {
  vi.mocked(getConditions).mockResolvedValue([])
  vi.mocked(getPatients).mockResolvedValue(patients)
})

afterEach(cleanup)

describe('PatientListPage', () => {
  it('shows age instead of date and hides it when date of birth is missing', async () => {
    const { container } = render(<PatientListPage />)

    await screen.findByText('Kari Nordmann')
    await screen.findByText('Ola Nordmann')

    await waitFor(() => {
      const agePills = container.querySelectorAll('.patient-card-date')
      expect(agePills).toHaveLength(1)
      expect(agePills[0].textContent).toBe('30 år')
    })
  })
})
