import { Session } from '../domain/entities/Session.js'

/**
 * Use Case: Authenticate
 *
 * Orquestra o fluxo de autenticação:
 * 1. Abre o browser via gateway
 * 2. Aguarda o login humano
 * 3. Persiste a sessão via repositório
 */
export class AuthenticateUseCase {
  /**
   * @param {import('../domain/interfaces/ISigaGateway.js').ISigaGateway} sigaGateway
   * @param {import('../domain/interfaces/ISessionRepository.js').ISessionRepository} sessionRepository
   */
  constructor(sigaGateway, sessionRepository) {
    this.sigaGateway = sigaGateway
    this.sessionRepository = sessionRepository
  }

  async execute() {
    const cookie = await this.sigaGateway.authenticate()

    const session = new Session({
      cookie,
      capturedAt: Date.now(),
    })

    await this.sessionRepository.save(session)

    return { success: true, message: 'Autenticado com sucesso. Sessão salva.' }
  }
}
