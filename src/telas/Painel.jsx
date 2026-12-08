// Painel da triagem: números, mapa de calor, gráficos e planilhas
import { useEffect, useState } from 'react'
import { Button, Card } from '@heroui/react'
import { MapContainer, TileLayer, useMap, ZoomControl } from 'react-leaflet'
import { HeatLayer } from 'leaflet.heat'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { baixarModelo, exportarPlanilha, importarPlanilha, verDadosOficiais, verIndicadores } from '../api.js'
import { Aviso, Carregando, PaginaTriagem } from '../comum.jsx'
import { nomeCategoria } from '../valores.js'

const NOMES_STATUS = { PENDENTE: 'Pendente', ENCAMINHADA: 'Encaminhada', RESOLVIDA: 'Resolvida', DESCARTADA: 'Descartada' }

// Percentuais e média chegam como null quando não há dados
function numero(valor, depois = '') {
  return valor === null ? '—' : valor.toLocaleString('pt-BR') + depois
}

// Camada de calor por cima do mapa
function Calor({ pontos }) {
  const mapa = useMap()
  useEffect(() => {
    if (pontos.length === 0) return
    mapa.fitBounds(pontos.map((p) => [p[0], p[1]]), { padding: [30, 30], maxZoom: 13 })
    const camada = new HeatLayer(pontos, { radius: 30, blur: 20, max: 1, maxZoom: 11, minOpacity: 0.4, gradient: { 0.4: '#f2c66b', 0.7: '#e3a32f', 1: '#b9730f' } }).addTo(mapa)
    return () => camada.remove()
  }, [mapa, pontos])
  return null
}

function Grafico({ titulo, dados, decimais = false }) {
  return (
    <Card className="gap-3 p-6">
      <Card.Header>
        <Card.Title>{titulo}</Card.Title>
      </Card.Header>
      <Card.Content>
        {dados.length === 0 ? (
          <p>Sem dados.</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dados} margin={{ top: 20, left: 0, right: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#DFE4DC" />
              <XAxis dataKey="nome" tick={{ fontSize: 14, fill: '#55665C' }} tickLine={false} />
              <YAxis hide allowDecimals={decimais} />
              <Tooltip />
              <Bar dataKey="total" name="Total" fill="#1F6B45" radius={8} maxBarSize={52}>
                <LabelList dataKey="total" position="top" fill="#12251C" fontSize={14} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card.Content>
    </Card>
  )
}

// Lista de barras deitadas; a maior fica mais escura
function Barras({ titulo, dados }) {
  const maior = Math.max(1, ...dados.map((d) => d.total))
  return (
    <Card className="gap-4 p-6">
      <Card.Header>
        <Card.Title>{titulo}</Card.Title>
      </Card.Header>
      <Card.Content className="gap-4">
        {dados.length === 0 && <p>Sem dados.</p>}
        {[...dados]
          .sort((a, b) => b.total - a.total)
          .map((d) => (
            <div key={d.nome} className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 text-sm">
              <span>{d.nome}</span>
              <span className="h-2.5 rounded-full bg-(--suave)">
                <span
                  className={`block h-full rounded-full ${d.total === maior ? 'bg-(--verde)' : 'bg-[#8dbb9b]'}`}
                  style={{ width: `${(d.total / maior) * 100}%` }}
                />
              </span>
              <strong className="text-right">{d.total}</strong>
            </div>
          ))}
      </Card.Content>
    </Card>
  )
}

const CORES_STATUS = { PENDENTE: '#e3a32f', ENCAMINHADA: '#6fb8d6', RESOLVIDA: '#cde86a', DESCARTADA: '#9dafa4' }

// Número com a meta e, quando faz sentido, uma barrinha de quanto já se chegou nela
function Indicador({ titulo, valor, meta, parte, alerta }) {
  return (
    <Card className="gap-2 p-5">
      <Card.Content className="gap-2">
        <p className="text-sm text-muted">{titulo}</p>
        <p className={`titulo text-[40px] leading-none ${alerta ? 'text-danger' : ''}`}>{valor}</p>
        <div className="flex min-h-5 items-center justify-between gap-3">
          <span className="text-sm text-muted">{meta}</span>
          {parte !== undefined && (
            <span className="h-1.5 w-24 shrink overflow-hidden rounded-full bg-[#dfe4dc]">
              <span className="block h-full rounded-full bg-(--verde)" style={{ width: `${Math.min(parte, 1) * 100}%` }} />
            </span>
          )}
        </div>
      </Card.Content>
    </Card>
  )
}

export default function Painel() {
  const [dados, setDados] = useState(null)
  const [oficiais, setOficiais] = useState([])
  const [erro, setErro] = useState('')
  const [erroPlanilha, setErroPlanilha] = useState('')
  const [resultado, setResultado] = useState(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    verIndicadores()
      .then(setDados)
      .catch((e) => setErro(e.message))
    verDadosOficiais()
      .then(setOficiais)
      .catch((e) => setErroPlanilha(e.message))
  }, [])

  async function executar(acao) {
    setErroPlanilha('')
    try {
      await acao()
    } catch (e) {
      setErroPlanilha(e.message)
    }
  }

  async function aoImportar(evento) {
    const campo = evento.target
    const arquivo = campo.files[0]
    if (!arquivo) return
    setResultado(null)
    setEnviando(true)
    await executar(async () => {
      setResultado(await importarPlanilha(arquivo))
      setOficiais(await verDadosOficiais())
    })
    setEnviando(false)
    campo.value = '' // permite escolher o mesmo arquivo de novo
  }

  const indicadores = [...new Set(oficiais.map((o) => o.indicador))]

  return (
    <PaginaTriagem>
      <h1 className="titulo text-2xl">Painel</h1>
      {erro && <Aviso>{erro}</Aviso>}
      {!dados && !erro && <Carregando />}

      {dados && (
        <>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <Card className="gap-4 bg-accent p-6 text-white">
              <Card.Content className="gap-3">
                <p className="font-bold">Denúncias registradas</p>
                <p className="titulo text-[96px] leading-none text-(--lima)">{numero(dados.total)}</p>
                <p className="text-sm text-[#c9d8ce]">Meta em 6 meses: 150</p>
                <div className="mt-2 flex flex-col gap-3 border-t border-[#2f5a45] pt-4">
                  <p className="text-sm font-bold">Por status</p>
                  <div className="flex h-4 gap-1">
                    {dados.por_status
                      .filter((i) => i.total > 0)
                      .map((i) => (
                        <span key={i.nome} className="rounded" style={{ flexGrow: i.total, background: CORES_STATUS[i.nome] }} />
                      ))}
                  </div>
                  <ul className="flex flex-col gap-1.5 text-sm">
                    {dados.por_status.map((i) => (
                      <li key={i.nome} className="flex items-center gap-2.5">
                        <span className="size-2.5 rounded-[3px]" style={{ background: CORES_STATUS[i.nome] }} />
                        <span className="flex-1">{NOMES_STATUS[i.nome] || i.nome}</span>
                        <strong>{i.total}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card.Content>
            </Card>

            <div className="relative min-h-96 rounded-[20px] bg-surface p-2">
              <div className="isolate h-full min-h-92 overflow-hidden rounded-xl">
                <MapContainer center={[-5.6345, -35.4256]} zoom={11} zoomControl={false} className="h-full min-h-92 w-full">
                  <ZoomControl position="bottomright" />
                  <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Calor pontos={dados.pontos} />
                </MapContainer>
              </div>
              <div className="vidro absolute top-6 left-6 rounded-xl border border-white px-4 py-3">
                <p className="font-bold">Mapa de calor</p>
                <p className="text-sm text-muted">Sem as descartadas</p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            <Indicador titulo="Validadas" valor={numero(dados.validadas_pct, '%')} meta="Meta: 90%" parte={(dados.validadas_pct || 0) / 90} />
            <Indicador titulo="Resolvidas (das validadas)" valor={numero(dados.resolvidas_pct, '%')} meta="Meta: 60%" parte={(dados.resolvidas_pct || 0) / 60} />
            <Indicador titulo="Dias úteis até a 1ª resposta" valor={numero(dados.dias_uteis_primeira_resposta)} meta="Meta: até 3" />
            <Indicador titulo="Municípios com denúncia" valor={`${dados.municipios_com_denuncia} de 16`} meta="Meta: 8 de 16" parte={dados.municipios_com_denuncia / 8} />
            <Indicador titulo="Críticas abertas" valor={numero(dados.criticas_abertas)} alerta />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Barras
              titulo="Por categoria"
              dados={dados.por_categoria.map((i) => ({ ...i, nome: i.nome === 'AGUA_ALTERADA' ? 'Água alterada' : nomeCategoria(i.nome) }))}
            />
            <Barras titulo="Por município" dados={dados.por_municipio} />
            <Grafico
              titulo="Por dia"
              dados={dados.por_dia.map((i) => ({ ...i, nome: i.nome.split('-').reverse().slice(0, 2).join('/') }))}
            />
          </div>
        </>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card className="gap-3 p-6">
          <Card.Header>
            <Card.Title>Planilhas</Card.Title>
          </Card.Header>
          <Card.Content className="gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Button fullWidth className="h-13" onPress={() => executar(exportarPlanilha)}>Exportar planilha</Button>
              <Button fullWidth className="h-13" variant="secondary" onPress={() => executar(baixarModelo)}>Baixar modelo</Button>
            </div>
            <label className="flex cursor-pointer flex-col gap-1 text-sm text-muted">
              Importar planilha (.xlsx ou .csv, até 2 MB)
              <span className="font-bold text-(--verde)">Escolher arquivo</span>
              <input type="file" accept=".xlsx,.csv" className="sr-only" disabled={enviando} onChange={aoImportar} />
            </label>
            {enviando && <p>Importando…</p>}
            {erroPlanilha && <Aviso>{erroPlanilha}</Aviso>}
            {resultado && (
              <Aviso tipo={resultado.erros.length ? 'warning' : 'success'}>
                Linhas importadas: {resultado.importadas}.
                {resultado.erros.map((e) => (
                  <span key={`${e.linha}-${e.mensagem}`} className="block">Linha {e.linha}: {e.mensagem}</span>
                ))}
              </Aviso>
            )}
          </Card.Content>
        </Card>

        <Card className="gap-3 p-6">
          <Card.Header>
            <Card.Title>Dados oficiais importados</Card.Title>
          </Card.Header>
          <Card.Content className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-separator text-muted">
                  {['Município', 'Indicador', 'Valor', 'Ano', 'Arquivo'].map((coluna) => (
                    <th key={coluna} className="py-2 pr-4">{coluna}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {oficiais.map((o) => (
                  <tr key={o.id} className="border-b border-separator">
                    <td className="py-2 pr-4">{o.municipio}</td>
                    <td className="py-2 pr-4">{o.indicador}</td>
                    <td className="py-2 pr-4">{Number(o.valor).toLocaleString('pt-BR')}</td>
                    <td className="py-2 pr-4">{o.ano}</td>
                    <td className="py-2 pr-4">{o.arquivo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {oficiais.length === 0 && <p className="pt-4 text-sm text-muted">Nenhum dado importado.</p>}
          </Card.Content>
        </Card>
      </div>

      {oficiais.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          {indicadores.map((indicador) => (
            <Grafico
              key={indicador}
              decimais
              titulo={indicador}
              dados={oficiais
                .filter((o) => o.indicador === indicador)
                .map((o) => ({ nome: `${o.municipio} (${o.ano})`, total: Number(o.valor) }))}
            />
          ))}
        </div>
      )}
    </PaginaTriagem>
  )
}
