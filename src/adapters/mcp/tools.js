import { z } from 'zod'
import { AuthenticateUseCase } from '../../application/AuthenticateUseCase.js'
import { CheckSessionUseCase } from '../../application/CheckSessionUseCase.js'
import { GetFaltasUseCase } from '../../application/GetFaltasUseCase.js'
import { GetAulasUseCase } from '../../application/GetAulasUseCase.js'
import { GetDisciplinasUseCase } from '../../application/GetDisciplinasUseCase.js'
import { GetNotasUseCase } from '../../application/GetNotasUseCase.js'

/**
 * Registra todas as MCP tools no servidor.
 * Cada tool é apenas um adapter: recebe input MCP → chama use case → formata output.
 *
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 * @param {object} deps Dependências injetadas
 * @param {import('../../domain/interfaces/ISigaGateway.js').ISigaGateway} deps.sigaGateway
 * @param {import('../../domain/interfaces/ISessionRepository.js').ISessionRepository} deps.sessionRepository
 */
export function registerTools(server, { sigaGateway, sessionRepository }) {
  // ── authenticate ────────────────────────────────────────────────────────────
  server.tool(
    'authenticate',
    'Abre o browser para o usuário fazer login no SIGA via SSO do CPS. ' +
    'Deve ser chamada antes de qualquer outra tool. ' +
    'O usuário precisa completar o login manualmente na janela que será aberta.',
    {},
    async () => {
      const useCase = new AuthenticateUseCase(sigaGateway, sessionRepository)
      const result = await useCase.execute()
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      }
    }
  )

  // ── check_session ────────────────────────────────────────────────────────────
  server.tool(
    'check_session',
    'Verifica se há uma sessão ativa e quanto tempo resta antes de expirar.',
    {},
    async () => {
      const useCase = new CheckSessionUseCase(sessionRepository)
      const result = await useCase.execute()
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      }
    }
  )

  // ── get_faltas ───────────────────────────────────────────────────────────────
  server.tool(
    'get_faltas',
    'Retorna as faltas do aluno por disciplina, incluindo percentual e status de risco.',
    {},
    async () => {
      const useCase = new GetFaltasUseCase(sigaGateway, sessionRepository)
      const faltas = await useCase.execute()

      const resultado = faltas.map((f) => ({
        disciplina: f.disciplina,
        faltas: f.faltas,
        totalAulas: f.totalAulas,
        percentual: f.percentualFaltas().toFixed(1) + '%',
        emRisco: f.estaEmRisco(),
        reprovadoPorFalta: f.foiReprovadoPorFalta(),
      }))

      return {
        content: [{ type: 'text', text: JSON.stringify(resultado, null, 2) }],
      }
    }
  )

  // ── get_aulas ────────────────────────────────────────────────────────────────
  server.tool(
    'get_aulas',
    'Retorna o conteúdo das aulas registradas no SIGA. ' +
    'Pode filtrar por disciplina.',
    {
      disciplina: z
        .string()
        .optional()
        .describe('Filtro parcial pelo nome da disciplina (case-insensitive)'),
    },
    async ({ disciplina }) => {
      const useCase = new GetAulasUseCase(sigaGateway, sessionRepository)
      const aulas = await useCase.execute({ disciplina })
      return {
        content: [{ type: 'text', text: JSON.stringify(aulas, null, 2) }],
      }
    }
  )

  // ── get_disciplinas ──────────────────────────────────────────────────────────
  server.tool(
    'get_disciplinas',
    'Retorna a lista de disciplinas do aluno no SIGA. ' +
    'Pode filtrar por nome ou sigla.',
    {
      disciplina: z
        .string()
        .optional()
        .describe('Filtro parcial por nome/sigla da disciplina (case-insensitive)'),
    },
    async ({ disciplina }) => {
      const useCase = new GetDisciplinasUseCase(sigaGateway, sessionRepository)
      const disciplinas = await useCase.execute({ disciplina })
      return {
        content: [{ type: 'text', text: JSON.stringify(disciplinas, null, 2) }],
      }
    }
  )

  // ── get_notas ────────────────────────────────────────────────────────────────
  server.tool(
    'get_notas',
    'Retorna as notas do aluno por disciplina, incluindo média final e status de aprovação.',
    {},
    async () => {
      const useCase = new GetNotasUseCase(sigaGateway, sessionRepository)
      const notas = await useCase.execute()

      const resultado = notas.map((n) => ({
        disciplina: n.disciplina,
        avaliacoes: n.avaliacoes,
        mediaFinal: n.mediaFinal,
        aprovado: n.estaAprovado(),
      }))

      return {
        content: [{ type: 'text', text: JSON.stringify(resultado, null, 2) }],
      }
    }
  )
}
