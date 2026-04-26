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
   * Detecta o cookie de sessão após o login e retorna.
   * @returns {Promise<string>} valor do cookie ASP.NET_SessionId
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

    const cookies = await page.cookies()
    const sessionCookie = cookies.find((c) => c.name === SESSION_COOKIE)

    await browser.close()

    if (!sessionCookie) {
      throw new Error(
        `Cookie "${SESSION_COOKIE}" não encontrado após login. Tente novamente.`
      )
    }

    process.stderr.write('[SIGA MCP] Login detectado. Cookie de sessão capturado.\n')
    return `${SESSION_COOKIE}=${sessionCookie.value}`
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
   * Navega até a seção do SIGA e retorna o HTML resultante.
   * Usa uma página Puppeteer em modo headless para lidar com o protocolo GeneXus.
   *
   * @param {string} cookie
   * @param {string} secao  ex: 'MEUCURSO:FALTAS'
   * @returns {Promise<string>} HTML da seção
   */
  async fetchSecao(cookie, secao) {
    const browser = await puppeteer.launch({ headless: true })
    const page = await browser.newPage()
    // Injeta o cookie de sessão antes de navegar
    await page.setCookie({
      name: SESSION_COOKIE,
      value: cookie.replace(`${SESSION_COOKIE}=`, ''),
      domain: 'siga.cps.sp.gov.br',
    })

    // Intercepta a resposta AJAX do GeneXus que contém o HTML da seção
    let htmlResposta = null

    page.on('response', async (response) => {
      const url = response.url()
      if (url.includes('app.aspx') && response.request().method() === 'POST') {
        try {
          const json = await response.json()
          if (json?.parms?.[1]) {
            htmlResposta = json.parms[1]
          }
        } catch {
          // Resposta não é JSON — ignora
        }
      }
    })

    await page.goto(APP_URL, { waitUntil: 'networkidle2' })

    // Verifica se foi redirecionado para login
    if (page.url().includes('applogin')) {
      await browser.close()
      throw new Error('Sessão inválida ou expirada. Execute "authenticate" novamente.')
    }

    // Dispara a navegação para a seção desejada via JS (como o frontend faz)
    await page.evaluate((secaoTarget) => {
      // O GeneXus usa este padrão para navegar entre seções
      const gx = window.gx
      if (gx) {
        gx.getObj('', false)
          .getUserControl('BOOTSTRAPCLICK1Container')
          .bootstrapclick(secaoTarget)
      }
    }, secao)

    // Aguarda a resposta AJAX ser interceptada
    await page.waitForFunction(() => true, { timeout: 10_000 }).catch(() => {})
    await new Promise((r) => setTimeout(r, 3000)) // Buffer para a resposta chegar

    await browser.close()

    if (!htmlResposta) {
      throw new Error(`Não foi possível obter dados da seção "${secao}".`)
    }

    return htmlResposta
  }
}
