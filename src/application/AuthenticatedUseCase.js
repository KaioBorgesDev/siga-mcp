/**
 * Classe base para use cases que requerem sessão válida.
 * Centraliza a lógica de verificação de autenticação.
 */
export class AuthenticatedUseCase {
  /**
   * @param {import('../domain/interfaces/ISessionRepository.js').ISessionRepository} sessionRepository
   */
  constructor(sessionRepository) {
    this.sessionRepository = sessionRepository
  }

  /**
   * Carrega e valida a sessão. Lança erro se inválida.
   * @returns {Promise<import('../domain/entities/Session.js').Session>}
   */
  async requireValidSession() {
    const session = await this.sessionRepository.load()

    if (!session) {
      throw new Error(
        'Nenhuma sessão encontrada. Execute a tool "authenticate" primeiro.'
      )
    }

    if (!session.isValid()) {
      throw new Error(
        'Sessão expirada. Execute a tool "authenticate" novamente.'
      )
    }

    return session
  }
}
