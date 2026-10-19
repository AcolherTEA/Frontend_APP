import { accountKindFor, useAuthUserStore, type AccountKind } from '../stores/useAuthUserStore'

/** Vazio = mesma origem do site (proxy /api do Vite e do nginx). No Android: endereço da API, ex. http://10.0.2.2:8080. */
const apiBase = String(import.meta.env.VITE_API_URL ?? '')

/**
 * Rotas abertas da API (SecurityConfig do Backend_Server). Vão sem Bearer: um token vencido ou
 * revogado faz o filtro da API responder 401 até nelas.
 */
const AUTH_PUBLIC_PATH_RE = /\/api\/v1\/(?:health|legal-terms\/|auth\/(?:register|login|consents|refresh|google\/))/
const REFRESH_PATH = '/api/v1/auth/refresh'

export interface ApiFetchError extends Error {
  data: Record<string, unknown>
  status: number
}

const cleanApiBase = apiBase.replace(/\/$/, '')

// Uma renovação por vez para cada conta.
const refreshing: Partial<Record<AccountKind, Promise<string>>> = {}

/** Renova o access token (vale 15 min) com o refresh token. Se a API recusar, a sessão local acaba. */
export function refreshSession(kind: AccountKind): Promise<string> {
  const authUserStore = useAuthUserStore.getState()
  const session = authUserStore[kind]
  if (!session) {
    return Promise.resolve('')
  }
  refreshing[kind] ??= fetch(`${cleanApiBase}${REFRESH_PATH}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: session.refresh_token })
  })
    .then(async (response) => {
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          authUserStore.clearSession(kind)
        }
        return ''
      }
      return authUserStore.setSessionFromResponse(kind, await response.json()).access_token
    })
    .finally(() => {
      delete refreshing[kind]
    })
  return refreshing[kind]
}

export const useCustomFetch = () => {
  return async <T>(url: string, options?: RequestInit): Promise<T> => {
    const finalUrl = `${cleanApiBase}${url}`

    // A sessão usada (família ou médico) é a do X-Client-Id da chamada.
    const headers = new Headers(options?.headers)
    const kind = accountKindFor(headers.get('X-Client-Id'))
    const authorized = kind !== null && !AUTH_PUBLIC_PATH_RE.test(url)

    const send = (accessToken?: string) => {
      if (accessToken) {
        headers.set('Authorization', `Bearer ${accessToken}`)
      }
      return fetch(finalUrl, { ...options, headers })
    }

    let response = await send(authorized ? useAuthUserStore.getState()[kind]?.access_token : undefined)

    // Token vencido: renova uma vez e repete a chamada.
    if (authorized && response.status === 401) {
      const accessToken = await refreshSession(kind)
      if (accessToken) {
        response = await send(accessToken)
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const message = errorData.detail || errorData.message || errorData.error || 'Erro na requisição'
      const customError = new Error(message) as ApiFetchError
      customError.data = errorData
      customError.status = response.status
      throw customError
    }

    const contentType = response.headers.get('content-type')

    const toResponse = <D>(data: D) =>
      ({
        data,
        status: response.status,
        headers: response.headers
      }) as T

    if (contentType && /application\/(?:vnd|octet-stream|pdf)/.test(contentType)) {
      return toResponse(await response.blob())
    }

    if (response.status === 204) {
      return toResponse({})
    }

    return toResponse(await response.json())
  }
}
