import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const authMocks = vi.hoisted(() => ({
  isAuthenticated: false,
  instance: {
    getActiveAccount: vi.fn(),
    getAllAccounts: vi.fn(),
    loginRedirect: vi.fn(),
    logoutRedirect: vi.fn(),
  },
}))

vi.mock('@azure/msal-react', () => ({
  useIsAuthenticated: () => authMocks.isAuthenticated,
  useMsal: () => ({ instance: authMocks.instance }),
}))

vi.mock('./auth/config', () => ({
  apiScope: 'api://patient-api/access_as_user',
}))

vi.mock('./pages/PatientListPage', () => ({
  default: () => <div>Pasientliste</div>,
}))

beforeEach(() => {
  authMocks.isAuthenticated = false
  authMocks.instance.getActiveAccount.mockReturnValue(null)
  authMocks.instance.getAllAccounts.mockReturnValue([])
  vi.clearAllMocks()
})

afterEach(cleanup)

describe('App authentication', () => {
  it('shows sign-in for unauthenticated users and requests the API scope', () => {
    render(<App />)

    expect(screen.getByText('Logg inn for å åpne pasientweb.')).toBeTruthy()
    expect(screen.queryByText('Pasientliste')).toBeNull()

    fireEvent.click(within(screen.getByRole('banner')).getByRole('button', { name: 'Logg inn' }))

    expect(authMocks.instance.loginRedirect).toHaveBeenCalledWith({
      scopes: ['api://patient-api/access_as_user'],
    })
  })

  it('shows the signed-in user and allows signing out', () => {
    authMocks.isAuthenticated = true
    authMocks.instance.getActiveAccount.mockReturnValue({
      name: 'Kari Nordmann',
      username: 'kari@example.com',
    })

    render(<App />)

    expect(screen.getByText('Hei, Kari Nordmann')).toBeTruthy()
    expect(screen.getByText('Pasientliste')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Logg ut' }))

    expect(authMocks.instance.logoutRedirect).toHaveBeenCalledOnce()
  })
})
