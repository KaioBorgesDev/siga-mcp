import { Session } from '../../../src/domain/entities/Session.js'

describe('Session', () => {
  const validParams = {
    cookie: 'ASP.NET_SessionId=abc123',
    capturedAt: Date.now(),
  }

  test('cria sessão com dados válidos', () => {
    const session = new Session(validParams)
    expect(session.cookie).toBe(validParams.cookie)
    expect(session.capturedAt).toBe(validParams.capturedAt)
  })

  test('lança erro se cookie não fornecido', () => {
    expect(() => new Session({ ...validParams, cookie: '' })).toThrow(
      'cookie é obrigatório'
    )
  })

  test('lança erro se capturedAt não fornecido', () => {
    expect(() => new Session({ ...validParams, capturedAt: 0 })).toThrow(
      'capturedAt é obrigatório'
    )
  })

  test('isExpired() retorna false para sessão recém-criada', () => {
    const session = new Session(validParams)
    expect(session.isExpired()).toBe(false)
  })

  test('isExpired() retorna true para sessão antiga', () => {
    const session = new Session({
      ...validParams,
      capturedAt: Date.now() - 3 * 60 * 60 * 1000, // 3 horas atrás
    })
    expect(session.isExpired()).toBe(true)
  })

  test('isValid() retorna true para sessão recente', () => {
    const session = new Session(validParams)
    expect(session.isValid()).toBe(true)
  })

  test('toJSON e fromJSON são inversos', () => {
    const session = new Session(validParams)
    const restored = Session.fromJSON(session.toJSON())
    expect(restored.cookie).toBe(session.cookie)
    expect(restored.capturedAt).toBe(session.capturedAt)
  })
})
