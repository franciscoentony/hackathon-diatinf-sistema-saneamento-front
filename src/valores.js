// Valores fixos (docs/11, docs/03 e docs/12)
export const NOME_SITE = 'De Olho no Rio' // TODO: nome provisório, a equipe decide

export const CATEGORIAS = [
  { id: 'ESGOTO', nome: 'Esgoto', emoji: '🚽' },
  { id: 'LIXO', nome: 'Lixo', emoji: '🗑️' },
  { id: 'AGUA_ALTERADA', nome: 'Água com cor ou cheiro estranho', emoji: '💧' },
  { id: 'OUTRO', nome: 'Outro', emoji: '❓' },
]

// TODO: faltam municípios da lista oficial dos 16 (IGARN)
export const MUNICIPIOS = ['Lajes', 'Poço Branco', 'Taipu', 'Ceará-Mirim', 'Extremoz', 'Outro']

export const ORGAOS = [
  { id: 'IDEMA', nome: 'IDEMA-RN', dica: 'Poluição de rios, crimes ambientais, empreendimentos licenciados.' },
  { id: 'IGARN', nome: 'IGARN', dica: 'Qualidade da água dos corpos hídricos estaduais, lançamento de efluentes.' },
  { id: 'PREFEITURA', nome: 'Prefeitura do município (secretaria de meio ambiente)', dica: 'Lixo, descarte em vias e áreas urbanas, galerias pluviais.' },
  { id: 'SAAE_CEARA_MIRIM', nome: 'SAAE de Ceará-Mirim', dica: 'Falha de esgoto ou água no município de Ceará-Mirim.' },
  { id: 'CAERN', nome: 'CAERN', dica: 'Falha de esgoto ou água nos demais municípios da bacia.' },
]

export function nomeCategoria(id) {
  return CATEGORIAS.find((c) => c.id === id)?.nome || id
}

export function nomeOrgao(id) {
  return ORGAOS.find((o) => o.id === id)?.nome || id
}

export function formatarData(data) {
  return new Date(data).toLocaleString('pt-BR', {
    timeZone: 'America/Recife',
    dateStyle: 'short',
    timeStyle: 'short',
  })
}
