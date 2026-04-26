/**
 * Interface: ISigaGateway
 * Contrato para qualquer gateway que acesse o SIGA.
 * Permite trocar Puppeteer por outra implementação sem tocar nos use cases.
 */
export class ISigaGateway {
  /**
   * Abre o browser, aguarda o login do usuário e retorna o cookie de sessão.
   * @returns {Promise<string>} cookie ASP.NET_SessionId
   */
  async authenticate() {
    throw new Error('ISigaGateway.authenticate() não implementado')
  }

  /**
   * Verifica se o cookie ainda é válido no servidor.
   * @param {string} cookie
   * @returns {Promise<boolean>}
   */
  async checkSession(cookie) {
    throw new Error('ISigaGateway.checkSession() não implementado')
  }

  /**
   * Retorna o HTML da seção solicitada.
   * @param {string} cookie
   * @param {string} secao  ex: 'MEUCURSO:FALTAS'
   * @param {string} token  x-gxauth-token (obrigatório)
   * @returns {Promise<string>} HTML da resposta
   */
  async fetchSecao(cookie, secao, token) {
    throw new Error('ISigaGateway.fetchSecao() não implementado')
  }
}
