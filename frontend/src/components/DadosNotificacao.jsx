import { TIPOS, formatarData, formatarDataHora } from '../utils/formato'

// Bloco com os dados de uma notificação (usado no detalhe do admin e do proprietário).
export default function DadosNotificacao({ notificacao, unidade, proprietario }) {
  return (
    <section className="painel">
      <dl className="dados">
        <div>
          <dt>Unidade</dt>
          <dd>{unidade}</dd>
        </div>
        {proprietario && (
          <div>
            <dt>Proprietário</dt>
            <dd>{proprietario}</dd>
          </div>
        )}
        <div>
          <dt>Tipo de infração</dt>
          <dd>{TIPOS[notificacao.tipo] ?? notificacao.tipo}</dd>
        </div>
        <div>
          <dt>Data da ocorrência</dt>
          <dd>{formatarData(notificacao.dataOcorrencia)}</dd>
        </div>
        <div>
          <dt>Registrada em</dt>
          <dd>{formatarDataHora(notificacao.dataRegistro)}</dd>
        </div>
        <div>
          <dt>Prazo para contestar</dt>
          <dd>{formatarDataHora(notificacao.prazoContestacao)}</dd>
        </div>
      </dl>
      <div className="descricao">
        <h3>Descrição</h3>
        <p>{notificacao.descricao}</p>
      </div>
    </section>
  )
}
