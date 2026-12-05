import { Outlet, useNavigate } from 'react-router-dom'
import { limparSessao } from '../services/auth'
import Marca from './Marca'
import './LayoutApp.css'

// Moldura das telas logadas: topo com a marca, quem está logado e o botão Sair.
export default function LayoutApp({ sessao }) {
  const navigate = useNavigate()

  function sair() {
    limparSessao()
    navigate('/login', { replace: true })
  }

  const papel = sessao.perfil === 'ADMIN' ? 'Administração' : 'Proprietário'

  return (
    <div className="app">
      <header className="app-topo">
        <Marca className="app-marca" variante="escura" />
        <div className="app-usuario">
          <span className="app-nome">
            {sessao.nome}
            <span className="app-papel">{papel}</span>
          </span>
          <button type="button" className="app-sair" onClick={sair}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="m16 17 5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            Sair
          </button>
        </div>
      </header>

      <main className="app-conteudo">
        <Outlet />
      </main>
    </div>
  )
}
