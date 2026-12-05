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
        <section className="login-boasvindas">
          <Marca className="login-marca" variante="escura" />

          <div className="login-texto">
            <h1>
              Seu condomínio, <em>sem papelada.</em>
            </h1>
            <p>
              O síndico registra as notificações. Você acompanha as da sua unidade e
              contesta dentro do prazo.
            </p>
          </div>

          {/* O cartão amarelo chegando: a notificação que vem "já" */}
          <div className="cartao-voando" aria-hidden="true">
            <SimboloCartao tamanho={210} corLinhas="var(--creme)" />
          </div>
        </section>

        <section className="login-formulario">
          <form onSubmit={entrar} noValidate={false}>
            <h2>Entrar</h2>
            <p className="login-dica">Use o e-mail cadastrado pela administração do condomínio.</p>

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

            <button type="submit" className="login-botao" disabled={carregando}>
              {carregando && <span className="spinner" aria-hidden="true" />}
              {carregando ? 'Entrando…' : 'Entrar'}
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
