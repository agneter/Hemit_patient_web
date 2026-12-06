import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPatient, updatePatientConditions } from '../../api/patient'
import type { PatientResponse } from '../../types/patient'
import PatientDialog from './PatientDialog'

vi.mock('../../api/patient', () => ({
  createPatient: vi.fn(),
  updatePatientConditions: vi.fn(),
}))

const condition = { id: 'condition-1', name: 'Astma' }
const patient: PatientResponse = {
  id: 'patient-1',
  name: 'Ola Nordmann',
  dateOfBirth: '1980-04-03',
  age: 46,
  conditions: [condition],
}

beforeEach(() => {
  vi.clearAllMocks()
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = true
    },
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = false
    },
  })
})

afterEach(cleanup)

describe('PatientDialog', () => {
  it('creates a patient with the entered details', async () => {
    vi.mocked(createPatient).mockResolvedValue(patient)
    const onPatientSaved = vi.fn()

    render(
      <PatientDialog
        isOpen
        patient={null}
        conditions={[]}
        isLoadingConditions={false}
        conditionsLoadError={null}
        onClose={vi.fn()}
        onPatientSaved={onPatientSaved}
      />,
    )

    fireEvent.change(screen.getByLabelText('Navn'), {
      target: { value: 'Ola Nordmann123' },
    })
    expect((screen.getByLabelText('Navn') as HTMLInputElement).value).toBe(
      'Ola Nordmann',
    )
    fireEvent.change(screen.getByLabelText('Dag'), {
      target: { value: '03' },
    })
    fireEvent.change(screen.getByLabelText('Måned'), {
      target: { value: '04' },
    })
    fireEvent.change(screen.getByLabelText('År'), {
      target: { value: '1980' },
    })

    const form = screen.getByRole('button', { name: 'Lagre pasient' }).closest('form')
    if (!form) throw new Error('Patient dialog form was not rendered.')
    fireEvent.submit(form)

    await waitFor(() => {
      expect(createPatient).toHaveBeenCalledWith({
        name: 'Ola Nordmann',
        dateOfBirth: '1980-04-03',
        conditionIds: [],
      })
    })
    expect(onPatientSaved).toHaveBeenCalledWith(patient, true)
  })

  it('rejects an impossible date of birth', () => {
    render(
      <PatientDialog
        isOpen
        patient={null}
        conditions={[]}
        isLoadingConditions={false}
        conditionsLoadError={null}
        onClose={vi.fn()}
        onPatientSaved={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Navn'), {
      target: { value: 'Ola Nordmann' },
    })
    fireEvent.change(screen.getByLabelText('Dag'), {
      target: { value: '31' },
    })
    fireEvent.change(screen.getByLabelText('Måned'), {
      target: { value: '02' },
    })
    fireEvent.change(screen.getByLabelText('År'), {
      target: { value: '2020' },
    })

    const form = screen.getByRole('button', { name: 'Lagre pasient' }).closest('form')
    if (!form) throw new Error('Patient dialog form was not rendered.')
    fireEvent.submit(form)

    expect(
      screen.getByText('Skriv inn en gyldig fødselsdato.'),
    ).toBeTruthy()
    expect(createPatient).not.toHaveBeenCalled()
  })

  it('rejects a short year through the maximum-age validation', () => {
    render(
      <PatientDialog
        isOpen
        patient={null}
        conditions={[]}
        isLoadingConditions={false}
        conditionsLoadError={null}
        onClose={vi.fn()}
        onPatientSaved={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Navn'), {
      target: { value: 'Ola Nordmann' },
    })
    fireEvent.change(screen.getByLabelText('Dag'), {
      target: { value: '03' },
    })
    fireEvent.change(screen.getByLabelText('Måned'), {
      target: { value: '04' },
    })
    fireEvent.change(screen.getByLabelText('År'), {
      target: { value: '999' },
    })

    const form = screen.getByRole('button', { name: 'Lagre pasient' }).closest('form')
    if (!form) throw new Error('Patient dialog form was not rendered.')
    fireEvent.submit(form)

    expect(
      screen.getByText('Skriv inn en gyldig fødselsdato.'),
    ).toBeTruthy()
    expect(createPatient).not.toHaveBeenCalled()
  })

  it('rejects a future date of birth', () => {
    render(
      <PatientDialog
        isOpen
        patient={null}
        conditions={[]}
        isLoadingConditions={false}
        conditionsLoadError={null}
        onClose={vi.fn()}
        onPatientSaved={vi.fn()}
      />,
    )

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    fireEvent.change(screen.getByLabelText('Navn'), {
      target: { value: 'Ola Nordmann' },
    })
    fireEvent.change(screen.getByLabelText('Dag'), {
      target: { value: String(tomorrow.getDate()) },
    })
    fireEvent.change(screen.getByLabelText('Måned'), {
      target: { value: String(tomorrow.getMonth() + 1) },
    })
    fireEvent.change(screen.getByLabelText('År'), {
      target: { value: String(tomorrow.getFullYear()) },
    })

    const form = screen.getByRole('button', { name: 'Lagre pasient' }).closest('form')
    if (!form) throw new Error('Patient dialog form was not rendered.')
    fireEvent.submit(form)

    expect(
      screen.getByText('Skriv inn en gyldig fødselsdato.'),
    ).toBeTruthy()
    expect(createPatient).not.toHaveBeenCalled()
  })

  it('rejects a date of birth that makes the patient over 130 years old', () => {
    render(
      <PatientDialog
        isOpen
        patient={null}
        conditions={[]}
        isLoadingConditions={false}
        conditionsLoadError={null}
        onClose={vi.fn()}
        onPatientSaved={vi.fn()}
      />,
    )

    const dateOfBirth = new Date()
    dateOfBirth.setFullYear(dateOfBirth.getFullYear() - 131)
    fireEvent.change(screen.getByLabelText('Navn'), {
      target: { value: 'Ola Nordmann' },
    })
    fireEvent.change(screen.getByLabelText('Dag'), {
      target: { value: String(dateOfBirth.getDate()) },
    })
    fireEvent.change(screen.getByLabelText('Måned'), {
      target: { value: String(dateOfBirth.getMonth() + 1) },
    })
    fireEvent.change(screen.getByLabelText('År'), {
      target: { value: String(dateOfBirth.getFullYear()) },
    })

    const form = screen.getByRole('button', { name: 'Lagre pasient' }).closest('form')
    if (!form) throw new Error('Patient dialog form was not rendered.')
    fireEvent.submit(form)

    expect(
      screen.getByText('Skriv inn en gyldig fødselsdato.'),
    ).toBeTruthy()
    expect(createPatient).not.toHaveBeenCalled()
  })

  it('shows patient details as read-only and updates the conditions', async () => {
    vi.mocked(updatePatientConditions).mockResolvedValue(patient)
    const onPatientSaved = vi.fn()

    render(
      <PatientDialog
        isOpen
        patient={patient}
        conditions={[condition]}
        isLoadingConditions={false}
        conditionsLoadError={null}
        onClose={vi.fn()}
        onPatientSaved={onPatientSaved}
      />,
    )

    const form = screen
      .getByRole('button', { name: 'Lagre tilstander' })
      .closest('form')
    if (!form) throw new Error('Patient dialog form was not rendered.')
    const editForm = within(form)
    const nameInput = editForm.getByLabelText('Navn') as HTMLInputElement
    const dateOfBirthInput = editForm.getByLabelText(
      'Fødselsdato',
    ) as HTMLInputElement
    expect(nameInput.readOnly).toBe(true)
    expect(nameInput.value).toBe(patient.name)
    expect(dateOfBirthInput.readOnly).toBe(true)
    expect(dateOfBirthInput.value).toBe(patient.dateOfBirth)

    fireEvent.submit(form)

    await waitFor(() => {
      expect(updatePatientConditions).toHaveBeenCalledWith(
        patient.id,
        ['condition-1'],
      )
    })
    expect(onPatientSaved).toHaveBeenCalledWith(patient, false)
  })
})
