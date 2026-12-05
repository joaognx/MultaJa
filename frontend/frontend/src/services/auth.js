// Sessão do usuário guardada no navegador (localStorage).

export function salvarSessao({ token, perfil, nome }) {
  localStorage.setItem('token', token)
  localStorage.setItem('perfil', perfil)
  localStorage.setItem('nome', nome)
}

export function lerSessao() {
  const token = localStorage.getItem('token')
  if (!token) return null
  return {
    token,
    perfil: localStorage.getItem('perfil'),
    nome: localStorage.getItem('nome'),
  }
}

export function limparSessao() {
  localStorage.removeItem('token')
  localStorage.removeItem('perfil')
  localStorage.removeItem('nome')
}

// Tela inicial de cada perfil.
export function telaInicial(perfil) {
  return perfil === 'ADMIN' ? '/admin/notificacoes' : '/proprietario/notificacoes'
}
