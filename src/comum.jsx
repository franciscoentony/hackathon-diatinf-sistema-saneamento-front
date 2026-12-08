// Pedaços usados em mais de uma tela
import { Alert, Button, Chip, Spinner } from '@heroui/react'
import { Link, useNavigate } from 'react-router-dom'
import { sair } from './api.js'
import { NOME_SITE } from './valores.js'

export function PaginaMorador({ children }) {
  return (
    <>
      <div className="bg-accent text-accent-foreground">
        <div className="mx-auto flex max-w-md items-center justify-between p-4">
          <Link to="/" className="text-lg font-bold">{NOME_SITE}</Link>
          <Link to="/acompanhar" className="underline">Acompanhar</Link>
        </div>
      </div>
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4">{children}</main>
    </>
  )
}

export function PaginaTriagem({ children }) {
  const navegar = useNavigate()

  function aoSair() {
    sair()
    navegar('/triagem/entrar')
  }

  return (
    <>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
          <span className="text-lg font-bold">{NOME_SITE} · Triagem</span>
          <nav className="flex items-center gap-4">
            <Link to="/triagem" className="underline">Fila</Link>
            <Link to="/triagem/painel" className="underline">Painel</Link>
            <Button variant="secondary" onPress={aoSair}>Sair</Button>
          </nav>
        </div>
      </div>
      <main className="mx-auto flex max-w-6xl flex-col gap-4 p-4">{children}</main>
    </>
  )
}

export function Aviso({ tipo = 'danger', children }) {
  return (
    <Alert status={tipo}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>{children}</Alert.Description>
      </Alert.Content>
    </Alert>
  )
}

export function Carregando() {
  return (
    <div className="flex justify-center p-8">
      <Spinner size="lg" />
    </div>
  )
}

const STATUS = {
  PENDENTE: { texto: 'Pendente', morador: 'Recebida', cor: 'warning' },
  ENCAMINHADA: { texto: 'Encaminhada', morador: 'Encaminhada', cor: 'accent' },
  RESOLVIDA: { texto: 'Resolvida', morador: 'Resolvida', cor: 'success' },
  DESCARTADA: { texto: 'Descartada', morador: 'Descartada', cor: 'default' },
}

export function ChipStatus({ status, morador }) {
  const s = STATUS[status]
  return (
    <Chip color={s.cor} variant="primary">
      {morador ? s.morador : s.texto}
    </Chip>
  )
}

export function ChipPrioridade({ valor }) {
  let texto = 'Baixa'
  let cor = 'default'
  if (valor >= 60) {
    texto = 'Alta'
    cor = 'danger'
  } else if (valor >= 30) {
    texto = 'Média'
    cor = 'warning'
  }
  return (
    <Chip color={cor} variant="primary">
      {texto}
    </Chip>
  )
}
