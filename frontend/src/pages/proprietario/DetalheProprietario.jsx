import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../services/api'
import useRequisicao from '../../hooks/useRequisicao'
import Voltar from '../../components/Voltar'
import DadosNotificacao from '../../components/DadosNotificacao'
import ContestacaoInfo from '../../components/ContestacaoInfo'
import Andamento from '../../components/Andamento'
import { StatusNotificacao } from '../../components/Status'
import { Carregando, ErroAviso } from '../../components/Estados'
import { TIPOS, formatarDataHora, mensagemErro, nomeUnidade, situacaoPrazo } from '../../utils/formato'
import '../Paginas.css'

const LIMITE_TEXTO = 2000

// RF-P02/RF-P04: detalhe com o resultado da contestação. RF-P03: formulário de contestação.
export default function DetalheProprietario() {
  const { id } = useParams()
  const carregar = useCallback(async () => (await api.get(`/proprietario/notificacoes/${id}`)).data, [id])
  const { dados, carregando, erro, recarregar } = useRequisicao(carregar)

  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState('')
  const [aviso, setAviso] = useState('')

  async function contestar(e) {
    e.preventDefault()
    if (!texto.trim()) {
      setErroEnvio('Escreva por que você discorda da notificação.')
      return
    }
    setEnviando(true)
    setErroEnvio('')
    try {
      await api.post(`/proprietario/notificacoes/${id}/contestacao`, { texto: texto.trim() })
      setTexto('')
      setAviso('Contestação enviada. A administração vai analisar e você verá o resultado aqui.')
      await recarregar()
    } catch (err) {
      setErroEnvio(mensagemErro(err, 'Não foi possível enviar a contestação.'))
    } finally {
      setEnviando(false)
    }
  }

  if (carregando && !dados) return <Carregando texto="Carregando notificação…" />
  if (erro) {
    return (
      <div className="pagina">
        <Voltar para="/proprietario/notificacoes">Minhas notificações</Voltar>
        <ErroAviso mensagem={mensagemErro(erro)} onTentarDeNovo={recarregar} />
      </div>
    )
  }

  const { notificacao, contestacao, contestacaoIndisponivel } = dados
  const prazo = situacaoPrazo(notificacao)
  const podeContestar = !contestacaoIndisponivel && !contestacao && prazo.aberto

  return (
    <div className="pagina">
      <Voltar para="/proprietario/notificacoes">Minhas notificações</Voltar>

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
          <DadosNotificacao notificacao={notificacao} unidade={nomeUnidade(notificacao)} />

          <section className="painel">
            <h2 className="painel-titulo">Contestação</h2>

            {contestacaoIndisponivel && (
              <p className="aviso-indisponivel" role="status">
                Não foi possível carregar a contestação agora. Tente de novo em instantes.
              </p>
            )}

            {contestacao && <ContestacaoInfo contestacao={contestacao} />}

            {podeContestar && (
              <form className="formulario" onSubmit={contestar}>
                <p className="prazo-destaque">
                  Você pode contestar até <strong>{formatarDataHora(notificacao.prazoContestacao)}</strong> (
                  {prazo.restante}). Cada notificação aceita uma única contestação.
                </p>
                <label className="campo-form">
                  <span>Por que você discorda?</span>
                  <textarea
                    rows={5}
                    maxLength={LIMITE_TEXTO}
                    placeholder="Explique o que aconteceu e, se tiver, cite testemunhas ou horários."
                    value={texto}
                    onChange={(e) => {
                      setTexto(e.target.value)
                      setErroEnvio('')
                    }}
                  />
                  <small className="contador">
                    {texto.length} / {LIMITE_TEXTO}
                  </small>
                </label>

                {erroEnvio && (
                  <p className="erro-form" role="alert">
                    {erroEnvio}
                  </p>
                )}

                <div className="formulario-acoes">
                  <button type="submit" className="botao botao-principal" disabled={enviando}>
                    {enviando ? 'Enviando…' : 'Enviar contestação'}
                  </button>
                </div>
              </form>
            )}

            {!contestacaoIndisponivel && !contestacao && !podeContestar && (
              <p className="texto-suave">
                {notificacao.status === 'PENDENTE'
                  ? `O prazo para contestar terminou em ${formatarDataHora(notificacao.prazoContestacao)}.`
                  : 'Esta notificação está encerrada e não aceita contestação.'}
              </p>
            )}
          </section>
        </div>

        <aside className="pagina-lateral">
          <Andamento
            notificacao={notificacao}
            contestacao={contestacao}
            contestacaoIndisponivel={contestacaoIndisponivel}
            visao="proprietario"
          />
        </aside>
      </div>
    </div>
  )
}
