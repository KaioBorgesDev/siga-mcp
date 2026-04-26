import puppeteer from 'puppeteer'
import { ISigaGateway } from '../../domain/interfaces/ISigaGateway.js'

const SIGA_BASE = 'https://siga.cps.sp.gov.br/sigaaluno'
const LOGIN_URL = `${SIGA_BASE}/applogin.aspx`
const APP_URL = `${SIGA_BASE}/app.aspx`
const SESSION_COOKIE = 'ASP.NET_SessionId'

export function extractAuthTokenFromGxStateValue(gxStateValue) {
  try {
    const gxState = JSON.parse(gxStateValue)
    const token = gxState?.GX_AUTH_APP

    return typeof token === 'string' && token ? token : null
  } catch {
    return null
  }
}

function extractHtmlFromGeneXusResponse(json) {
  if (typeof json?.parms?.[1] === 'string' && json.parms[1].trim()) {
    return json.parms[1]
  }

  if (typeof json?.gxComponents?.gxHTMLWrpW0012 === 'string' && json.gxComponents.gxHTMLWrpW0012.trim()) {
    return json.gxComponents.gxHTMLWrpW0012
  }

  if (typeof json?.gxHiddens?.W0012vCARDS === 'string' && json.gxHiddens.W0012vCARDS.trim()) {
    return json.gxHiddens.W0012vCARDS
  }

  if (Array.isArray(json?.gxProps)) {
    for (const prop of json.gxProps) {
      if (typeof prop?.W0012GRID?.Caption === 'string' && prop.W0012GRID.Caption.trim()) {
        return prop.W0012GRID.Caption
      }

      if (typeof prop?.GRID?.Caption === 'string' && prop.GRID.Caption.trim()) {
        return prop.GRID.Caption
      }
    }
  }

  return null
}

/**
 * Implementação concreta de ISigaGateway usando Puppeteer.
 * Responsabilidade: interagir com o browser — nada mais.
 */
export class PuppeteerSigaGateway extends ISigaGateway {
  /**
   * Abre o browser para o usuário logar manualmente via SSO do CPS.
  * Detecta o cookie de sessão e o token GX_AUTH_APP após o login e retorna.
   * @returns {Promise<{cookie: string, token: string}>} cookie e token obrigatórios
   */
  async authenticate() {
    const browser = await puppeteer.launch({
      headless: false,
      defaultViewport: null,
      args: ['--start-maximized'],
    })

    const page = await browser.newPage()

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

    await page.waitForSelector('input[name="GXState"]', { timeout: 60 * 1000 })

    const gxStateValue = await page.$eval('input[name="GXState"]', (input) => input.value)
    const capturedToken = extractAuthTokenFromGxStateValue(gxStateValue)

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
        'GX_AUTH_APP não foi capturado durante o login. Tente novamente.'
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
      keepalive: true,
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
      const extractedHtml = extractHtmlFromGeneXusResponse(json)
      if (extractedHtml) {
        return extractedHtml
      }

      return rawText
    } catch {
      return rawText
    }
  }
}
