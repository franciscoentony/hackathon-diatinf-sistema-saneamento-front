// Página de apresentação do sistema. Os números vêm de docs/01, 02, 07, 08 e 14.
import { Link } from 'react-router-dom'
import { Marca } from '../comum.jsx'
import Icone from '../Icone.jsx'
import { NOME_SITE } from '../valores.js'

const PROVAS = [
  ['3 de 3', 'estações medidas estavam acima do limite de coliformes: Taipu, Ceará-Mirim e Extremoz.'],
  ['2012', 'é o ano da última medição da série (de novembro de 2008 a agosto de 2012).'],
  ['2011', 'é o ano do cadastro de poluidores, que ainda tem áreas sem vistoria.'],
  ['0%', 'de coleta de esgoto registrada em Taipu, onde 65,5% da população é rural.'],
]

const PASSOS = [
  ['O morador avisa', 'Foto, local no mapa, município e tipo do problema, pelo celular e sem se identificar.'],
  ['O sistema organiza', 'Apaga os metadados da foto, calcula a prioridade, salva como pendente e entrega um protocolo.'],
  ['A triagem confere', 'A equipe entra com e-mail e senha e vê a fila ordenada por prioridade.'],
  ['Encaminha ou descarta', 'Vai para o órgão responsável, ou é descartada com o motivo escrito.'],
  ['O morador acompanha', 'Pelo protocolo, vê a linha do tempo, o órgão ou o motivo, até a denúncia ser resolvida.'],
]

const PESOS = [
  [40, 'Gravidade', 'medida pela categoria'],
  [25, 'Ponto crítico', 'medido pelo município'],
  [20, 'Vulnerabilidade', 'ainda não medida: vale 0'],
  [15, 'Recorrência', 'denúncias num raio de 500 m em 30 dias'],
]

const METAS = [
  ['Denúncias registradas', '150', 'cerca de 25 por mês'],
  ['Denúncias validadas', '90%', 'conferidas pelos órgãos'],
  ['Primeira resposta', 'até 3', 'dias úteis, em média'],
  ['Denúncias resolvidas', '60%', 'das validadas'],
  ['Municípios com denúncia', '8 de 16', 'metade da bacia'],
]

const MANTEM = [
  ['Gestão do site', 'IGARN'],
  ['Acompanhamento', 'Comitê da Bacia'],
  ['Verificação', 'Técnicos do IDEMA, do IGARN e dos municípios'],
  ['Manutenção técnica', 'IFRN, com extensão e bolsas'],
  ['Infraestrutura e recursos', 'SEMARH e IGARN'],
]

const secao = 'mx-auto w-full max-w-[1600px] px-5 py-14 lg:px-12 lg:py-24'
const titulo = 'titulo text-4xl lg:text-6xl'
const fonte = 'text-sm text-muted'

function Botoes() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Link to="/" className="flex h-14 items-center justify-center gap-2 rounded-xl bg-accent px-7 text-lg font-bold text-white">
        Fazer uma denúncia
        <Icone nome="seta" />
      </Link>
      <Link to="/triagem" className="flex h-14 items-center justify-center rounded-xl bg-default px-7 text-lg font-bold text-accent">
        Área da triagem
      </Link>
    </div>
  )
}

export default function Apresentacao() {
  return (
    <main className="text-lg lg:text-xl">
      <section className={`${secao} flex min-h-svh flex-col justify-between gap-12 lg:py-12`}>
        <Marca />
        <div className="flex flex-col gap-8">
          <h1 className="titulo text-6xl leading-[0.95] sm:text-8xl lg:text-[10rem]">{NOME_SITE}</h1>
          <p className="max-w-3xl text-2xl lg:text-4xl">
            O morador denuncia poluição no Rio Ceará-Mirim sem se identificar, e{' '}
            <span className="font-bold text-(--verde)">acompanha o que foi feito.</span>
          </p>
          <Botoes />
        </div>
        <p className={fonte}>Hackathon DIATINF, IFRN. Desafio do Comitê da Bacia Hidrográfica do Rio Ceará-Mirim.</p>
      </section>

      <section className={secao}>
        <h2 className={`${titulo} max-w-4xl`}>O que se vê no rio não chega a quem decide.</h2>
        <p className="mt-6 max-w-3xl">
          Já existem canais para denunciar (Fale conosco do IGARN, ouvidoria do IDEMA e Fala.BR), mas estão separados e não se ligam
          ao mapa da bacia. O SIGHMA-RN mostra o mapa, mas não recebe denúncias.
        </p>
        <div className="mt-10 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col justify-between gap-6 rounded-[20px] bg-accent p-7 text-white lg:p-10">
            <p className="titulo text-8xl leading-none text-(--lima) lg:text-[11rem]">110×</p>
            <p className="text-2xl lg:text-3xl">
              o limite de contaminação fecal, no pior ponto medido: 110.000 contra 1.000 NMP por 100 mL, logo abaixo da cidade de
              Ceará-Mirim e da Usina São Francisco.
            </p>
            <p className="text-sm text-[#c9d8ce]">Estação CEA03. Fonte: slides do CBH-CM na abertura do hackathon.</p>
          </div>
          <div className="rounded-[20px] bg-surface p-7 lg:p-10">
            <ul className="divide-y divide-separator">
              {PROVAS.map(([valor, texto]) => (
                <li key={valor} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 py-4 first:pt-0 lg:grid-cols-[9rem_1fr]">
                  <strong className="titulo text-3xl lg:text-5xl">{valor}</strong>
                  <span>{texto}</span>
                </li>
              ))}
            </ul>
            <p className={`${fonte} mt-4`}>
              Fonte: slides do CBH-CM. A bacia tem 2.635,70 km² e 16 municípios, de Lajes a Extremoz (documento do IGARN).
            </p>
          </div>
        </div>
      </section>

      <section className="bg-surface">
        <div className={`${secao} grid gap-10 lg:grid-cols-[1fr_1.6fr]`}>
          <div>
            <h2 className={titulo}>Como funciona</h2>
            <p className="mt-6 text-muted">
              Pendente, depois encaminhada, depois resolvida. Ou descartada, sempre com motivo. Uma denúncia não é prova: só vale
              depois de conferida.
            </p>
          </div>
          <ol className="divide-y divide-separator">
            {PASSOS.map(([nome, texto], i) => (
              <li key={nome} className="grid grid-cols-[3rem_1fr] gap-4 py-6 first:pt-0 lg:grid-cols-[5rem_1fr]">
                <span className="titulo text-4xl leading-none text-(--verde) lg:text-6xl">{i + 1}</span>
                <div>
                  <h3 className="text-2xl font-bold">{nome}</h3>
                  <p className="mt-1">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${secao} grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]`}>
        <div>
          <h2 className={titulo}>Feito para o celular de quem mora perto do rio.</h2>
          <p className="mt-6 max-w-2xl">
            Sem cadastro, sem nome, sem telefone. O sistema não guarda nada que identifique o morador. A equipe de triagem trabalha no
            computador, com a fila, a conferência e o painel.
          </p>
        </div>
        {/* A própria tela de denúncia, vazia, só para mostrar */}
        <div className="mx-auto w-full max-w-[390px] overflow-hidden rounded-[32px] bg-accent p-2">
          <iframe
            title="Tela de nova denúncia no celular"
            src={`${import.meta.env.BASE_URL}#/`}
            loading="lazy"
            tabIndex={-1}
            className="pointer-events-none h-[700px] w-full rounded-3xl bg-background"
          />
        </div>
      </section>

      <section className="bg-surface">
        <div className={`${secao} grid gap-12 lg:grid-cols-2`}>
          <div>
            <h2 className={titulo}>O que a triagem vê no painel</h2>
            <ul className="mt-8 divide-y divide-separator">
              <li className="py-4">Quantas denúncias chegaram, quantas foram validadas e resolvidas.</li>
              <li className="py-4">Mapa de calor, sem as descartadas.</li>
              <li className="py-4">Totais por status, categoria, município e dia.</li>
              <li className="py-4">Exportação em planilha e importação de dados oficiais.</li>
            </ul>
          </div>
          <div>
            <h2 className={titulo}>Quem entra na frente</h2>
            <p className="mt-6">Cada denúncia recebe uma prioridade de 0 a 100.</p>
            <ul className="mt-6 flex flex-col gap-5">
              {PESOS.map(([peso, nome, comoMede]) => {
                const naoMedido = nome === 'Vulnerabilidade'
                return (
                  <li key={nome}>
                    <p className="flex flex-wrap items-baseline gap-x-3">
                      <strong className="titulo w-20 text-3xl">{peso}%</strong>
                      <strong>{nome}</strong>
                      <span className={naoMedido ? 'font-bold text-danger' : 'text-muted'}>{comoMede}</span>
                    </p>
                    <span className="mt-2 block h-3 rounded-full bg-(--suave)">
                      <span
                        className={`block h-full rounded-full ${naoMedido ? 'bg-[#9dafa4]' : 'bg-(--verde)'}`}
                        style={{ width: `${(peso / 40) * 100}%` }}
                      />
                    </span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-6">Alta a partir de 60, média de 30 a 59, baixa abaixo de 30. Hoje o máximo possível é 80.</p>
            <p className="mt-4 rounded-xl bg-default p-4 font-bold">
              Regra inicial, a validar com o Comitê. Os pesos são da equipe de Gestão Pública; a forma de medir é proposta técnica.
            </p>
            <p className={`${fonte} mt-3`}>Base dos critérios: Dantas et al. (2025), XXVI Simpósio Brasileiro de Recursos Hídricos.</p>
          </div>
        </div>
      </section>

      <section className={`${secao} grid gap-12 lg:grid-cols-[1.4fr_1fr]`}>
        <div>
          <h2 className={titulo}>Metas para os 6 primeiros meses</h2>
          <p className="mt-4 font-bold text-danger">São metas, não resultados.</p>
          <ul className="mt-6 divide-y divide-[#8a998d]">
            {METAS.map(([nome, meta, detalhe]) => (
              <li key={nome} className="grid grid-cols-[1fr_auto] items-center gap-4 py-4">
                <div>
                  <p className="font-bold">{nome}</p>
                  <p className="text-muted">{detalhe}</p>
                </div>
                <strong className="titulo text-4xl lg:text-6xl">{meta}</strong>
              </li>
            ))}
          </ul>
          <p className={`${fonte} mt-3`}>Fonte: estimativas da equipe de Gestão Pública.</p>
        </div>
        <div className="self-start rounded-[20px] bg-accent p-7 text-white lg:p-10">
          <h2 className="titulo text-3xl lg:text-4xl">Quem mantém depois</h2>
          <p className="mt-2 text-base text-[#c9d8ce]">Proposta da equipe de Gestão Pública.</p>
          <dl className="mt-6 flex flex-col gap-5">
            {MANTEM.map(([papel, quem]) => (
              <div key={papel}>
                <dt className="text-base text-(--lima)">{papel}</dt>
                <dd className="font-bold">{quem}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-surface">
        <div className={`${secao} flex flex-col items-start gap-8`}>
          <h2 className={titulo}>
            Viu um problema no rio? <span className="text-(--verde)">Avise.</span>
          </h2>
          <Botoes />
        </div>
      </section>
    </main>
  )
}
