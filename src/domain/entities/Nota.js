/**
 * Entidade de domínio: Nota
 */
export class Nota {
  /** @param {{ disciplina: string, avaliacoes: Array<{ nome: string, nota: number|null }>, mediaFinal: number|null }} params */
  constructor({ disciplina, avaliacoes, mediaFinal }) {
    this.disciplina = disciplina
    this.avaliacoes = avaliacoes
    this.mediaFinal = mediaFinal
  }

  estaAprovado(notaMinima = 6) {
    return this.mediaFinal !== null && this.mediaFinal >= notaMinima
  }
}
