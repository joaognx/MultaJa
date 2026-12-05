import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import { lerSessao, salvarSessao, telaInicial } from '../services/auth'
import Marca, { SimboloCartao } from '../components/Marca'
import './Login.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const sessaoExpirou = params.get('expirou') === '1'

  // Quem já está logado vai direto para a sua tela inicial.
  const sessao = lerSessao()
  if (sessao) {
    return <Navigate to={telaInicial(sessao.perfil)} replace />
  }

  async function entrar(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      const resposta = await api.post('/auth/login', { email, senha })
      salvarSessao(resposta.data)
      navigate(telaInicial(resposta.data.perfil), { replace: true })
    } catch (err) {
      if (err.response?.status === 401) {
        setErro('E-mail ou senha incorretos. Confira os dados e tente de novo.')
      } else {
        setErro('O servidor não respondeu. Verifique se o sistema está no ar e tente de novo.')
      }
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="login">
      <div className="login-cartao">
        <section className="login-arte" aria-hidden="true">
          <Marca className="login-arte-marca" />
          <IlustracaoCondominio />
          <p className="login-arte-frase">
            Seu condomínio, <br />
            sem papelada<span>.</span>
          </p>
        </section>

        <section className="login-formulario">
          <form onSubmit={entrar} noValidate={false}>
            <span className="login-selo" aria-hidden="true">
              <SimboloCartao tamanho={34} />
            </span>
            <h2>Bem-vindo de volta</h2>
            <p className="login-dica">Entre para acompanhar as notificações do condomínio.</p>

            {sessaoExpirou && !erro && (
              <p className="login-aviso" role="status">
                Sua sessão expirou. Entre de novo para continuar.
              </p>
            )}

            <div className={erro ? 'campo campo-erro' : 'campo'}>
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="nome@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(erro)}
                aria-describedby={erro ? 'login-erro' : undefined}
                required
                autoFocus
              />
            </div>

            <div className={erro ? 'campo campo-erro' : 'campo'}>
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type={mostrarSenha ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                aria-invalid={Boolean(erro)}
                aria-describedby={erro ? 'login-erro' : undefined}
                required
              />
              <button
                type="button"
                className="campo-olho"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                aria-pressed={mostrarSenha}
              >
                <IconeOlho visivel={!mostrarSenha} />
                <IconeOlhoFechado visivel={mostrarSenha} />
              </button>
            </div>

            <p id="login-erro" className="login-erro" role="alert" aria-live="assertive">
              {erro && (
                <>
                  <IconeAlerta />
                  {erro}
                </>
              )}
            </p>

            <button type="submit" className="botao botao-principal login-botao" disabled={carregando}>
              {carregando && <span className="spinner" aria-hidden="true" />}
              {carregando ? 'Entrando…' : 'Entrar'}
              {!carregando && <span aria-hidden="true">→</span>}
            </button>

            <p className="login-rodape">
              Ainda não tem acesso? Peça à administração do condomínio.
            </p>
          </form>
        </section>
      </div>
    </main>
  )
}

// Ilustração: os prédios do condomínio, uma unidade acesa em vermelho
// e a notificação (o cartão vermelho) saindo dela.
function IlustracaoCondominio() {
  const janelas = []
  for (let linha = 0; linha < 6; linha++) {
    for (let coluna = 0; coluna < 3; coluna++) {
      const acesa = linha === 2 && coluna === 2
      janelas.push(
        <rect
          key={`${linha}-${coluna}`}
          x={110 + coluna * 30}
          y={142 + linha * 34}
          width="18"
          height="20"
          rx="2"
          fill={acesa ? 'var(--vermelho)' : 'var(--pedra)'}
          opacity={acesa ? 1 : 0.28}
        />,
      )
    }
  }

  return (
    <svg className="login-ilustracao" viewBox="0 0 480 400" role="presentation">
      <ellipse cx="240" cy="364" rx="196" ry="13" fill="var(--tinta)" opacity="0.1" />

      {/* prédio de trás */}
      <rect x="196" y="196" width="92" height="168" fill="#3a3a37" />
      {[0, 1, 2, 3].map((l) =>
        [0, 1].map((c) => (
          <rect key={`b${l}${c}`} x={216 + c * 32} y={216 + l * 34} width="18" height="20" rx="2" fill="var(--pedra)" opacity="0.18" />
        )),
      )}

      {/* prédio da frente */}
      <rect x="92" y="122" width="122" height="242" fill="var(--tinta)" />
      {janelas}
      <rect x="138" y="330" width="30" height="34" fill="var(--pedra)" opacity="0.28" />

      {/* trajeto da notificação */}
      <path
        d="M196 220 C 250 200, 270 120, 318 132"
        fill="none"
        stroke="var(--vermelho)"
        strokeWidth="3"
        strokeDasharray="2 9"
        strokeLinecap="round"
      />

      {/* cartão vermelho */}
      <g className="login-ilustracao-cartao">
        <g stroke="var(--tinta)" strokeWidth="7" strokeLinecap="round">
          <line x1="292" y1="168" x2="318" y2="168" />
          <line x1="284" y1="186" x2="310" y2="186" />
          <line x1="296" y1="204" x2="322" y2="204" />
        </g>
        <g transform="rotate(12 384 180)">
          <rect x="330" y="96" width="112" height="160" rx="12" fill="var(--vermelho)" />
          <path d="M354 208 L386 180 L418 208 V238 H354 Z" fill="var(--branco)" />
          <rect x="378" y="218" width="16" height="20" fill="var(--vermelho)" />
        </g>
      </g>
    </svg>
  )
}

function IconeOlho({ visivel }) {
  return (
    <svg className={visivel ? 'icone icone-visivel' : 'icone'} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function IconeOlhoFechado({ visivel }) {
  return (
    <svg className={visivel ? 'icone icone-visivel' : 'icone'} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c4.84 0 8.4 3.03 9.94 6.65a1 1 0 0 1 0 .7 10.8 10.8 0 0 1-1.44 2.49" />
      <path d="M14.08 14.16a3 3 0 0 1-4.24-4.24" />
      <path d="M17.48 17.5A10.75 10.75 0 0 1 2.06 12.35a1 1 0 0 1 0-.7 10.8 10.8 0 0 1 4.45-5.14" />
      <path d="m2 2 20 20" />
    </svg>
  )
}

function IconeAlerta() {
  return (
    <svg className="icone-alerta" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  )
}
