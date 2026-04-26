import * as cheerio from 'cheerio'
import { Falta } from '../../domain/entities/Falta.js'

/**
 * Parser: FaltasParser
 * Extrai dados de faltas do HTML retornado pelo SIGA.
 *
 * NOTA: Os seletores abaixo são pontos de ajuste — inspecione o HTML real
 * da seção MEUCURSO:FALTAS e atualize conforme necessário.
 */
export class FaltasParser {
  /**
   * @param {string} html
   * @returns {Falta[]}
   */
  static parse(html) {
    const $ = cheerio.load(html)
    const faltas = []

    // Ajuste o seletor para a tabela real de faltas do SIGA
    $('table tr').each((i, row) => {
      if (i === 0) return // ignora cabeçalho

      const cols = $(row).find('td')
      if (cols.length < 3) return

      const disciplina = $(cols[0]).text().trim()
      const faltasNum = parseInt($(cols[1]).text().trim(), 10) || 0
      const totalAulas = parseInt($(cols[2]).text().trim(), 10) || 0

      if (disciplina) {
        faltas.push(new Falta({ disciplina, faltas: faltasNum, totalAulas }))
      }
    })

    return faltas
  }
}
