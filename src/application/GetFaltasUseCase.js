import { AuthenticatedUseCase } from './AuthenticatedUseCase.js'
import { FaltasParser } from '../adapters/parsers/FaltasParser.js'

/**
 * Use Case: GetFaltas
 * Retorna as faltas do aluno por disciplina.
 */
export class GetFaltasUseCase extends AuthenticatedUseCase {
  /**
   * @param {import('../domain/interfaces/ISigaGateway.js').ISigaGateway} sigaGateway
   * @param {import('../domain/interfaces/ISessionRepository.js').ISessionRepository} sessionRepository
   */
  constructor(sigaGateway, sessionRepository) {
    super(sessionRepository)
    this.sigaGateway = sigaGateway
  }

  async execute() {
    const session = await this.requireValidSession()
    const html = await this.sigaGateway.fetchSecao(session.cookie, 'MEUCURSO:FALTAS', session.token)
    const faltas = FaltasParser.parse(html)
    return faltas
  }
}
