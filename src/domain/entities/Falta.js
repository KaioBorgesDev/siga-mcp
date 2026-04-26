/**
 * Entidade de domínio: Falta
 */
export class Falta {
  /** @param {{ disciplina: string, faltas: number, totalAulas: number, limitePercentual?: number }} params */
  constructor({ disciplina, faltas, totalAulas, limitePercentual = 25 }) {
    this.disciplina = disciplina
    this.faltas = faltas
    this.totalAulas = totalAulas
    this.limitePercentual = limitePercentual
  }

  percentualFaltas() {
    if (this.totalAulas === 0) return 0
    return (this.faltas / this.totalAulas) * 100
  }

  estaEmRisco() {
    return this.percentualFaltas() >= this.limitePercentual * 0.75
  }

  foiReprovadoPorFalta() {
    return this.percentualFaltas() >= this.limitePercentual
  }
}
