// Tela 4: login da triagem
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Input, Label, TextField } from '@heroui/react'
import { entrar } from '../api.js'
import { Aviso, Marca } from '../comum.jsx'

export default function Entrar() {
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function aoEnviar(evento) {
    evento.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await entrar(email, senha)
      navegar('/triagem')
    } catch (e) {
      setErro(e.status === 400 ? 'E-mail ou senha incorretos' : 'Não foi possível falar com o servidor.')
      setEnviando(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm gap-4 p-6">
        <Card.Header>
          <Card.Title>
            <Marca />
          </Card.Title>
          <Card.Description>Triagem</Card.Description>
        </Card.Header>
        <Card.Content>
          <form onSubmit={aoEnviar} className="flex flex-col gap-4">
            <TextField type="email" isRequired fullWidth value={email} onChange={setEmail}>
              <Label>E-mail</Label>
              <Input className="h-12" />
            </TextField>
            <TextField type="password" isRequired fullWidth value={senha} onChange={setSenha}>
              <Label>Senha</Label>
              <Input className="h-12" />
            </TextField>
            {erro && <Aviso>{erro}</Aviso>}
            <Button type="submit" fullWidth className="h-13 text-base" isDisabled={enviando}>Entrar</Button>
          </form>
        </Card.Content>
      </Card>
    </main>
  )
}
