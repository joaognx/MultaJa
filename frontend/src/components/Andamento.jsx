import { STATUS_CONTESTACAO, formatarDataHora, situacaoPrazo } from '../utils/formato'

// Linha do tempo da notificação: registro → prazo/contestação → análise → encerramento.
// visao = 'admin' ou 'proprietario' (muda só o texto de quem contestou).
export default function Andamento({ notificacao, contestacao, contestacaoIndisponivel, visao }) {
  const prazo = situacaoPrazo(notificacao)
  const quem = visao === 'admin' ? 'O proprietário' : 'Você'
  const etapas = []

  etapas.push({
    titulo: 'Notificação registrada',
    detalhe: formatarDataHora(notificacao.dataRegistro),
    estado: 'feito',
  })

  if (contestacaoIndisponivel) {
    etapas.push({
      titulo: 'Contestação',
      detalhe: 'Informação indisponível no momento.',
      estado: 'indisponivel',
    })
  } else if (contestacao) {
    etapas.push({
      titulo: `${quem} contestou`,
      detalhe: formatarDataHora(contestacao.dataEnvio),
      estado: 'feito',
    })
    if (contestacao.status === 'AGUARDANDO_ANALISE') {
      etapas.push({
        titulo: 'Análise da administração',
        detalhe: visao === 'admin' ? 'Aguardando a sua resposta.' : 'Aguardando a resposta da administração.',
        estado: 'atual',
      })
    } else {
      etapas.push({
        titulo: `Contestação ${STATUS_CONTESTACAO[contestacao.status].toLowerCase()}`,
        detalhe: formatarDataHora(contestacao.dataAnalise),
        estado: 'feito',
      })
    }
  } else if (prazo.aberto) {
    etapas.push({
      titulo: 'Prazo para contestar',
      detalhe: `Até ${formatarDataHora(notificacao.prazoContestacao)} (${prazo.restante}).`,
      estado: 'atual',
    })
  } else {
    etapas.push({
      titulo: 'Prazo encerrado sem contestação',
      detalhe: formatarDataHora(notificacao.prazoContestacao),
      estado: 'feito',
    })
  }

  if (notificacao.status === 'ENCERRADA') {
    etapas.push({ titulo: 'Notificação encerrada', detalhe: '', estado: 'feito' })
  } else if (contestacao || prazo.aberto) {
    etapas.push({
      titulo: 'Notificação encerrada',
      detalhe: contestacao ? 'Depois da análise.' : 'Se houver contestação, depois da análise.',
      estado: 'futuro',
    })
  }

  return (
    <section className="painel andamento" aria-labelledby="andamento-titulo">
      <h2 id="andamento-titulo" className="painel-titulo">
        Andamento
      </h2>
      <ol className="linha-tempo">
        {etapas.map((etapa) => (
          <li
            key={etapa.titulo}
            className={`etapa etapa-${etapa.estado}`}
            aria-current={etapa.estado === 'atual' ? 'step' : undefined}
          >
            <span className="etapa-marca" aria-hidden="true" />
            <span className="etapa-titulo">{etapa.titulo}</span>
            {etapa.detalhe && <span className="etapa-detalhe">{etapa.detalhe}</span>}
          </li>
        ))}
      </ol>
    </section>
  )
}
