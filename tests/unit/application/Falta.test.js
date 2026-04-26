import { Falta } from '../../../src/domain/entities/Falta.js'

describe('Falta', () => {
  test('calcula percentual de faltas corretamente', () => {
    const falta = new Falta({ disciplina: 'Matemática', faltas: 5, totalAulas: 20 })
    expect(falta.percentualFaltas()).toBe(25)
  })

  test('retorna 0% quando totalAulas é zero', () => {
    const falta = new Falta({ disciplina: 'Matemática', faltas: 0, totalAulas: 0 })
    expect(falta.percentualFaltas()).toBe(0)
  })

  test('estaEmRisco() retorna true com 75%+ do limite atingido', () => {
    // Limite padrão 25%, risco em >= 18.75%
    const falta = new Falta({ disciplina: 'Matemática', faltas: 4, totalAulas: 20 })
    expect(falta.estaEmRisco()).toBe(true)
  })

  test('estaEmRisco() retorna false abaixo do risco', () => {
    const falta = new Falta({ disciplina: 'Matemática', faltas: 1, totalAulas: 20 })
    expect(falta.estaEmRisco()).toBe(false)
  })

  test('foiReprovadoPorFalta() retorna true com 25%+ de faltas', () => {
    const falta = new Falta({ disciplina: 'Matemática', faltas: 5, totalAulas: 20 })
    expect(falta.foiReprovadoPorFalta()).toBe(true)
  })

  test('foiReprovadoPorFalta() retorna false abaixo do limite', () => {
    const falta = new Falta({ disciplina: 'Matemática', faltas: 4, totalAulas: 20 })
    expect(falta.foiReprovadoPorFalta()).toBe(false)
  })
})
