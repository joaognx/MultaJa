// Textos e formatação de datas usados pelas telas de notificação.

export const TIPOS = {
  BARULHO: 'Barulho',
  ANIMAIS: 'Animais',
  LIXO: 'Lixo',
  ESTACIONAMENTO: 'Estacionamento',
  AREA_COMUM: 'Área comum',
  OUTRO: 'Outro',
}

export const STATUS_NOTIFICACAO = {
  PENDENTE: 'Pendente',
  CONTESTADA: 'Contestada',
  ENCERRADA: 'Encerrada',
}

export const STATUS_CONTESTACAO = {
  AGUARDANDO_ANALISE: 'Aguardando análise',
  ACEITA: 'Aceita',
  REJEITADA: 'Rejeitada',
}

// O backend manda LocalDate ("2026-12-04") e LocalDateTime ("2026-12-04T10:30:00.123456"),
// sem fuso. Os dois são montados no horário local, para não "voltar um dia" em UTC-3.
export function lerData(valor) {
  if (!valor) return null
  const [data, hora = '00:00:00'] = valor.split('T')
  const [ano, mes, dia] = data.split('-').map(Number)
  const [h, m, s] = hora.split(':')
  return new Date(ano, mes - 1, dia, Number(h), Number(m), Math.floor(Number(s ?? 0)))
}

const fmtData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const fmtDataHora = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatarData(valor) {
  const d = lerData(valor)
  return d ? fmtData.format(d) : '—'
}

export function formatarDataHora(valor) {
  const d = lerData(valor)
  return d ? fmtDataHora.format(d).replace(',', ' às') : '—'
}

// Hoje no formato do <input type="date"> (para limitar a data da ocorrência).
export function hojeISO() {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

// Situação do prazo de contestação (5 dias corridos após o registro, calculado no backend).
export function situacaoPrazo(notificacao, agora = new Date()) {
  const prazo = lerData(notificacao.prazoContestacao)
  if (!prazo) return { aberto: false, prazo: null, restante: '' }
  const ms = prazo - agora
  const aberto = notificacao.status === 'PENDENTE' && ms > 0
  let restante = ''
  if (ms > 0) {
    const horas = Math.floor(ms / 3_600_000)
    const dias = Math.floor(horas / 24)
    if (dias >= 1) restante = dias === 1 ? 'falta 1 dia' : `faltam ${dias} dias`
    else if (horas >= 1) restante = horas === 1 ? 'falta 1 hora' : `faltam ${horas} horas`
    else restante = 'falta menos de 1 hora'
  }
  return { aberto, prazo, restante }
}

// Nome da unidade: usa o campo do backend se existir; senão, o mapa de unidades (admin)
// ou o número da unidade.
export function nomeUnidade(notificacao, unidadesPorId) {
  return (
    notificacao.unidadeIdentificacao ??
    unidadesPorId?.[notificacao.unidadeId]?.identificacao ??
    `Unidade ${notificacao.unidadeId}`
  )
}

// Mensagem de erro clara a partir da resposta do backend (ErrorResponse do módulo :util).
export function mensagemErro(err, padrao = 'Não foi possível concluir a ação.') {
  const status = err?.response?.status
  const mensagem = err?.response?.data?.mensagem
  if (mensagem) return mensagem
  if (!err?.response) return 'O servidor não respondeu. Verifique se o sistema está no ar e tente de novo.'
  if (status === 403) return 'Você não tem acesso a este conteúdo.'
  if (status === 404) return 'Não encontramos o que você procurou. Ele pode ter sido removido.'
  if (status >= 500) return 'O servidor encontrou um erro ao processar o pedido. Tente de novo em instantes.'
  return padrao
}
