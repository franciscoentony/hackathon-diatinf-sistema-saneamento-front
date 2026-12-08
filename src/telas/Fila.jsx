// Tela 5: fila da triagem, por status
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, Table, Tabs } from '@heroui/react'
import { listarDenuncias, urlFoto } from '../api.js'
import { Aviso, Carregando, ChipPrioridade, PaginaTriagem } from '../comum.jsx'
import { formatarData, nomeCategoria } from '../valores.js'

const ABAS = [
  { id: 'PENDENTE', nome: 'Pendentes' },
  { id: 'ENCAMINHADA', nome: 'Encaminhadas' },
  { id: 'RESOLVIDA', nome: 'Resolvidas' },
  { id: 'DESCARTADA', nome: 'Descartadas' },
]

export default function Fila() {
  const navegar = useNavigate()
  const [parametros, setParametros] = useSearchParams()
  const status = parametros.get('status') || 'PENDENTE'
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let valido = true
    setDados(null)
    setErro('')
    listarDenuncias(status)
      .then((d) => valido && setDados(d))
      .catch((e) => valido && setErro(e.message))
    return () => {
      valido = false
    }
  }, [status])

  return (
    <PaginaTriagem>
      <h1 className="titulo text-2xl">Denúncias</h1>
      <Tabs selectedKey={status} onSelectionChange={(chave) => setParametros({ status: chave })}>
        <Tabs.ListContainer>
          <Tabs.List aria-label="Status">
            {ABAS.map((aba) => (
              <Tabs.Tab key={aba.id} id={aba.id}>
                {aba.nome}
                {dados && ` (${dados.contagem[aba.id]})`}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        {ABAS.map((aba) => (
          <Tabs.Panel key={aba.id} id={aba.id}>
            {erro && <Aviso>{erro}</Aviso>}
            {!dados && !erro && <Carregando />}
            {dados && dados.resultados.length === 0 && (
              <Card className="p-6">
                <Card.Content>Nenhuma denúncia aqui.</Card.Content>
              </Card>
            )}
            {dados && dados.resultados.length > 0 && (
              <Table>
                <Table.ScrollContainer>
                  <Table.Content aria-label="Denúncias" onRowAction={(id) => navegar(`/triagem/denuncias/${id}`)}>
                    <Table.Header>
                      <Table.Column>Foto</Table.Column>
                      <Table.Column isRowHeader>Protocolo</Table.Column>
                      <Table.Column>Categoria</Table.Column>
                      <Table.Column>Município</Table.Column>
                      <Table.Column>Data</Table.Column>
                      <Table.Column>Prioridade</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {dados.resultados.map((d) => (
                        <Table.Row key={d.id} id={d.id} className="cursor-pointer">
                          <Table.Cell>
                            <img src={urlFoto(d.foto)} alt="" className="size-14 rounded-xl object-cover" />
                          </Table.Cell>
                          <Table.Cell>{d.protocolo}</Table.Cell>
                          <Table.Cell>{nomeCategoria(d.categoria)}</Table.Cell>
                          <Table.Cell>{d.municipio}</Table.Cell>
                          <Table.Cell>{formatarData(d.criada_em)}</Table.Cell>
                          <Table.Cell>
                            <ChipPrioridade valor={d.prioridade} />
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Content>
                </Table.ScrollContainer>
              </Table>
            )}
          </Tabs.Panel>
        ))}
      </Tabs>
    </PaginaTriagem>
  )
}
