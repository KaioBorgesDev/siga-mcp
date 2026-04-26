import { AuthenticateUseCase } from '../../../src/application/AuthenticateUseCase.js'

describe('AuthenticateUseCase', () => {
  const mockCookie = 'ASP.NET_SessionId=test_abc123'

  const makeSigaGateway = (cookie = mockCookie) => ({
    authenticate: jest.fn().mockResolvedValue(cookie),
    checkSession: jest.fn(),
    fetchSecao: jest.fn(),
  })

  const makeSessionRepository = () => ({
    load: jest.fn(),
    save: jest.fn().mockResolvedValue(undefined),
    clear: jest.fn(),
  })

  test('chama gateway.authenticate e salva a sessão', async () => {
    const gateway = makeSigaGateway()
    const repo = makeSessionRepository()
    const useCase = new AuthenticateUseCase(gateway, repo)

    const result = await useCase.execute()

    expect(gateway.authenticate).toHaveBeenCalledTimes(1)
    expect(repo.save).toHaveBeenCalledTimes(1)

    const savedSession = repo.save.mock.calls[0][0]
    expect(savedSession.cookie).toBe(mockCookie)
    expect(result.success).toBe(true)
  })

  test('lança erro se gateway falha', async () => {
    const gateway = makeSigaGateway()
    gateway.authenticate.mockRejectedValue(new Error('Timeout de login'))

    const repo = makeSessionRepository()
    const useCase = new AuthenticateUseCase(gateway, repo)

    await expect(useCase.execute()).rejects.toThrow('Timeout de login')
    expect(repo.save).not.toHaveBeenCalled()
  })
})
