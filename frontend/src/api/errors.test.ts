import { describe, expect, it } from 'vitest'
import { createApiError } from './errors'

describe('createApiError', () => {
  it.each([
    [401, 'Innloggingen er utløpt eller ugyldig. Logg ut og inn igjen.'],
    [403, 'Du har ikke tilgang til å utføre denne handlingen.'],
    [404, 'Ressursen ble ikke funnet. Den kan være slettet eller endret.'],
  ])('maps HTTP %i to a helpful message', async (status, message) => {
    const error = await createApiError(new Response(null, { status }))

    expect(error.status).toBe(status)
    expect(error.message).toBe(message)
  })

  it('shows a validation message returned as a string for HTTP 400', async () => {
    const error = await createApiError(
      new Response(JSON.stringify('One or more condition IDs do not exist.'), {
        status: 400,
      }),
    )

    expect(error.status).toBe(400)
    expect(error.message).toBe('One or more condition IDs do not exist.')
  })

  it('shows model validation errors returned as ProblemDetails for HTTP 400', async () => {
    const error = await createApiError(
      new Response(
        JSON.stringify({ errors: { Name: ['Name is required.'] } }),
        { status: 400 },
      ),
    )

    expect(error.message).toBe('Name is required.')
  })

  it('uses a generic message for unexpected statuses', async () => {
    const error = await createApiError(new Response(null, { status: 500 }))

    expect(error.message).toBe('API-forespørselen feilet med status 500.')
  })
})
