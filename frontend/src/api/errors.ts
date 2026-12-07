const statusMessages: Record<number, string> = {
  400: 'Forespørselen kunne ikke valideres. Kontroller opplysningene og prøv igjen.',
  401: 'Innloggingen er utløpt eller ugyldig. Logg ut og inn igjen.',
  403: 'Du har ikke tilgang til å utføre denne handlingen.',
  404: 'Ressursen ble ikke funnet. Den kan være slettet eller endret.',
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
    this.name = 'ApiError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getValidationMessage(body: unknown): string | null {
  if (typeof body === 'string') {
    return body.trim() || null
  }

  if (!isRecord(body)) {
    return null
  }

  if (typeof body.detail === 'string' && body.detail.trim()) {
    return body.detail
  }

  if (isRecord(body.errors)) {
    const messages = Object.values(body.errors).flatMap((value) =>
      Array.isArray(value)
        ? value.filter((message): message is string => typeof message === 'string')
        : [],
    )
    if (messages.length > 0) {
      return messages.join(' ')
    }
  }

  return typeof body.title === 'string' ? body.title : null
}

async function readValidationMessage(response: Response): Promise<string | null> {
  const text = await response.text()
  if (!text.trim()) {
    return null
  }

  try {
    return getValidationMessage(JSON.parse(text))
  } catch {
    return text
  }
}

export async function createApiError(response: Response): Promise<ApiError> {
  const message =
    response.status === 400
      ? (await readValidationMessage(response)) ?? statusMessages[400]
      : (statusMessages[response.status] ??
        `API-forespørselen feilet med status ${response.status}.`)

  return new ApiError(response.status, message)
}
