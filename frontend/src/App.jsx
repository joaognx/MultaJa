import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import RotaProtegida from './components/RotaProtegida'
import NotificacoesAdmin from './pages/admin/NotificacoesAdmin'
import NovaNotificacao from './pages/admin/NovaNotificacao'
import DetalheAdmin from './pages/admin/DetalheAdmin'
import MinhasNotificacoes from './pages/proprietario/MinhasNotificacoes'
import DetalheProprietario from './pages/proprietario/DetalheProprietario'

// Rotas do sistema. As telas logadas ficam dentro de <RotaProtegida>, que confere
// o login e o perfil e desenha o topo com o botão Sair.

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<RotaProtegida perfil="ADMIN" />}>
          <Route path="/admin/notificacoes" element={<NotificacoesAdmin />} />
          <Route path="/admin/notificacoes/nova" element={<NovaNotificacao />} />
          <Route path="/admin/notificacoes/:id" element={<DetalheAdmin />} />
        </Route>

        <Route element={<RotaProtegida perfil="PROPRIETARIO" />}>
          <Route path="/proprietario/notificacoes" element={<MinhasNotificacoes />} />
          <Route path="/proprietario/notificacoes/:id" element={<DetalheProprietario />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
