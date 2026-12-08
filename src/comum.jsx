// Pedaços usados em mais de uma tela
import { Alert, Chip, Spinner } from '@heroui/react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { sair } from './api.js'
import Icone from './Icone.jsx'
import { NOME_SITE } from './valores.js'

export function Marca() {
  return (
    <span className="flex items-center gap-2.5 font-bold">
      <span className="flex size-8 items-center justify-center rounded-[10px] bg-accent text-(--lima)">
        <Icone nome="gota" className="size-5" />
      </span>
      {NOME_SITE}
    </span>
  )
}

// "larga" é usada pela Nova denúncia, que tem colunas no computador
export function PaginaMorador({ larga, children }) {
  const largura = larga ? 'max-w-md lg:max-w-[1440px] lg:px-8' : 'max-w-md'
  return (
    <>
      <header className={`mx-auto px-4 pt-5 lg:pt-6 ${largura}`}>
        <div className={`flex items-center justify-between ${larga ? 'lg:h-18 lg:rounded-[20px] lg:bg-surface lg:px-6' : ''}`}>
          <Link to="/"><Marca /></Link>
          <Link to="/acompanhar" className="text-sm font-bold text-(--verde)">
            Acompanhar{larga && <span className="hidden lg:inline"> denúncia</span>}
          </Link>
        </div>
      </header>
      <main className={`mx-auto flex flex-col gap-4 p-4 pt-9 lg:pt-6 ${largura}`}>{children}</main>
    </>
  )
}

export function PaginaTriagem({ children }) {
  const navegar = useNavigate()

  function aoSair() {
    sair()
    navegar('/triagem/entrar')
  }

  const aba = ({ isActive }) =>
    `w-25 rounded-[10px] py-2 text-center text-sm font-bold ${isActive ? 'bg-accent text-white' : 'text-muted'}`

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-8">
      <header className="flex min-h-18 flex-wrap items-center justify-between gap-3 rounded-[20px] bg-surface px-6 py-3">
        <Marca />
        <nav className="flex gap-1 rounded-xl bg-(--suave) p-1">
          <NavLink to="/triagem" end className={aba}>Fila</NavLink>
          <NavLink to="/triagem/painel" className={aba}>Painel</NavLink>
        </nav>
        <button type="button" onClick={aoSair} className="cursor-pointer text-sm font-bold text-muted">Sair</button>
      </header>
      <main className="flex flex-col gap-5 pt-5">{children}</main>
    </div>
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
  ENCAMINHADA: { texto: 'Encaminhada', morador: 'Encaminhada', cor: 'default', classe: 'bg-[#6fb8d6] text-foreground' },
  RESOLVIDA: { texto: 'Resolvida', morador: 'Resolvida', cor: 'default', classe: 'bg-(--lima) text-foreground' },
  DESCARTADA: { texto: 'Descartada', morador: 'Descartada', cor: 'default', classe: 'bg-[#9dafa4] text-foreground' },
}

export function ChipStatus({ status, morador }) {
  const s = STATUS[status]
  return (
    <Chip color={s.cor} variant="primary" className={s.classe}>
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
