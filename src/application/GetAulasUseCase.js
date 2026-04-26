import { AuthenticatedUseCase } from './AuthenticatedUseCase.js'
import { AulasParser } from '../adapters/parsers/AulasParser.js'

/**
 * Use Case: GetAulas
 * Retorna o conteúdo das aulas registradas no SIGA.
 */
export class GetAulasUseCase extends AuthenticatedUseCase {
  /**
   * @param {import('../domain/interfaces/ISigaGateway.js').ISigaGateway} sigaGateway
   * @param {import('../domain/interfaces/ISessionRepository.js').ISessionRepository} sessionRepository
   */
  constructor(sigaGateway, sessionRepository) {
    super(sessionRepository)
    this.sigaGateway = sigaGateway
  }

  /** @param {{ disciplina?: string }} params */
  async execute({ disciplina } = {}) {
    const session = await this.requireValidSession()
    const html = await this.sigaGateway.fetchSecao(session.cookie, 'MEUCURSO:DISCIPLINAS', session.token)
    const aulas = AulasParser.parse(html)

    if (disciplina) {
      return aulas.filter(a =>
        a.disciplina.toLowerCase().includes(disciplina.toLowerCase())
      )
    }

    return aulas
  }
}
