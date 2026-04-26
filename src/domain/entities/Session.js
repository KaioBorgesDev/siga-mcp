/**
 * Entidade de domínio: Session
 * Representa a sessão autenticada no SIGA.
 * Zero dependências externas.
 */
export class Session {
  /** @param {{ cookie: string, capturedAt: number, expiresInMs?: number }} params */
  constructor({ cookie, capturedAt, expiresInMs = 2 * 60 * 60 * 1000 }) {
    if (!cookie) throw new Error('Session: cookie é obrigatório')
    if (!capturedAt) throw new Error('Session: capturedAt é obrigatório')

    this.cookie = cookie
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
      capturedAt: this.capturedAt,
      expiresInMs: this.expiresInMs,
    }
  }

  static fromJSON(json) {
    return new Session(json)
  }
}
