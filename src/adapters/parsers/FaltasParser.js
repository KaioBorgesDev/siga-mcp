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

    const cards = $('.uc_appcard')
    if (cards.length > 0) {
      cards.each((_, card) => {
        const disciplinaCodigo = $(card)
          .find('.uc_appcard-titlecontainer')
          .contents()
          .filter((_, node) => node.type === 'text')
          .text()
          .trim()

        const disciplinaNome = $(card).find('.uc_appcard-title').first().text().trim()
        const disciplina = [disciplinaCodigo, disciplinaNome].filter(Boolean).join(' - ')

        let totalAulas = 0
        let faltasNum = 0

        $(card)
          .find('.uc_flex-r')
          .each((_, row) => {
            const label = $(row).find('.uc_applabel').text().trim().toLowerCase()
            const valueText = $(row).find('.uc_apptext').text().replace(/\s+/g, ' ').trim()
            const numeric = parseFloat(valueText.replace(',', '.')) || 0

            if (label.includes('aulas')) {
              totalAulas = Math.round(numeric)
            } else if (label.includes('ausencia') || label.includes('ausência')) {
              faltasNum = Math.round(numeric)
            }
          })

        if (disciplina) {
          faltas.push(new Falta({ disciplina, faltas: faltasNum, totalAulas }))
        }
      })

      return faltas
    }

    // Fallback para formato antigo em tabela
    $('table tr').each((i, row) => {
      if (i === 0) return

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
