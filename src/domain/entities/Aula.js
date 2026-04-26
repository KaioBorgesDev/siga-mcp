/**
 * Entidade de domínio: Aula
 */
export class Aula {
  /** @param {{ disciplina: string, data: string, conteudo: string, professor?: string }} params */
  constructor({ disciplina, data, conteudo, professor = '' }) {
    this.disciplina = disciplina
    this.data = data
    this.conteudo = conteudo
    this.professor = professor
  }
}
