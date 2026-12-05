import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import RotaProtegida from './components/RotaProtegida'

// Rotas do sistema. Cada página fica em src/pages:
//   Pessoa 1: Login            Pessoa 2: telas do Administrador     Pessoa 3: telas do Proprietário
// As telas logadas ficam dentro de <RotaProtegida>, que confere o login e o perfil
// e desenha o topo com o botão Sair. Basta trocar o EmConstrucao pela página real.
function EmConstrucao({ titulo }) {
  return <h2 className="titulo-secao">{titulo} — em construção</h2>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<RotaProtegida perfil="ADMIN" />}>
          <Route path="/admin/notificacoes" element={<EmConstrucao titulo="Admin: notificações" />} />
          <Route path="/admin/notificacoes/nova" element={<EmConstrucao titulo="Admin: nova notificação" />} />
          <Route path="/admin/notificacoes/:id" element={<EmConstrucao titulo="Admin: detalhe" />} />
        </Route>

        <Route element={<RotaProtegida perfil="PROPRIETARIO" />}>
          <Route path="/proprietario/notificacoes" element={<EmConstrucao titulo="Minhas notificações" />} />
          <Route path="/proprietario/notificacoes/:id" element={<EmConstrucao titulo="Detalhe / contestação" />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
