import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import NovaDenuncia from './telas/NovaDenuncia.jsx'
import Enviada from './telas/Enviada.jsx'
import Acompanhar from './telas/Acompanhar.jsx'
import Entrar from './telas/Entrar.jsx'
import Fila from './telas/Fila.jsx'
import Conferir from './telas/Conferir.jsx'
import { Carregando } from './comum.jsx'
import { pegarToken } from './api.js'

// O painel só é baixado quando alguém abre: o morador no 4G não carrega os gráficos
const Painel = lazy(() => import('./telas/Painel.jsx'))
const Apresentacao = lazy(() => import('./telas/Apresentacao.jsx'))

// Só entra na triagem quem fez login
function Protegida({ children }) {
  return pegarToken() ? children : <Navigate to="/triagem/entrar" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<NovaDenuncia />} />
      <Route path="/enviada/:protocolo" element={<Enviada />} />
      <Route path="/acompanhar" element={<Acompanhar />} />
      <Route path="/acompanhar/:protocolo" element={<Acompanhar />} />
      <Route path="/apresentacao" element={<Suspense fallback={<Carregando />}><Apresentacao /></Suspense>} />
      <Route path="/triagem/entrar" element={<Entrar />} />
      <Route path="/triagem" element={<Protegida><Fila /></Protegida>} />
      <Route path="/triagem/painel" element={<Protegida><Suspense fallback={<Carregando />}><Painel /></Suspense></Protegida>} />
      <Route path="/triagem/denuncias/:id" element={<Protegida><Conferir /></Protegida>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
