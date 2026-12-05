import { Navigate } from 'react-router-dom'
import { lerSessao, telaInicial } from '../services/auth'
import LayoutApp from './LayoutApp'

// Porteiro do frontend: só mostra a tela se houver login e o perfil for o exigido.
// A segurança de verdade está no Gateway; aqui é para levar a pessoa ao lugar certo.
export default function RotaProtegida({ perfil }) {
  const sessao = lerSessao()

  if (!sessao) {
    return <Navigate to="/login" replace />
  }

  if (sessao.perfil !== perfil) {
    return <Navigate to={telaInicial(sessao.perfil)} replace />
  }

  return <LayoutApp sessao={sessao} />
}
