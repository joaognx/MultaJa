import { STATUS_CONTESTACAO, STATUS_NOTIFICACAO } from '../utils/formato'

// Etiqueta colorida de status. As cores ficam no index.css (classes .status-*).
export function StatusNotificacao({ status }) {
  return <span className={`status status-${status.toLowerCase()}`}>{STATUS_NOTIFICACAO[status] ?? status}</span>
}

export function StatusContestacao({ status }) {
  const classe = status.toLowerCase().replace('_', '-')
  return <span className={`status status-${classe}`}>{STATUS_CONTESTACAO[status] ?? status}</span>
}
