/**
 * Entidade de domínio: Session
 * Representa a sessão autenticada no SIGA.
 * Zero dependências externas.
 */
export class Session {
  /** @param {{ cookie: string, token: string, capturedAt: number, expiresInMs?: number }} params */
  constructor({ cookie, token, capturedAt, expiresInMs = 2 * 60 * 60 * 1000 }) {
    if (!cookie) throw new Error('Session: cookie é obrigatório')
    if (!token) throw new Error('Session: token é obrigatório')
    if (!capturedAt) throw new Error('Session: capturedAt é obrigatório')

    this.cookie = cookie
    this.token = token
    this.capturedAt = capturedAt
    this.expiresInMs = expiresInMs
  }

  isExpired() {
    return Date.now() - this.capturedAt > this.expiresInMs
  }

  isValid() {
    return !!this.cookie && !this.isExpired()
  }

  toJSON() {
    return {
      cookie: this.cookie,
      token: this.token,
      capturedAt: this.capturedAt,
      expiresInMs: this.expiresInMs,
    }
  }

  static fromJSON(json) {
    return new Session(json)
  }
}
