import { AuthenticatedUseCase } from './AuthenticatedUseCase.js'

/**
 * Use Case: CheckSession
 * Verifica o estado da sessão atual sem fazer scraping.
 */
export class CheckSessionUseCase extends AuthenticatedUseCase {
  async execute() {
    const session = await this.sessionRepository.load()

    if (!session) {
      return { authenticated: false, reason: 'Nenhuma sessão salva.' }
    }

    if (session.isExpired()) {
      return { authenticated: false, reason: 'Sessão expirada.' }
    }

    const capturedAtDate = new Date(session.capturedAt).toLocaleString('pt-BR')
    return {
      authenticated: true,
      capturedAt: capturedAtDate,
      expiresInMinutes: Math.round(
        (session.expiresInMs - (Date.now() - session.capturedAt)) / 60000
      ),
    }
  }
}
