import { StatusContestacao } from './Status'
import { formatarDataHora } from '../utils/formato'

// Texto da contestação e, se já analisada, o resultado com a justificativa.
export default function ContestacaoInfo({ contestacao }) {
  const analisada = contestacao.status !== 'AGUARDANDO_ANALISE'
  return (
    <div className="contestacao">
      <div className="contestacao-topo">
        <StatusContestacao status={contestacao.status} />
        <span className="texto-suave">Enviada em {formatarDataHora(contestacao.dataEnvio)}</span>
      </div>
      <blockquote className="contestacao-texto">{contestacao.texto}</blockquote>

      {analisada && (
        <div className={`resultado resultado-${contestacao.status.toLowerCase()}`}>
          <p className="resultado-titulo">
            {contestacao.status === 'ACEITA'
              ? 'Contestação aceita. A notificação foi encerrada.'
              : 'Contestação rejeitada. A notificação foi encerrada.'}
          </p>
          {contestacao.justificativa && (
            <p>
              <strong>Justificativa da administração:</strong> {contestacao.justificativa}
            </p>
          )}
          {contestacao.dataAnalise && (
            <p className="texto-suave">Analisada em {formatarDataHora(contestacao.dataAnalise)}</p>
          )}
        </div>
      )}
    </div>
  )
}
