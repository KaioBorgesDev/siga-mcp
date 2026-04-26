/**
 * Interface: ISessionRepository
 * Contrato que qualquer implementação de persistência de sessão deve seguir.
 * O domínio depende desta abstração — nunca da implementação concreta.
 */
export class ISessionRepository {
  /** @returns {Promise<import('../entities/Session.js').Session | null>} */
  async load() {
    throw new Error('ISessionRepository.load() não implementado')
  }

  /** @param {import('../entities/Session.js').Session} session */
  async save(session) {
    throw new Error('ISessionRepository.save() não implementado')
  }

  async clear() {
    throw new Error('ISessionRepository.clear() não implementado')
  }
}
