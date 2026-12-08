// Tela 1: o morador envia a denúncia
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Label, ListBox, Select, TextArea } from '@heroui/react'
import { criarDenuncia } from '../api.js'
import { Aviso, PaginaMorador } from '../comum.jsx'
import Mapa from '../Mapa.jsx'
import Icone from '../Icone.jsx'
import { CATEGORIAS, MUNICIPIOS } from '../valores.js'

// Reduz a foto (lado maior 1600 px, JPEG) antes de enviar
async function reduzirFoto(arquivo) {
  const imagem = new Image()
  imagem.src = URL.createObjectURL(arquivo)
  await imagem.decode()

  const escala = Math.min(1, 1600 / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(imagem.width * escala)
  tela.height = Math.round(imagem.height * escala)
  tela.getContext('2d').drawImage(imagem, 0, 0, tela.width, tela.height)
  URL.revokeObjectURL(imagem.src)

  return new Promise((resolver) => tela.toBlob(resolver, 'image/jpeg', 0.8))
}

export default function NovaDenuncia() {
  const navegar = useNavigate()
  const [foto, setFoto] = useState(null)
  const [previa, setPrevia] = useState('')
  const [posicao, setPosicao] = useState(null)
  const [municipio, setMunicipio] = useState(null)
  const [categoria, setCategoria] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erroLocal, setErroLocal] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function escolherFoto(evento) {
    const arquivo = evento.target.files[0]
    if (!arquivo) return
    try {
      const menor = await reduzirFoto(arquivo)
      setFoto(menor)
      setPrevia(URL.createObjectURL(menor))
      setErro('')
    } catch {
      setErro('Não deu para abrir essa foto. Tente outra.')
    }
  }

  function usarLocalizacao() {
    const falhou = () => setErroLocal('Não achamos sua localização. Toque no mapa para marcar o local.')
    if (!navigator.geolocation) return falhou()
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPosicao({ lat: p.coords.latitude, lng: p.coords.longitude })
        setErroLocal('')
      },
      falhou,
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  async function enviar() {
    const falta = []
    if (!foto) falta.push('foto')
    if (!posicao) falta.push('local no mapa')
    if (!municipio) falta.push('município')
    if (!categoria) falta.push('tipo do problema')
    if (falta.length > 0) return setErro(`Falta: ${falta.join(', ')}.`)

    const formulario = new FormData()
    formulario.append('foto', foto, 'foto.jpg')
    formulario.append('latitude', posicao.lat.toFixed(6))
    formulario.append('longitude', posicao.lng.toFixed(6))
    formulario.append('municipio', municipio)
    formulario.append('categoria', categoria)
    formulario.append('descricao', descricao)

    setErro('')
    setEnviando(true)
    try {
      const resposta = await criarDenuncia(formulario)
      navegar(`/enviada/${resposta.protocolo}`)
    } catch (e) {
      setErro(e.status === 400 ? e.message : 'Não deu para enviar. Confira a internet e tente de novo.')
      setEnviando(false)
    }
  }

  const cartao = 'gap-3 p-4 lg:p-6'

  return (
    <PaginaMorador larga>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1.15fr)] lg:items-stretch lg:gap-5">
        <div className="mb-2 lg:row-span-3 lg:pt-4">
          <h1 className="titulo text-[32px] leading-[38px] lg:text-[40px] lg:leading-[48px]">
            Viu um problema
            <br />
            no rio? <span className="text-(--verde)">Avise.</span>
          </h1>
          <p className="mt-3 text-muted lg:mt-5">Você não precisa dizer quem é.</p>
        </div>

        <Card className={cartao}>
          <Card.Header>
            <Card.Title>1. Foto</Card.Title>
          </Card.Header>
          <Card.Content className="flex flex-1 flex-col gap-3">
            {previa && <img src={previa} alt="Foto escolhida" className="max-h-72 w-full rounded-xl object-cover" />}
            <label
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-(--verde)/50 bg-default font-bold text-(--verde) has-focus-visible:outline-2 ${
                previa ? 'h-13' : 'min-h-28 flex-1'
              }`}
            >
              {!previa && <Icone nome="camera" className="size-8" />}
              {previa ? 'Trocar foto' : 'Tirar ou escolher foto'}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={escolherFoto} />
            </label>
          </Card.Content>
        </Card>

        <Card className={cartao}>
          <Card.Header>
            <Card.Title>2. Onde é o problema?</Card.Title>
          </Card.Header>
          <Card.Content className="gap-3">
            {/* No celular o botão fica abaixo do mapa; no computador, em vidro sobre ele */}
            <div className="relative flex flex-col gap-3">
              <Mapa posicao={posicao} aoMarcar={setPosicao} altura="h-50 lg:h-59" />
              <button
                type="button"
                onClick={usarLocalizacao}
                className="flex h-13 cursor-pointer items-center justify-center gap-2 rounded-xl bg-default px-5 font-bold text-accent botao-mapa lg:absolute lg:top-4 lg:left-4 lg:text-foreground"
              >
                <Icone nome="alvo" />
                Usar minha localização
              </button>
            </div>
            {erroLocal && <Aviso tipo="warning">{erroLocal}</Aviso>}
            <p className="text-sm text-muted">Toque no mapa ou arraste o pino para ajustar.</p>
            <Select fullWidth placeholder="Escolha" value={municipio} onChange={setMunicipio}>
              <Label className="font-bold">Em qual município?</Label>
              <Select.Trigger className="min-h-12 items-center">
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {MUNICIPIOS.map((m) => (
                    <ListBox.Item key={m} id={m} textValue={m}>{m}</ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          </Card.Content>
        </Card>

        <Card className={cartao}>
          <Card.Header>
            <Card.Title>3. O que você viu?</Card.Title>
          </Card.Header>
          <Card.Content>
            <div role="radiogroup" aria-label="Tipo do problema" className="flex flex-col gap-2">
              {CATEGORIAS.map((c) => (
                <label
                  key={c.id}
                  className={`flex min-h-13 cursor-pointer items-center gap-3 rounded-xl px-4 has-focus-visible:outline-2 ${
                    categoria === c.id ? 'border-2 border-(--verde) bg-default font-bold' : 'border border-[#8a998d]'
                  }`}
                >
                  <input
                    type="radio"
                    name="categoria"
                    className="sr-only"
                    checked={categoria === c.id}
                    onChange={() => setCategoria(c.id)}
                  />
                  <Icone nome={c.id} className="size-6 text-(--verde)" />
                  <span className="flex-1">{c.nome}</span>
                  {categoria === c.id && <Icone nome="certo" className="size-6 text-(--verde)" />}
                </label>
              ))}
            </div>
          </Card.Content>
        </Card>

        <Card className={cartao}>
          <Card.Header>
            <Card.Title>4. Quer contar mais? (opcional)</Card.Title>
          </Card.Header>
          <Card.Content className="flex flex-1 flex-col gap-3">
            <TextArea
              aria-label="Quer contar mais? (opcional)"
              fullWidth
              className="min-h-28 flex-1 resize-none"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
            <p className="text-sm text-muted">Não escreva seu nome nem telefone.</p>
          </Card.Content>
        </Card>

        {/* No celular fica presa no rodapé */}
        <div className="vidro barra-envio sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-col gap-3 p-4 pt-5 lg:static lg:col-span-2 lg:col-start-2 lg:m-0 lg:items-end lg:p-0">
          {erro && <Aviso>{erro}</Aviso>}
          <Button fullWidth className="h-13 text-base lg:w-65" isDisabled={enviando} onPress={enviar}>
            {enviando ? 'Enviando…' : 'Enviar denúncia'}
            <Icone nome="seta" />
          </Button>
        </div>
      </div>
    </PaginaMorador>
  )
}
