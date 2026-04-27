#!/usr/bin/env node
import { spawn } from 'child_process'
import readline from 'readline'

// Inicia o servidor como child process
const server = spawn('node', ['src/infrastructure/server.js'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  cwd: process.cwd(),
})

let messageId = 1
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

// Captura stderr do servidor (logs)
server.stderr.on('data', (data) => {
  console.error(`[SERVER LOG] ${data}`)
})

// Captura stdout do servidor (respostas MCP)
server.stdout.on('data', (data) => {
  console.log(`[SERVER RESPONSE] ${data}`)
})

// Inicializa automaticamente
const initMessage = {
  jsonrpc: '2.0',
  id: messageId++,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'test-client', version: '1.0.0' },
  },
}

server.stdin.write(JSON.stringify(initMessage) + '\n')

// Envia notificação de initialized
const initializedMessage = {
  jsonrpc: '2.0',
  method: 'notifications/initialized',
  params: {},
}
server.stdin.write(JSON.stringify(initializedMessage) + '\n')

// Lista as tools disponíveis
const listToolsMessage = {
  jsonrpc: '2.0',
  id: messageId++,
  method: 'tools/list',
  params: {},
}
server.stdin.write(JSON.stringify(listToolsMessage) + '\n')

// CLI interativo
console.log(
  'Conectado ao servidor SIGA MCP. Digite comandos:\n' +
  '  authenticate        - faz login\n' +
  '  check_session       - verifica sessão\n' +
  '  get_faltas          - pega faltas\n' +
  '  get_aulas           - pega aulas\n' +
  '  get_disciplinas     - pega disciplinas\n' +
  '  get_notas           - pega notas\n' +
  '  quit                - sai\n'
)

rl.on('line', (input) => {
  const cmd = input.trim().toLowerCase()

  if (cmd === 'quit') {
    server.kill()
    rl.close()
    process.exit(0)
  }

  if (cmd === 'authenticate') {
    const msg = {
      jsonrpc: '2.0',
      id: messageId++,
      method: 'tools/call',
      params: { name: 'authenticate', arguments: {} },
    }
    console.log(`[CLIENT] Enviando: ${JSON.stringify(msg)}`)
    server.stdin.write(JSON.stringify(msg) + '\n')
  } else if (cmd === 'check_session') {
    const msg = {
      jsonrpc: '2.0',
      id: messageId++,
      method: 'tools/call',
      params: { name: 'check_session', arguments: {} },
    }
    console.log(`[CLIENT] Enviando: ${JSON.stringify(msg)}`)
    server.stdin.write(JSON.stringify(msg) + '\n')
  } else if (cmd === 'get_faltas') {
    const msg = {
      jsonrpc: '2.0',
      id: messageId++,
      method: 'tools/call',
      params: { name: 'get_faltas', arguments: {} },
    }
    console.log(`[CLIENT] Enviando: ${JSON.stringify(msg)}`)
    server.stdin.write(JSON.stringify(msg) + '\n')
  } else if (cmd === 'get_aulas') {
    const msg = {
      jsonrpc: '2.0',
      id: messageId++,
      method: 'tools/call',
      params: { name: 'get_aulas', arguments: {} },
    }
    console.log(`[CLIENT] Enviando: ${JSON.stringify(msg)}`)
    server.stdin.write(JSON.stringify(msg) + '\n')
  } else if (cmd === 'get_disciplinas') {
    const msg = {
      jsonrpc: '2.0',
      id: messageId++,
      method: 'tools/call',
      params: { name: 'get_disciplinas', arguments: {} },
    }
    console.log(`[CLIENT] Enviando: ${JSON.stringify(msg)}`)
    server.stdin.write(JSON.stringify(msg) + '\n')
  } else if (cmd === 'get_notas') {
    const msg = {
      jsonrpc: '2.0',
      id: messageId++,
      method: 'tools/call',
      params: { name: 'get_notas', arguments: {} },
    }
    console.log(`[CLIENT] Enviando: ${JSON.stringify(msg)}`)
    server.stdin.write(JSON.stringify(msg) + '\n')
  } else if (cmd) {
    console.log('Comando desconhecido. Tente: authenticate, check_session, get_faltas, get_aulas, get_disciplinas, get_notas, quit')
  }

  rl.prompt()
})

rl.setPrompt('> ')
rl.prompt()

server.on('exit', () => {
  console.log('\nServidor encerrou.')
  rl.close()
  process.exit(0)
})
