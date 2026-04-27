import { AuthenticatedUseCase } from './AuthenticatedUseCase.js'
import { DisciplinasParser } from '../adapters/parsers/DisciplinasParser.js'

/**
 * Use Case: GetDisciplinas
 * Retorna as disciplinas do aluno.
 */
export class GetDisciplinasUseCase extends AuthenticatedUseCase {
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
    const payload = await this.sigaGateway.fetchSecao(session.cookie, 'MEUCURSO:DISCIPLINAS', session.token)
    const disciplinas = DisciplinasParser.parse(payload)

    if (disciplina) {
      const filtro = disciplina.toLowerCase()
      return disciplinas.filter((d) =>
        d.disciplina.toLowerCase().includes(filtro) ||
        d.nome.toLowerCase().includes(filtro) ||
        d.sigla.toLowerCase().includes(filtro)
      )
    }

    return disciplinas
  }
}