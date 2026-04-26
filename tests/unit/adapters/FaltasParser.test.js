import { FaltasParser } from '../../../src/adapters/parsers/FaltasParser.js'

describe('FaltasParser', () => {
  const makeHtml = (rows) => `
    <table>
      <tr><th>Disciplina</th><th>Faltas</th><th>Total Aulas</th></tr>
      ${rows
        .map(
          ([d, f, t]) => `<tr><td>${d}</td><td>${f}</td><td>${t}</td></tr>`
        )
        .join('')}
    </table>
  `

  test('parseia tabela com uma disciplina', () => {
    const html = makeHtml([['Algoritmos', '3', '20']])
    const result = FaltasParser.parse(html)

    expect(result).toHaveLength(1)
    expect(result[0].disciplina).toBe('Algoritmos')
    expect(result[0].faltas).toBe(3)
    expect(result[0].totalAulas).toBe(20)
  })

  test('parseia tabela com múltiplas disciplinas', () => {
    const html = makeHtml([
      ['Algoritmos', '3', '20'],
      ['Banco de Dados', '0', '18'],
      ['Redes', '7', '22'],
    ])
    const result = FaltasParser.parse(html)
    expect(result).toHaveLength(3)
  })

  test('retorna array vazio para HTML sem tabela', () => {
    const result = FaltasParser.parse('<div>sem dados</div>')
    expect(result).toHaveLength(0)
  })

  test('ignora linhas sem disciplina', () => {
    const html = `
      <table>
        <tr><td></td><td>0</td><td>20</td></tr>
      </table>
    `
    const result = FaltasParser.parse(html)
    expect(result).toHaveLength(0)
  })
})
