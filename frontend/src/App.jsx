import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'

// Esqueleto de rotas. Cada página fica em src/pages:
//   Pessoa 1: Login            Pessoa 2: telas do Administrador     Pessoa 3: telas do Proprietário
// TODO (Pessoa 1): proteger /admin/* e /proprietario/* pelo perfil salvo no login.
function EmConstrucao({ titulo }) {
  return <h2>{titulo} — em construção</h2>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/notificacoes" element={<EmConstrucao titulo="Admin: notificações" />} />
        <Route path="/admin/notificacoes/nova" element={<EmConstrucao titulo="Admin: nova notificação" />} />
        <Route path="/admin/notificacoes/:id" element={<EmConstrucao titulo="Admin: detalhe" />} />
        <Route path="/proprietario/notificacoes" element={<EmConstrucao titulo="Minhas notificações" />} />
        <Route path="/proprietario/notificacoes/:id" element={<EmConstrucao titulo="Detalhe / contestação" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
