import { useCallback, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import api from '../../services/api'
import useRequisicao from '../../hooks/useRequisicao'
import Voltar from '../../components/Voltar'
import Dialogo from '../../components/Dialogo'
import DadosNotificacao from '../../components/DadosNotificacao'
import ContestacaoInfo from '../../components/ContestacaoInfo'
import Andamento from '../../components/Andamento'
import { StatusNotificacao } from '../../components/Status'
import { Carregando, ErroAviso } from '../../components/Estados'
import { TIPOS, formatarDataHora, mensagemErro, nomeUnidade, situacaoPrazo } from '../../utils/formato'
import '../Paginas.css'

// RF-A04: detalhe com a contestação. RF-A05: aceitar ou rejeitar (com justificativa).
export default function DetalheAdmin() {
  const { id } = useParams()
  const location = useLocation()
  const [aviso, setAviso] = useState(location.state?.aviso ?? '')

  const carregar = useCallback(async () => {
    const [detalhe, unidades] = await Promise.all([api.get(`/admin/notificacoes/${id}`), api.get('/admin/unidades')])
    return {
      ...detalhe.data,
      unidadesPorId: Object.fromEntries(unidades.data.map((u) => [u.id, u])),
    }
  }, [id])

  const { dados, carregando, erro, recarregar } = useRequisicao(carregar)

  const [decisao, setDecisao] = useState(null) // 'ACEITAR' | 'REJEITAR' | null
  const [justificativa, setJustificativa] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erroResposta, setErroResposta] = useState('')

  function abrir(tipo) {
    setDecisao(tipo)
    setJustificativa('')
    setErroResposta('')
  }

  async function responder(e) {
    e.preventDefault()
    if (decisao === 'REJEITAR' && !justificativa.trim()) {
      setErroResposta('Escreva a justificativa para o proprietário entender a decisão.')
      return
    }
    setEnviando(true)
    setErroResposta('')
    try {
      await api.post(`/admin/contestacoes/${dados.contestacao.id}/resposta`, {
        decisao,
        justificativa: justificativa.trim() || null,
      })
      setDecisao(null)
      setAviso(
        decisao === 'ACEITAR'
          ? 'Contestação aceita. A notificação foi encerrada.'
          : 'Contestação rejeitada. A notificação foi encerrada.',
      )
      await recarregar()
    } catch (err) {
      setErroResposta(mensagemErro(err, 'Não foi possível registrar a resposta.'))
    } finally {
      setEnviando(false)
    }
  }

  if (carregando && !dados) return <Carregando texto="Carregando notificação…" />
  if (erro) {
    return (
      <div className="pagina">
        <Voltar para="/admin/notificacoes">Notificações</Voltar>
        <ErroAviso mensagem={mensagemErro(erro)} onTentarDeNovo={recarregar} />
      </div>
    )
  }

  const { notificacao, contestacao, contestacaoIndisponivel, unidadesPorId } = dados
  const unidade = unidadesPorId[notificacao.unidadeId]
  const prazo = situacaoPrazo(notificacao)

  return (
    <div className="pagina">
      <Voltar para="/admin/notificacoes">Notificações</Voltar>

      <header className="detalhe-topo">
        <h1 className="titulo-secao">{TIPOS[notificacao.tipo] ?? notificacao.tipo}</h1>
        <StatusNotificacao status={notificacao.status} />
      </header>

      {aviso && (
        <p className="aviso-sucesso" role="status">
          {aviso}
        </p>
      )}

      <div className="pagina-dupla">
        <div className="pagina-principal">
          <DadosNotificacao
            notificacao={notificacao}
            unidade={nomeUnidade(notificacao, unidadesPorId)}
            proprietario={unidade?.proprietarioNome}
          />

          <section className="painel">
            <h2 className="painel-titulo">Contestação</h2>

            {contestacaoIndisponivel && (
              <p className="aviso-indisponivel" role="status">
                Não foi possível carregar a contestação agora. Os dados da notificação acima estão corretos; tente de
                novo em instantes.
              </p>
            )}

            {!contestacaoIndisponivel && !contestacao && (
              <p className="texto-suave">
                {prazo.aberto
                  ? `O proprietário ainda não contestou. Ele pode contestar até ${formatarDataHora(notificacao.prazoContestacao)} (${prazo.restante}).`
                  : 'O proprietário não contestou esta notificação.'}
              </p>
            )}

            {contestacao && <ContestacaoInfo contestacao={contestacao} />}

            {contestacao?.status === 'AGUARDANDO_ANALISE' && (
              <div className="acoes-resposta">
                <button type="button" className="botao botao-principal" onClick={() => abrir('ACEITAR')}>
                  Aceitar contestação
                </button>
                <button type="button" className="botao botao-contorno" onClick={() => abrir('REJEITAR')}>
                  Rejeitar contestação
                </button>
              </div>
            )}
          </section>
        </div>

        <aside className="pagina-lateral">
          <Andamento
            notificacao={notificacao}
            contestacao={contestacao}
            contestacaoIndisponivel={contestacaoIndisponivel}
            visao="admin"
          />
        </aside>
      </div>

      <Dialogo
        aberto={decisao !== null}
        titulo={decisao === 'ACEITAR' ? 'Aceitar contestação?' : 'Rejeitar contestação'}
        onFechar={() => !enviando && setDecisao(null)}
      >
        <form onSubmit={responder} className="dialogo-form">
          {decisao === 'ACEITAR' ? (
            <p>A notificação será encerrada e o proprietário verá que a contestação foi aceita.</p>
          ) : (
            <>
              <p>A notificação será encerrada. Explique ao proprietário por que a contestação não procede.</p>
              <label className="campo-form">
                <span>Justificativa</span>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={justificativa}
                  onChange={(e) => {
                    setJustificativa(e.target.value)
                    setErroResposta('')
                  }}
                  autoFocus
                />
              </label>
            </>
          )}

          {erroResposta && (
            <p className="erro-form" role="alert">
              {erroResposta}
            </p>
          )}

          <div className="formulario-acoes">
            <button type="submit" className="botao botao-principal" disabled={enviando}>
              {enviando ? 'Enviando…' : decisao === 'ACEITAR' ? 'Aceitar e encerrar' : 'Rejeitar e encerrar'}
            </button>
            <button type="button" className="botao botao-contorno" onClick={() => setDecisao(null)} disabled={enviando}>
              Voltar
            </button>
          </div>
        </form>
      </Dialogo>
    </div>
  )
}
