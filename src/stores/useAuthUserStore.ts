import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthTokensResponse, UserSummary } from '../api/generated/models'

/** Família (app) e médico (painel) são contas separadas na API, cada uma com seu X-Client-Id. */
export type AccountKind = 'caregiver' | 'physician'
export const CLIENT_IDS = { caregiver: 'mobile-caregiver', physician: 'web-physician' } as const satisfies Record<AccountKind, string>
export const accountKindFor = (clientId: string | null): AccountKind | null =>
  clientId === CLIENT_IDS.caregiver ? 'caregiver' : clientId === CLIENT_IDS.physician ? 'physician' : null

export interface AuthSession {
  access_token: string
  refresh_token: string
  /** Quando o access token vence (ms desde 1970). */
  expires_at: number
  user: UserSummary
}

interface AuthUserState {
  caregiver: AuthSession | null
  physician: AuthSession | null
  setSessionFromResponse: (kind: AccountKind, data: AuthTokensResponse) => AuthSession
  clearSession: (kind: AccountKind) => void
}

export const useAuthUserStore = create<AuthUserState>()(
  persist(
    (set) => ({
      caregiver: null,
      physician: null,
      setSessionFromResponse: (kind, data) => {
        const session: AuthSession = {
          access_token: data.accessToken ?? '',
          refresh_token: data.refreshToken ?? '',
          expires_at: Date.now() + (data.expiresIn ?? 0) * 1000,
          user: data.user ?? {}
        }
        set({ [kind]: session })
        return session
      },
      clearSession: (kind) => set({ [kind]: null })
    }),
    {
      name: 'acolher-auth',
      partialize: ({ caregiver, physician }) => ({ caregiver, physician })
    }
  )
)
