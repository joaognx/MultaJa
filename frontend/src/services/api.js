import axios from 'axios'

// Todas as chamadas passam pelo Gateway (via proxy do Vite em dev).
const api = axios.create({ baseURL: '/api' })

// TODO (Pessoa 1, domingo): ler o token salvo no login e enviar em toda requisição;
// em resposta 401, limpar o token e mandar para /login.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
