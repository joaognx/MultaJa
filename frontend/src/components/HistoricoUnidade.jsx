import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import useRequisicao from '../hooks/useRequisicao'
import { StatusNotificacao } from './Status'
import { TIPOS, formatarData, mensagemErro } from '../utils/formato'

const LIMITE = 5

// Notificações anteriores da unidade escolhida no formulário (ajuda a ver reincidência).
export default function HistoricoUnidade({ unidade }) {
  return (
    <section className="painel historico" aria-labelledby="historico-titulo">
      <h2 id="historico-titulo" className="painel-titulo">
        Histórico da unidade
      </h2>
      {unidade ? (
        <ListaHistorico key={unidade.id} unidade={unidade} />
      ) : (
        <p className="texto-suave">Escolha a unidade para ver as notificações anteriores dela.</p>
      )}
    </section>
  )
}

function ListaHistorico({ unidade }) {
  const carregar = useCallback(
    async () => (await api.get('/admin/notificacoes', { params: { unidadeId: unidade.id } })).data,
    [unidade.id],
  )
  const { dados, carregando, erro } = useRequisicao(carregar)

  if (carregando) return <p className="texto-suave">Carregando o histórico…</p>
  if (erro) return <p className="texto-suave">{mensagemErro(erro)}</p>

  const ordenadas = [...dados].sort((a, b) => (a.dataRegistro < b.dataRegistro ? 1 : -1))
  const abertas = dados.filter((n) => n.status !== 'ENCERRADA').length

  return (
    <>
      <p className="historico-resumo">
        <strong>{unidade.identificacao}</strong> ({unidade.proprietarioNome}):{' '}
        {dados.length === 0
          ? 'nenhuma notificação anterior.'
          : `${dados.length} ${dados.length === 1 ? 'notificação' : 'notificações'}, ${abertas} em aberto.`}
      </p>
      {dados.length > 0 && (
        <ul className="historico-lista">
          {ordenadas.slice(0, LIMITE).map((n) => (
            <li key={n.id}>
              <Link to={`/admin/notificacoes/${n.id}`} className="historico-item">
                <span>
                  <strong>{TIPOS[n.tipo] ?? n.tipo}</strong>
                  <span className="texto-suave">{formatarData(n.dataOcorrencia)}</span>
                </span>
                <StatusNotificacao status={n.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {dados.length > LIMITE && (
        <Link to={`/admin/notificacoes?unidadeId=${unidade.id}`} className="historico-mais">
          Ver todas as {dados.length}
        </Link>
      )}
    </>
  )
}
