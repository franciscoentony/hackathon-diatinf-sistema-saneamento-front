// Painel da triagem: números, mapa de calor, gráficos e planilhas
import { useEffect, useState } from 'react'
import { Button, Card, Table } from '@heroui/react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import { HeatLayer } from 'leaflet.heat'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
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
    const camada = new HeatLayer(pontos, { radius: 30, blur: 20, max: 1, maxZoom: 11, minOpacity: 0.4 }).addTo(mapa)
    return () => camada.remove()
  }, [mapa, pontos])
  return null
}

function Grafico({ titulo, dados, decimais = false }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>{titulo}</Card.Title>
      </Card.Header>
      <Card.Content>
        {dados.length === 0 ? (
          <p>Sem dados.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={dados}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nome" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={decimais} />
              <Tooltip />
              <Bar dataKey="total" name="Total" fill="#0B6E79" />
            </BarChart>
          </ResponsiveContainer>
        )}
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
      <h1 className="text-2xl font-bold">Painel</h1>
      {erro && <Aviso>{erro}</Aviso>}
      {!dados && !erro && <Carregando />}

      {dados && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['Denúncias registradas', numero(dados.total), 'Meta em 6 meses: 150'],
              ['Validadas', numero(dados.validadas_pct, '%'), 'Meta: 90%'],
              ['Resolvidas (das validadas)', numero(dados.resolvidas_pct, '%'), 'Meta: 60%'],
              ['Dias úteis até a 1ª resposta', numero(dados.dias_uteis_primeira_resposta), 'Meta: até 3'],
              ['Municípios com denúncia', `${dados.municipios_com_denuncia} de 16`, 'Meta: 8 de 16'],
              ['Críticas abertas', numero(dados.criticas_abertas), ''],
            ].map(([titulo, valor, meta]) => (
              <Card key={titulo}>
                <Card.Content>
                  <p>{titulo}</p>
                  <p className="text-3xl font-bold">{valor}</p>
                  <p className="text-muted">{meta}</p>
                </Card.Content>
              </Card>
            ))}
          </div>

          <Card>
            <Card.Header>
              <Card.Title>Mapa de calor (sem as descartadas)</Card.Title>
            </Card.Header>
            <Card.Content>
              <div className="isolate h-96 overflow-hidden rounded-xl">
                <MapContainer center={[-5.6345, -35.4256]} zoom={11} className="h-full w-full">
                  <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Calor pontos={dados.pontos} />
                </MapContainer>
              </div>
            </Card.Content>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Grafico titulo="Por status" dados={dados.por_status.map((i) => ({ ...i, nome: NOMES_STATUS[i.nome] || i.nome }))} />
            <Grafico
              titulo="Por categoria"
              dados={dados.por_categoria.map((i) => ({ ...i, nome: i.nome === 'AGUA_ALTERADA' ? 'Água alterada' : nomeCategoria(i.nome) }))}
            />
            <Grafico titulo="Por município" dados={dados.por_municipio} />
            <Grafico
              titulo="Por dia"
              dados={dados.por_dia.map((i) => ({ ...i, nome: i.nome.split('-').reverse().slice(0, 2).join('/') }))}
            />
          </div>
        </>
      )}

      <Card>
        <Card.Header>
          <Card.Title>Planilhas</Card.Title>
        </Card.Header>
        <Card.Content className="gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button onPress={() => executar(exportarPlanilha)}>Exportar planilha</Button>
            <Button variant="secondary" onPress={() => executar(baixarModelo)}>Baixar modelo</Button>
          </div>
          <label className="flex flex-col gap-1">
            Importar planilha (.xlsx ou .csv, até 2 MB)
            <input type="file" accept=".xlsx,.csv" disabled={enviando} onChange={aoImportar} />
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

      <h2 className="text-xl font-bold">Dados oficiais importados</h2>
      {oficiais.length === 0 ? (
        <p>Nenhum dado importado.</p>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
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
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label="Dados oficiais">
                <Table.Header>
                  <Table.Column isRowHeader>Município</Table.Column>
                  <Table.Column>Indicador</Table.Column>
                  <Table.Column>Valor</Table.Column>
                  <Table.Column>Ano</Table.Column>
                  <Table.Column>Arquivo</Table.Column>
                </Table.Header>
                <Table.Body>
                  {oficiais.map((o) => (
                    <Table.Row key={o.id} id={o.id}>
                      <Table.Cell>{o.municipio}</Table.Cell>
                      <Table.Cell>{o.indicador}</Table.Cell>
                      <Table.Cell>{Number(o.valor).toLocaleString('pt-BR')}</Table.Cell>
                      <Table.Cell>{o.ano}</Table.Cell>
                      <Table.Cell>{o.arquivo}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </>
      )}
    </PaginaTriagem>
  )
}
