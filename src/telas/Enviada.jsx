// Tela 2: confirmação com o número de protocolo
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card } from '@heroui/react'
import { Aviso, PaginaMorador } from '../comum.jsx'

export default function Enviada() {
  const { protocolo } = useParams()
  const navegar = useNavigate()
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(protocolo)
    } catch {
      // Sem https o navegador bloqueia o clipboard: copia do jeito antigo
      const campo = document.createElement('textarea')
      campo.value = protocolo
      document.body.appendChild(campo)
      campo.select()
      document.execCommand('copy')
      campo.remove()
    }
    setCopiado(true)
  }

  return (
    <PaginaMorador>
      <Card>
        <Card.Content className="items-center gap-4 text-center">
          <div className="flex size-20 items-center justify-center rounded-full bg-success text-4xl text-success-foreground">✓</div>
          <h1 className="text-2xl font-bold">Denúncia enviada!</h1>
          <p className="text-muted">Seu número de protocolo</p>
          <p className="font-mono text-4xl font-bold">{protocolo}</p>
          <Button variant="secondary" onPress={copiar}>{copiado ? 'Copiado!' : 'Copiar'}</Button>
          <Aviso tipo="warning">Guarde este número. Só com ele você acompanha a denúncia.</Aviso>
          <Button size="lg" fullWidth onPress={() => navegar(`/acompanhar/${protocolo}`)}>Acompanhar denúncia</Button>
          <Button variant="tertiary" fullWidth onPress={() => navegar('/')}>Fazer outra denúncia</Button>
        </Card.Content>
      </Card>
    </PaginaMorador>
  )
}
