import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import useRequisicao from '../../hooks/useRequisicao'
import { StatusNotificacao } from '../../components/Status'
import { Carregando, ErroAviso, Vazio } from '../../components/Estados'
import { TIPOS, formatarData, formatarDataHora, mensagemErro, nomeUnidade, situacaoPrazo } from '../../utils/formato'
import '../Paginas.css'

// RF-P02: notificações das unidades do proprietário logado (o backend filtra pelo X-User-Id).
export default function MinhasNotificacoes() {
  const carregar = useCallback(async () => (await api.get('/proprietario/notificacoes')).data, [])
  const { dados, carregando, erro, recarregar } = useRequisicao(carregar)

  return (
    <div className="pagina">
      <header className="pagina-topo">
        <h1 className="titulo-secao">Minhas notificações</h1>
      </header>

      {carregando && !dados && <Carregando texto="Carregando suas notificações…" />}
      {erro && <ErroAviso mensagem={mensagemErro(erro)} onTentarDeNovo={recarregar} />}

      {dados && dados.length === 0 && (
        <Vazio titulo="Nenhuma notificação para as suas unidades.">
          <p className="texto-suave">Quando a administração registrar uma notificação, ela aparece aqui.</p>
        </Vazio>
      )}

      {dados && dados.length > 0 && (
        <ul className="cartoes">
          {dados.map((n) => {
            const prazo = situacaoPrazo(n)
            return (
              <li key={n.id}>
                <Link to={`/proprietario/notificacoes/${n.id}`} className="cartao-notificacao">
                  <div className="cartao-topo">
                    <span className="cartao-unidade">{nomeUnidade(n)}</span>
                    <StatusNotificacao status={n.status} />
                  </div>
                  <h2 className="cartao-titulo">{TIPOS[n.tipo] ?? n.tipo}</h2>
                  <p className="cartao-descricao">{n.descricao}</p>
                  <div className="cartao-rodape">
                    <span className="texto-suave">Ocorrência em {formatarData(n.dataOcorrencia)}</span>
                    {prazo.aberto && (
                      <span className="cartao-prazo">
                        Pode contestar até {formatarDataHora(n.prazoContestacao)}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
