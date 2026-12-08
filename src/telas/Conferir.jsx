// Tela 6: conferir a denúncia, encaminhar, descartar ou resolver
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Label, ListBox, Select, Separator, TextArea } from '@heroui/react'
import { descartar, encaminhar, resolver, urlFoto, verDenuncia } from '../api.js'
import { Aviso, Carregando, ChipPrioridade, ChipStatus, PaginaTriagem } from '../comum.jsx'
import Mapa from '../Mapa.jsx'
import { formatarData, nomeCategoria, nomeOrgao, ORGAOS } from '../valores.js'

export default function Conferir() {
  const { id } = useParams()
  const navegar = useNavigate()
  const [denuncia, setDenuncia] = useState(null)
  const [orgao, setOrgao] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    verDenuncia(id)
      .then(setDenuncia)
      .catch((e) => setErro(e.message))
  }, [id])

  // Depois de qualquer ação, volta para a fila
  async function executar(acao) {
    setErro('')
    setEnviando(true)
    try {
      await acao()
      navegar('/triagem')
    } catch (e) {
      setErro(e.message)
      setEnviando(false)
    }
  }

  const status = denuncia?.status
  const aberta = status === 'PENDENTE' || status === 'ENCAMINHADA'

  return (
    <PaginaTriagem>
      <Link to="/triagem" className="self-start text-sm font-bold text-(--verde)">← Voltar para a fila</Link>
      {erro && <Aviso>{erro}</Aviso>}
      {!denuncia && !erro && <Carregando />}

      {denuncia && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="titulo text-2xl">Denúncia {denuncia.protocolo}</h1>
            <ChipStatus status={status} />
            <span className="text-muted">Prioridade:</span>
            <ChipPrioridade valor={denuncia.prioridade} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-4">
              <Card.Content>
                <img src={urlFoto(denuncia.foto)} alt="Foto enviada" className="max-h-[32rem] w-full rounded-xl object-cover" />
              </Card.Content>
            </Card>
            <Card className="p-6">
              <Card.Content className="gap-2">
                <Mapa posicao={{ lat: Number(denuncia.latitude), lng: Number(denuncia.longitude) }} />
                <p><strong>Categoria:</strong> {nomeCategoria(denuncia.categoria)}</p>
                <p><strong>Município:</strong> {denuncia.municipio}</p>
                <p><strong>Data:</strong> {formatarData(denuncia.criada_em)}</p>
                <p><strong>Descrição:</strong> {denuncia.descricao || 'Sem descrição.'}</p>
                {denuncia.orgao && <p><strong>Órgão:</strong> {nomeOrgao(denuncia.orgao)}</p>}
                {denuncia.motivo_descarte && <p><strong>Motivo do descarte:</strong> {denuncia.motivo_descarte}</p>}
              </Card.Content>
            </Card>
          </div>

          {aberta && (
            <Card className="gap-3 p-6">
              <Card.Header>
                <Card.Title>Ações</Card.Title>
              </Card.Header>
              <Card.Content className="gap-4">
                {status === 'PENDENTE' && (
                  <div className="flex flex-col items-start gap-2">
                    <Select className="w-full max-w-md" placeholder="Escolha o órgão" value={orgao} onChange={setOrgao}>
                      <Label>Encaminhar para</Label>
                      <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                      </Select.Trigger>
                      <Select.Popover>
                        <ListBox>
                          {ORGAOS.map((o) => (
                            <ListBox.Item key={o.id} id={o.id} textValue={o.nome}>{o.nome}</ListBox.Item>
                          ))}
                        </ListBox>
                      </Select.Popover>
                    </Select>
                    {orgao && <p className="text-muted">Quando encaminhar: {ORGAOS.find((o) => o.id === orgao).dica}</p>}
                    <Button isDisabled={!orgao || enviando} onPress={() => executar(() => encaminhar(id, orgao))}>
                      Confirmar e encaminhar
                    </Button>
                  </div>
                )}

                {status === 'ENCAMINHADA' && (
                  <div>
                    <Button isDisabled={enviando} onPress={() => executar(() => resolver(id))}>Marcar como resolvida</Button>
                  </div>
                )}

                <Separator />

                <div className="flex flex-col items-start gap-2">
                  <label htmlFor="motivo">Motivo do descarte (o morador vai ler)</label>
                  <TextArea id="motivo" className="w-full max-w-md" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
                  <Button variant="danger" isDisabled={!motivo.trim() || enviando} onPress={() => executar(() => descartar(id, motivo.trim()))}>
                    Descartar
                  </Button>
                </div>
              </Card.Content>
            </Card>
          )}
        </>
      )}
    </PaginaTriagem>
  )
}
