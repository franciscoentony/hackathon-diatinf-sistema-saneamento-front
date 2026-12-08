// Tela 3: o morador acompanha pelo protocolo
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Input } from '@heroui/react'
import { buscarProtocolo, urlFoto } from '../api.js'
import { Aviso, Carregando, ChipStatus, PaginaMorador } from '../comum.jsx'
import { formatarData, nomeCategoria, nomeOrgao } from '../valores.js'

// Monta Recebida → Encaminhada → Resolvida (ou → Descartada)
function montarEtapas(denuncia) {
  const registro = (status) => denuncia.historico.find((h) => h.status === status)
  let lista = ['PENDENTE', 'ENCAMINHADA', 'RESOLVIDA']
  if (denuncia.status === 'DESCARTADA') {
    lista = lista.filter((s) => s === 'PENDENTE' || registro(s))
    lista.push('DESCARTADA')
  }
  const nomes = { PENDENTE: 'Recebida', ENCAMINHADA: 'Encaminhada', RESOLVIDA: 'Resolvida', DESCARTADA: 'Descartada' }
  return lista.map((status) => ({
    status,
    nome: nomes[status],
    data: registro(status)?.criado_em,
    atual: status === denuncia.status,
  }))
}

function mensagem(denuncia) {
  const orgao = nomeOrgao(denuncia.orgao)
  if (denuncia.status === 'ENCAMINHADA') return `Enviada para: ${orgao}.`
  if (denuncia.status === 'RESOLVIDA') return `Problema resolvido, segundo ${orgao}.`
  if (denuncia.status === 'DESCARTADA') return `Denúncia arquivada. Motivo: ${denuncia.motivo_descarte}`
  return 'Sua denúncia chegou. A equipe vai conferir.'
}

export default function Acompanhar() {
  const { protocolo } = useParams()
  const navegar = useNavigate()
  const [campo, setCampo] = useState(protocolo || '')
  const [denuncia, setDenuncia] = useState(null)
  const [erro, setErro] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [vez, setVez] = useState(0) // permite buscar o mesmo protocolo de novo

  useEffect(() => {
    setCampo(protocolo || '')
    setDenuncia(null)
    setErro('')
    if (!protocolo) return
    let valido = true
    setBuscando(true)
    buscarProtocolo(protocolo)
      .then((d) => valido && setDenuncia(d))
      .catch((e) => {
        if (!valido) return
        setErro(e.status === 404 ? 'Protocolo não encontrado. Confira o número.' : 'Não deu para buscar. Confira a internet e tente de novo.')
      })
      .finally(() => valido && setBuscando(false))
    return () => {
      valido = false
    }
  }, [protocolo, vez])

  function buscar(evento) {
    evento.preventDefault()
    const numero = campo.trim().toUpperCase()
    if (!numero) return
    if (numero === protocolo) setVez(vez + 1)
    else navegar(`/acompanhar/${encodeURIComponent(numero)}`)
  }

  return (
    <PaginaMorador>
      <h1 className="titulo text-[32px] leading-[38px]">Acompanhar denúncia</h1>

      <form onSubmit={buscar} className="flex flex-col gap-1">
        <label htmlFor="protocolo">Digite o número de protocolo</label>
        <div className="flex gap-2">
          <Input id="protocolo" className="h-12 min-w-0 flex-1" placeholder="CM-0000" value={campo} onChange={(e) => setCampo(e.target.value)} />
          <Button type="submit" className="h-12">Buscar</Button>
        </div>
      </form>

      {buscando && <Carregando />}
      {erro && <Aviso>{erro}</Aviso>}

      {denuncia && (
        <>
          <Card className="p-4">
            <Card.Content className="flex-row gap-3">
              <img src={urlFoto(denuncia.foto)} alt="Foto da denúncia" className="size-20 rounded-xl object-cover" />
              <div className="flex flex-col items-start gap-1">
                <strong>{nomeCategoria(denuncia.categoria)}</strong>
                <span>{denuncia.municipio}</span>
                <span className="text-muted">{formatarData(denuncia.criada_em)}</span>
                <ChipStatus status={denuncia.status} morador />
              </div>
            </Card.Content>
          </Card>

          <Card className="p-4">
            <Card.Content>
              <ol className="flex flex-col gap-4">
                {montarEtapas(denuncia).map((etapa) => (
                  <li key={etapa.status} className={`flex items-center gap-3 ${etapa.data ? '' : 'text-muted'}`}>
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                        etapa.data ? 'bg-accent text-accent-foreground' : 'bg-default'
                      } ${etapa.atual ? 'ring-4 ring-(--lima)' : ''}`}
                    >
                      {etapa.data ? '✓' : ''}
                    </span>
                    <div>
                      <p className={etapa.atual ? 'font-bold' : ''}>
                        {etapa.nome}
                        {etapa.atual && ' · agora'}
                      </p>
                      {etapa.data && <p className="text-muted">{formatarData(etapa.data)}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </Card.Content>
          </Card>

          <Aviso tipo="accent">{mensagem(denuncia)}</Aviso>
        </>
      )}
    </PaginaMorador>
  )
}
