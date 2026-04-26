import * as cheerio from 'cheerio'
import { Aula } from '../../domain/entities/Aula.js'

/**
 * Parser: AulasParser
 * Extrai dados de aulas do HTML retornado pelo SIGA.
 *
 * NOTA: Inspecione o HTML real da seção MEUCURSO:DISCIPLINAS
 * e ajuste os seletores conforme a estrutura real do GeneXus.
 */
export class AulasParser {
  /**
   * @param {string} html
   * @returns {Aula[]}
   */
  static parse(html) {
    const $ = cheerio.load(html)
    const aulas = []

    $('table tr').each((i, row) => {
      if (i === 0) return // ignora cabeçalho

      const cols = $(row).find('td')
      if (cols.length < 3) return

      const disciplina = $(cols[0]).text().trim()
      const data = $(cols[1]).text().trim()
      const conteudo = $(cols[2]).text().trim()
      const professor = cols[3] ? $(cols[3]).text().trim() : ''

      if (disciplina && data) {
        aulas.push(new Aula({ disciplina, data, conteudo, professor }))
      }
    })

    return aulas
  }
}
