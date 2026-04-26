import puppeteer from 'puppeteer'
import { ISigaGateway } from '../../domain/interfaces/ISigaGateway.js'

const SIGA_BASE = 'https://siga.cps.sp.gov.br/sigaaluno'
const LOGIN_URL = `${SIGA_BASE}/applogin.aspx`
const APP_URL = `${SIGA_BASE}/app.aspx`
const SESSION_COOKIE = 'ASP.NET_SessionId'

/**
 * Implementação concreta de ISigaGateway usando Puppeteer.
 * Responsabilidade: interagir com o browser — nada mais.
 */
export class PuppeteerSigaGateway extends ISigaGateway {
  /**
   * Abre o browser para o usuário logar manualmente via SSO do CPS.
   * Detecta o cookie de sessão e o x-gxauth-token após o login e retorna.
   * @returns {Promise<{cookie: string, token: string}>} cookie e token obrigatórios
   */
  async authenticate() {
    const browser = await puppeteer.launch({
      headless: false,
      defaultViewport: null,
      args: ['--start-maximized'],
    })

    const page = await browser.newPage()

    let capturedToken = null

    // Captura o x-gxauth-token durante o login
    page.on('request', (request) => {
      const headers = request.headers()
      if (headers['x-gxauth-token']) {
        capturedToken = headers['x-gxauth-token']
        process.stderr.write(`[SIGA MCP] x-gxauth-token capturado: ${capturedToken.substring(0, 30)}...\n`)
      }
    })

    process.stderr.write(
      '[SIGA MCP] Browser aberto. Faça o login no SIGA. Aguardando...\n'
    )

    await page.goto(LOGIN_URL, { waitUntil: 'networkidle2' })

    // Aguarda o usuário completar o login — detecta chegada na app.aspx
    await page.waitForFunction(
      (appUrl) => window.location.href.startsWith(appUrl),
      { timeout: 5 * 60 * 1000 }, // 5 minutos para o usuário logar
      APP_URL
    )

    const cookies = await page.cookies()
    const sessionCookie = cookies.find((c) => c.name === SESSION_COOKIE)

    await browser.close()

    if (!sessionCookie) {
      throw new Error(
        `Cookie "${SESSION_COOKIE}" não encontrado após login. Tente novamente.`
      )
    }

    if (!capturedToken) {
      throw new Error(
        'x-gxauth-token não foi capturado durante o login. Tente novamente.'
      )
    }

    const cookieHeader = cookies.map(({ name, value }) => `${name}=${value}`).join('; ')

    process.stderr.write('[SIGA MCP] Login detectado. Cookie e token capturados.\n')
    return {
      cookie: cookieHeader,
      token: capturedToken,
    }
  }

  /**
   * Verifica se a sessão ainda é válida fazendo uma requisição leve.
   * @param {string} cookie
   * @returns {Promise<boolean>}
   */
  async checkSession(cookie) {
    try {
      const res = await fetch(APP_URL, {
        method: 'HEAD',
        headers: { Cookie: cookie },
        redirect: 'manual',
      })
      // Se redirecionar para login, a sessão expirou
      const location = res.headers.get('location') ?? ''
      return !location.includes('applogin')
    } catch {
      return false
    }
  }

  /**
   * Faz a mesma chamada POST que funciona no Postman.
   *
   * @param {string} cookie
   * @param {string} secao  ex: 'MEUCURSO:FALTAS'
   * @returns {Promise<string>} HTML da seção
   */
  async fetchSecao(cookie, secao, token) {
    const body = JSON.stringify({
      MPage: false,
      parms: [secao],
      events: ['BOOTSTRAPCLICK1.CLICK'],
    })

    const response = await fetch(APP_URL, {
      method: 'POST',
      headers: {
        'gxajaxrequest': '1',
        'x-gxauth-token': token,
        'Cookie': cookie,
        'Content-Type': 'application/json',
      },
      body,
    })

    const rawText = await response.text()

    if (!response.ok) {
      throw new Error(`Falha ao buscar seção "${secao}". Status ${response.status}. Resposta: ${rawText}`)
    }

    try {
      const json = JSON.parse(rawText)
      if (json?.parms?.[1]) {
        return json.parms[1]
      }

      return rawText
    } catch {
      return rawText
    }
  }
}
