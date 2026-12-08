import { Navigate, Route, Routes } from 'react-router-dom'
import NovaDenuncia from './telas/NovaDenuncia.jsx'
import Enviada from './telas/Enviada.jsx'
import Acompanhar from './telas/Acompanhar.jsx'
import Entrar from './telas/Entrar.jsx'
import Fila from './telas/Fila.jsx'
import Conferir from './telas/Conferir.jsx'
import Painel from './telas/Painel.jsx'
import { pegarToken } from './api.js'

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
      <Route path="/triagem/entrar" element={<Entrar />} />
      <Route path="/triagem" element={<Protegida><Fila /></Protegida>} />
      <Route path="/triagem/painel" element={<Protegida><Painel /></Protegida>} />
      <Route path="/triagem/denuncias/:id" element={<Protegida><Conferir /></Protegida>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
