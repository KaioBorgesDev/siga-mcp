import * as cheerio from 'cheerio'

function getDisciplinasFromGeneXusJson(json) {
  const fromDirect = json?.disciplinas
  if (Array.isArray(fromDirect)) return fromDirect

  const fromMatrCurr = json?.W0012vACD_MATRICULACORRENTESDT?.disciplinas
  if (Array.isArray(fromMatrCurr)) return fromMatrCurr

  const fromValues = json?.gxValues?.W0012vACD_MATRICULACORRENTESDT?.disciplinas
  if (Array.isArray(fromValues)) return fromValues

  const fromHiddens = json?.gxHiddens?.W0012vACD_MATRICULACORRENTESDT
  if (typeof fromHiddens === 'string' && fromHiddens.trim()) {
    try {
      const hiddenJson = JSON.parse(fromHiddens)
      const fromHiddenParsed = hiddenJson?.disciplinas
      if (Array.isArray(fromHiddenParsed)) return fromHiddenParsed
    } catch {
      return null
    }
  }

  return null
}

function normalizeDisciplina(disciplina) {
  const sigla = (disciplina?.ACD_DisciplinaSigla || '').trim()
  const nome = (disciplina?.ACD_DisciplinaNome || '').trim()
  const professor = (disciplina?.ACD_ProfessorNome || '').trim()

  return {
    numeroDisciplina: disciplina?.ACD_EstruturaCurricularId ?? null,
    turmaId: disciplina?.ACD_TurmaId ?? null,
    turma: (disciplina?.ACD_TurmaLetra || '').trim(),
    sigla,
    nome,
    professor,
    situacao: (disciplina?.GER_TipoMatriculaSituacaoDescricao || '').trim(),
    observacao: (disciplina?.GER_TipoObservacaoHistoricoDescricao || '').trim(),
    disciplina: [sigla, nome].filter(Boolean).join(' - '),
    raw: disciplina,
  }
}

/**
 * Parser: DisciplinasParser
 * Extrai lista de disciplinas do payload retornado pelo SIGA.
 */
export class DisciplinasParser {
  /**
   * @param {string} payload
   * @returns {Array<{
   * numeroDisciplina: number|null,
   * turmaId: number|null,
   * turma: string,
   * sigla: string,
   * nome: string,
   * professor: string,
   * situacao: string,
   * observacao: string,
   * disciplina: string,
   * raw: Record<string, unknown>
   * }>}
   */
  static parse(payload) {
    if (!payload || typeof payload !== 'string') return []

    try {
      const json = JSON.parse(payload)
      const disciplinas = getDisciplinasFromGeneXusJson(json)
      if (Array.isArray(disciplinas)) {
        return disciplinas.map(normalizeDisciplina)
      }
    } catch {
      // Não é JSON, então tenta parsear como HTML.
    }

    const $ = cheerio.load(payload)
    const disciplinas = []
    const seen = new Set()

    const pushDisciplina = ({ sigla, nome, professor = '' }) => {
      const normalizedSigla = (sigla || '').trim()
      const normalizedNome = (nome || '').trim()
      const normalizedProfessor = (professor || '').replace(/^Docente:\s*/i, '').trim()
      const key = `${normalizedSigla}::${normalizedNome}`.toLowerCase()

      if (!normalizedSigla && !normalizedNome) return
      if (seen.has(key)) return

      seen.add(key)
      disciplinas.push({
        numeroDisciplina: null,
        turmaId: null,
        turma: '',
        sigla: normalizedSigla,
        nome: normalizedNome,
        professor: normalizedProfessor,
        situacao: '',
        observacao: '',
        disciplina: [normalizedSigla, normalizedNome].filter(Boolean).join(' - '),
        raw: {},
      })
    }

    $('.uc_appcard').each((_, card) => {
      const sigla = $(card)
        .find('.uc_appcard-titlecontainer')
        .contents()
        .filter((__, node) => node.type === 'text')
        .text()
        .trim()

      const nome = $(card).find('.uc_appcard-title').first().text().trim()
      const professor = $(card).find('p').first().text().trim()
      pushDisciplina({ sigla, nome, professor })
    })

    if (disciplinas.length > 0) {
      return disciplinas
    }

    $('table tr').each((i, row) => {
      if (i === 0) return

      const cols = $(row).find('td')
      if (cols.length === 0) return

      const sigla = $(cols[0]).text().trim()
      const nome = cols[1] ? $(cols[1]).text().trim() : ''
      const professor = cols[2] ? $(cols[2]).text().trim() : ''
      pushDisciplina({ sigla, nome, professor })
    })

    return disciplinas
  }
}