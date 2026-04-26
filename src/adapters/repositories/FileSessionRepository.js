import { readFile, writeFile, unlink } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Session } from '../../domain/entities/Session.js'
import { ISessionRepository } from '../../domain/interfaces/ISessionRepository.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SESSION_PATH = join(__dirname, '../../../.session/cookies.json')

/**
 * Implementação concreta de ISessionRepository.
 * Persiste a sessão em um arquivo JSON local.
 */
export class FileSessionRepository extends ISessionRepository {
  constructor(filePath = SESSION_PATH) {
    super()
    this.filePath = filePath
  }

  async load() {
    try {
      const raw = await readFile(this.filePath, 'utf-8')
      const json = JSON.parse(raw)
      return Session.fromJSON(json)
    } catch {
      return null
    }
  }

  async save(session) {
    await writeFile(this.filePath, JSON.stringify(session.toJSON(), null, 2), 'utf-8')
  }

  async clear() {
    try {
      await unlink(this.filePath)
    } catch {
      // Arquivo não existia — tudo bem
    }
  }
}
