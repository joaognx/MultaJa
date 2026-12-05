import { useCallback } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import useRequisicao from '../../hooks/useRequisicao'
import { StatusNotificacao } from '../../components/Status'
import { Carregando, ErroAviso, Vazio } from '../../components/Estados'
import { STATUS_NOTIFICACAO, TIPOS, formatarData, mensagemErro, nomeUnidade } from '../../utils/formato'
import '../Paginas.css'

// RF-A03: lista de todas as notificações, com filtros por unidade e status.
export default function NotificacoesAdmin() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const unidadeId = params.get('unidadeId') ?? ''
  const status = params.get('status') ?? ''
  const aviso = location.state?.aviso

  const carregar = useCallback(async () => {
    const [notificacoes, unidades] = await Promise.all([
      api.get('/admin/notificacoes', {
        params: { unidadeId: unidadeId || undefined, status: status || undefined },
      }),
      api.get('/admin/unidades'),
    ])
    const unidadesPorId = Object.fromEntries(unidades.data.map((u) => [u.id, u]))
    return { notificacoes: notificacoes.data, unidades: unidades.data, unidadesPorId }
  }, [unidadeId, status])

  const { dados, carregando, erro, recarregar } = useRequisicao(carregar)

  function filtrar(campo, valor) {
    const novos = new URLSearchParams(params)
    if (valor) novos.set(campo, valor)
    else novos.delete(campo)
    setParams(novos, { replace: true })
  }

  const filtrando = Boolean(unidadeId || status)

  return (
    <div className="pagina">
      <header className="pagina-topo">
        <h1 className="titulo-secao">Notificações</h1>
        <Link to="/admin/notificacoes/nova" className="botao botao-principal">
          <svg className="icone-botao" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nova notificação
        </Link>
      </header>

      {aviso && (
        <p className="aviso-sucesso" role="status">
          {aviso}
        </p>
      )}

      <div className="filtros" role="search">
        <label className="filtro">
          <span>Unidade</span>
          <select value={unidadeId} onChange={(e) => filtrar('unidadeId', e.target.value)}>
            <option value="">Todas as unidades</option>
            {dados?.unidades.map((u) => (
              <option key={u.id} value={u.id}>
                {u.identificacao}
              </option>
            ))}
          </select>
        </label>
        <label className="filtro">
          <span>Status</span>
          <select value={status} onChange={(e) => filtrar('status', e.target.value)}>
            <option value="">Todos os status</option>
            {Object.entries(STATUS_NOTIFICACAO).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </label>
        {filtrando && (
          <button type="button" className="botao botao-contorno filtros-limpar" onClick={() => setParams({}, { replace: true })}>
            Limpar filtros
          </button>
        )}
      </div>

      {carregando && !dados && <Carregando texto="Carregando notificações…" />}
      {erro && <ErroAviso mensagem={mensagemErro(erro)} onTentarDeNovo={recarregar} />}

      {dados && dados.notificacoes.length === 0 && (
        <Vazio titulo={filtrando ? 'Nenhuma notificação com esses filtros.' : 'Nenhuma notificação registrada ainda.'}>
          {filtrando ? (
            <button type="button" className="botao botao-claro" onClick={() => setParams({}, { replace: true })}>
              Limpar filtros
            </button>
          ) : (
            <Link to="/admin/notificacoes/nova" className="botao botao-principal">
              Registrar a primeira
            </Link>
          )}
        </Vazio>
      )}

      {dados && dados.notificacoes.length > 0 && (
        <ul className={carregando ? 'lista lista-atualizando' : 'lista'} aria-busy={carregando}>
          <li className="lista-cabecalho" aria-hidden="true">
            <span>Unidade</span>
            <span>Tipo</span>
            <span>Ocorrência</span>
            <span>Status</span>
          </li>
          {dados.notificacoes.map((n) => {
            const unidade = dados.unidadesPorId[n.unidadeId]
            return (
              <li key={n.id}>
                <Link to={`/admin/notificacoes/${n.id}`} className="lista-item">
                  <span className="lista-unidade">
                    <strong>{nomeUnidade(n, dados.unidadesPorId)}</strong>
                    {unidade && <span className="texto-suave">{unidade.proprietarioNome}</span>}
                  </span>
                  <span>{TIPOS[n.tipo] ?? n.tipo}</span>
                  <span className="lista-data">{formatarData(n.dataOcorrencia)}</span>
                  <span className="lista-status">
                    <StatusNotificacao status={n.status} />
                    {n.status === 'CONTESTADA' && <span className="contestacao-aberta">Contestação aberta</span>}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
