import * as cheerio from 'cheerio'
import { Nota } from '../../domain/entities/Nota.js'

/**
 * Parser: NotasParser
 * Extrai dados de notas do HTML retornado pelo SIGA.
 */
export class NotasParser {
  /**
   * @param {string} html
   * @returns {Nota[]}
   */
  static parse(html) {
    const $ = cheerio.load(html)
    const notas = []

    $('table tr').each((i, row) => {
      if (i === 0) return

      const cols = $(row).find('td')
      if (cols.length < 2) return

      const disciplina = $(cols[0]).text().trim()
      if (!disciplina) return

      const avaliacoes = []
      const mediaFinalText = $(cols[cols.length - 1]).text().trim()
      const mediaFinal = parseFloat(mediaFinalText.replace(',', '.')) || null

      // Colunas intermediárias = avaliações (N1, N2, etc.)
      for (let j = 1; j < cols.length - 1; j++) {
        const val = $(cols[j]).text().trim()
        avaliacoes.push({
          nome: `N${j}`,
          nota: val ? parseFloat(val.replace(',', '.')) : null,
        })
      }

      notas.push(new Nota({ disciplina, avaliacoes, mediaFinal }))
    })

    return notas
  }
}
