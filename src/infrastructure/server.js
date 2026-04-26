#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

import { PuppeteerSigaGateway } from '../adapters/gateways/PuppeteerSigaGateway.js'
import { FileSessionRepository } from '../adapters/repositories/FileSessionRepository.js'
import { registerTools } from '../adapters/mcp/tools.js'

/**
 * Entrypoint do MCP Server.
 * Monta o grafo de dependências (Composition Root) e inicia o servidor.
 *
 * Clean Architecture: este é o único lugar onde as implementações concretas
 * são instanciadas. Tudo mais depende de abstrações.
 */

// ── Composition Root ─────────────────────────────────────────────────────────
const sigaGateway = new PuppeteerSigaGateway()
const sessionRepository = new FileSessionRepository()

// ── MCP Server ───────────────────────────────────────────────────────────────
const server = new McpServer({
  name: 'siga-mcp',
  version: '0.1.0',
})

registerTools(server, { sigaGateway, sessionRepository })

// ── Transport ────────────────────────────────────────────────────────────────
const transport = new StdioServerTransport()
await server.connect(transport)

process.stderr.write('[SIGA MCP] Servidor iniciado via stdio.\n')
