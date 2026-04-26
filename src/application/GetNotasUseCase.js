import { AuthenticatedUseCase } from './AuthenticatedUseCase.js'
import { NotasParser } from '../adapters/parsers/NotasParser.js'

/**
 * Use Case: GetNotas
 * Retorna as notas do aluno por disciplina.
 */
export class GetNotasUseCase extends AuthenticatedUseCase {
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
    const html = await this.sigaGateway.fetchSecao(session.cookie, 'MEUCURSO:NOTAS', session.token)
    return NotasParser.parse(html)
  }
}
