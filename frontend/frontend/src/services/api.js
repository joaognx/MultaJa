import axios from 'axios'
import { lerSessao, limparSessao } from './auth'

// Todas as chamadas passam pelo Gateway (via proxy do Vite em dev).
const api = axios.create({ baseURL: '/api' })

// Envia o token em toda requisição.
api.interceptors.request.use((config) => {
  const sessao = lerSessao()
  if (sessao) config.headers.Authorization = `Bearer ${sessao.token}`
  return config
})

// 401 = token ausente, inválido ou expirado: encerra a sessão e volta ao login.
// A própria tela de login trata o 401 de senha errada, por isso fica de fora.
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const ehLogin = erro.config?.url?.includes('/auth/login')
    if (erro.response?.status === 401 && !ehLogin) {
      limparSessao()
      window.location.assign('/login?expirou=1')
    }
    return Promise.reject(erro)
  },
)

export default api
