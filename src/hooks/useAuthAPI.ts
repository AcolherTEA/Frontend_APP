import { useAcceptConsentAndLogin, useCompleteGoogleLogin, useGetGoogleAuthorizeUrlHook, useLogin, useLogoutHook, useRegister } from '../api/generated/autenticacao'
import type { ApiError, ConsentRequiredResponse, LegalTermVersionResponse } from '../api/generated/models'
import { LoginBody } from '../api/generated/zod/autenticacao'
import { refreshSession, type ApiFetchError } from '../api/custom-fetcher'
import { CLIENT_IDS, useAuthUserStore, type AccountKind } from '../stores/useAuthUserStore'

export interface CaregiverSignup {
  fullName: string
  cpf: string
  email: string
  password: string
  phone?: string
}

export interface PhysicianSignup extends CaregiverSignup {
  crm: string
  crmState: string
  specialty?: string
}

/** Corpo de erro da API: ApiError (código em details[0]) ou o 403 de consentimento (code + requiredTerms). */
type AuthErrorBody = ApiError & ConsentRequiredResponse

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'E-mail ou senha incorretos.',
  EMAIL_ALREADY_REGISTERED: 'Já existe uma conta com este e-mail.',
  CPF_ALREADY_REGISTERED: 'Já existe uma conta com este CPF.',
  INVALID_CPF: 'CPF inválido. Confira os números.',
  RATE_LIMITED: 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.',
  ACCOUNT_INACTIVE: 'Esta conta não está ativa.',
  CONSENT_REQUIRED: 'Para continuar, é preciso aceitar o termo de privacidade atualizado.',
  CONSENT_REQUIRED_ON_REGISTER: 'Para criar a conta, aceite o termo de privacidade (LGPD).',
  CONSENT_REFUSED: 'Sem aceitar o termo de privacidade não é possível entrar.',
  ACCOUNT_NOT_REGISTERED: 'Não há conta com este Google. Crie a conta com CPF primeiro.',
  CLIENT_ACCOUNT_MISMATCH: 'Esta conta é de outro tipo de acesso (família ou profissional).',
  INVALID_GOOGLE_TICKET: 'O login com Google expirou. Tente de novo.',
  INVALID_OAUTH_STATE: 'O login com Google expirou. Tente de novo.',
  GOOGLE_OAUTH_DENIED: 'Login com Google cancelado.',
  SESSION_INACTIVE: 'Sua sessão terminou. Entre de novo.'
}
const FIELD_NAMES: Record<string, string> = {
  fullName: 'nome',
  cpf: 'CPF',
  email: 'e-mail',
  password: 'senha (8 caracteres ou mais)',
  phone: 'telefone',
  crm: 'CRM',
  crmState: 'UF do CRM',
  specialty: 'especialidade',
  termsAccepted: 'termo de privacidade'
}
const GENERIC_ERROR = 'Não deu certo. Tente de novo.'

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code = '',
    readonly terms: LegalTermVersionResponse[] = []
  ) {
    super(message)
  }
}

export const authErrorText = (error: unknown) => (error instanceof Error ? error.message : GENERIC_ERROR)
export const authErrorForCode = (code: string) => ERROR_MESSAGES[code] ?? GENERIC_ERROR
/** Regras de e-mail e senha do contrato (LoginBody gerado pelo Orval a partir do backend). */
export const credentialsAreValid = (email: string, password: string) => LoginBody.safeParse({ email: email.trim(), password }).success

function normalizeAuthError(error: unknown): AuthApiError {
  if (error instanceof AuthApiError) {
    return error
  }
  // fetch rejeita com TypeError quando não alcança o servidor.
  if (error instanceof TypeError) {
    return new AuthApiError('Não foi possível falar com o servidor. Confira a conexão e se a API está rodando.', 0, 'NETWORK')
  }
  const { status = 0, data } = error as Partial<ApiFetchError>
  const body = (data ?? {}) as AuthErrorBody
  const details = body.details ?? []
  const code = body.code ?? (details.length === 1 && /^[A-Z_]+$/.test(details[0]) ? details[0] : '')

  if (code === 'CONSENT_REQUIRED') {
    return new AuthApiError(ERROR_MESSAGES.CONSENT_REQUIRED, status, code, body.requiredTerms ?? [])
  }
  if (ERROR_MESSAGES[code]) {
    return new AuthApiError(ERROR_MESSAGES[code], status, code)
  }
  if (body.message === 'Validation failed') {
    const fields = [...new Set(details.map((detail) => FIELD_NAMES[detail.split(':')[0]] ?? detail.split(':')[0]))]
    return new AuthApiError(`Confira: ${fields.join(', ')}.`, status, 'VALIDATION')
  }
  if (body.error?.includes('not configured')) {
    return new AuthApiError('O login com Google ainda não foi configurado no servidor.', status, 'GOOGLE_NOT_CONFIGURED')
  }
  if (status >= 500) {
    return new AuthApiError('O servidor teve um problema. Tente de novo em instantes.', status, code)
  }
  return new AuthApiError(body.message || GENERIC_ERROR, status, code)
}

async function withAuthErrors<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (error) {
    throw normalizeAuthError(error)
  }
}

const clientHeaders = (kind: AccountKind) => ({ 'X-Client-Id': CLIENT_IDS[kind] })

export function useAuthAPI() {
  const { setSessionFromResponse, clearSession } = useAuthUserStore.getState()
  const loginMutation = useLogin()
  const registerMutation = useRegister()
  const acceptConsentMutation = useAcceptConsentAndLogin()
  const completeGoogleMutation = useCompleteGoogleLogin()
  const logout = useLogoutHook()
  const getGoogleAuthorizeUrl = useGetGoogleAuthorizeUrlHook()

  const signIn = (kind: AccountKind, email: string, password: string) =>
    withAuthErrors(async () => {
      const response = await loginMutation.mutateAsync({ data: { email: email.trim(), password }, headers: clientHeaders(kind) })
      return setSessionFromResponse(kind, response.data)
    })

  /** Aceita os termos pendentes (um por chamada); a última chamada já devolve a sessão. */
  const acceptTermsAndSignIn = (kind: AccountKind, email: string, password: string, terms: LegalTermVersionResponse[]) =>
    withAuthErrors(async () => {
      for (const [index, term] of terms.entries()) {
        try {
          const response = await acceptConsentMutation.mutateAsync({
            data: { email: email.trim(), password, termVersionId: term.termVersionId ?? '', accepted: true },
            headers: clientHeaders(kind)
          })
          return setSessionFromResponse(kind, response.data)
        } catch (error) {
          const normalized = normalizeAuthError(error)
          if (normalized.code !== 'CONSENT_REQUIRED' || index === terms.length - 1) {
            throw normalized
          }
        }
      }
      throw new AuthApiError(ERROR_MESSAGES.CONSENT_REQUIRED, 403, 'CONSENT_REQUIRED')
    })

  const registerCaregiver = (data: CaregiverSignup, acceptedTerms: LegalTermVersionResponse[]) =>
    withAuthErrors(async () => {
      const response = await registerMutation.mutateAsync({
        data: {
          role: 'CAREGIVER',
          ...data,
          email: data.email.trim(),
          phone: data.phone?.trim() || undefined,
          termAcceptances: acceptedTerms.length ? Object.fromEntries(acceptedTerms.map((term) => [term.termCode ?? '', true])) : { LGPD: true },
          termsAccepted: true
        },
        headers: clientHeaders('caregiver')
      })
      return setSessionFromResponse('caregiver', response.data)
    })

  const registerPhysician = (data: PhysicianSignup) =>
    withAuthErrors(async () => {
      const response = await registerMutation.mutateAsync({
        data: {
          role: 'PHYSICIAN',
          ...data,
          email: data.email.trim(),
          phone: data.phone?.trim() || undefined,
          crmState: data.crmState.toUpperCase(),
          specialty: data.specialty?.trim() || undefined
        },
        headers: clientHeaders('physician')
      })
      return setSessionFromResponse('physician', response.data)
    })

  /** Revoga a sessão na API; a sessão local acaba mesmo se o servidor não responder. */
  const signOut = async (kind: AccountKind) => {
    try {
      if (useAuthUserStore.getState()[kind]) {
        await logout({ headers: clientHeaders(kind) })
      }
    } catch {
      // segue para limpar a sessão local
    } finally {
      clearSession(kind)
    }
  }

  /** Google: a API devolve a URL de consentimento e, na volta, o site recebe ?ticket= (ou ?error=). */
  const googleSignInUrl = (kind: AccountKind) =>
    withAuthErrors(async () => (await getGoogleAuthorizeUrl(clientHeaders(kind), { platform: 'web', state: kind })).data.url ?? '')

  const completeGoogleSignIn = (ticket: string) =>
    withAuthErrors(async () => {
      const { data } = await completeGoogleMutation.mutateAsync({ data: { ticket } })
      const kind: AccountKind = data.user?.accountType === 'PHYSICIAN' ? 'physician' : 'caregiver'
      return { kind, session: setSessionFromResponse(kind, data) }
    })

  /** Ao abrir o app: renova a sessão vencida. Sem rede, mantém a sessão; se a API recusar, ela acaba. */
  const checkSession = async (kind: AccountKind) => {
    const session = useAuthUserStore.getState()[kind]
    if (session && session.expires_at - Date.now() < 30_000) {
      await refreshSession(kind).catch(() => '')
    }
  }

  return { signIn, acceptTermsAndSignIn, registerCaregiver, registerPhysician, signOut, googleSignInUrl, completeGoogleSignIn, checkSession }
}
