// Todas as chamadas para a API ficam neste arquivo.
// VITE_API_URL vazio = usa o proxy local do Vite. No GitHub Pages, é o endereço da API no Render.
const SERVIDOR = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const BASE = `${SERVIDOR}/api/v1/`

// A API manda a foto como caminho relativo
export function urlFoto(caminho) {
  return SERVIDOR + caminho
}

export function pegarToken() {
  return localStorage.getItem('token')
}

export function sair() {
  localStorage.removeItem('token')
}

async function pedir(caminho, opcoes = {}, comToken = false) {
  const headers = {}
  if (comToken) headers.Authorization = `Token ${pegarToken()}`

  let corpo = opcoes.corpo
  if (corpo && !(corpo instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    corpo = JSON.stringify(corpo)
  }

  const resposta = await fetch(BASE + caminho, { method: opcoes.metodo || 'GET', headers, body: corpo })
  const dados = await resposta.json().catch(() => null)

  // Token vencido ou inválido: volta para a tela de entrar
  if (resposta.status === 401 && comToken) {
    sair()
    window.location.hash = '#/triagem/entrar'
  }

  if (!resposta.ok) {
    // Erros chegam como {"detail": "..."} ou {"campo": ["..."]}
    const mensagem = dados ? Object.values(dados).flat().join(' ') : 'Não foi possível falar com o servidor.'
    const erro = new Error(mensagem)
    erro.status = resposta.status
    throw erro
  }
  return dados
}

// Morador (sem login)
export function criarDenuncia(formulario) {
  return pedir('denuncias/', { metodo: 'POST', corpo: formulario })
}

export function buscarProtocolo(protocolo) {
  return pedir(`denuncias/${encodeURIComponent(protocolo)}/`)
}

// Triagem
export async function entrar(email, senha) {
  const dados = await pedir('auth/login/', { metodo: 'POST', corpo: { email, senha } })
  localStorage.setItem('token', dados.token)
}

export function listarDenuncias(status) {
  return pedir(`triagem/denuncias/?status=${status}`, {}, true)
}

export function verDenuncia(id) {
  return pedir(`triagem/denuncias/${id}/`, {}, true)
}

export function encaminhar(id, orgao) {
  return pedir(`triagem/denuncias/${id}/encaminhar/`, { metodo: 'POST', corpo: { orgao } }, true)
}

export function descartar(id, motivo) {
  return pedir(`triagem/denuncias/${id}/descartar/`, { metodo: 'POST', corpo: { motivo } }, true)
}

export function resolver(id) {
  return pedir(`triagem/denuncias/${id}/resolver/`, { metodo: 'POST' }, true)
}

// Painel
export function verIndicadores() {
  return pedir('triagem/indicadores/', {}, true)
}

export function verDadosOficiais() {
  return pedir('triagem/dados-oficiais/', {}, true)
}

export function importarPlanilha(arquivo) {
  const formulario = new FormData()
  formulario.append('arquivo', arquivo)
  return pedir('triagem/importar/', { metodo: 'POST', corpo: formulario }, true)
}

// O download precisa do token, então não dá para usar um link direto
async function baixar(caminho, nomeDoArquivo) {
  const resposta = await fetch(BASE + caminho, { headers: { Authorization: `Token ${pegarToken()}` } })
  if (resposta.status === 401) {
    sair()
    window.location.hash = '#/triagem/entrar'
  }
  if (!resposta.ok) throw new Error('Não deu para baixar o arquivo.')

  const link = document.createElement('a')
  link.href = URL.createObjectURL(await resposta.blob())
  link.download = nomeDoArquivo
  link.click()
  URL.revokeObjectURL(link.href)
}

export function exportarPlanilha() {
  return baixar('triagem/exportar/', 'denuncias.xlsx')
}

export function baixarModelo() {
  return baixar('triagem/modelo-planilha/', 'modelo.xlsx')
}
