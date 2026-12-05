import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import useRequisicao from '../../hooks/useRequisicao'
import Voltar from '../../components/Voltar'
import HistoricoUnidade from '../../components/HistoricoUnidade'
import { Carregando, ErroAviso } from '../../components/Estados'
import { TIPOS, hojeISO, mensagemErro } from '../../utils/formato'
import '../Paginas.css'

const LIMITE_DESCRICAO = 2000

// RF-A02: registrar uma notificação (nasce com status Pendente).
export default function NovaNotificacao() {
  const navigate = useNavigate()
  const carregarUnidades = useCallback(async () => (await api.get('/admin/unidades')).data, [])
  const unidades = useRequisicao(carregarUnidades)

  const [form, setForm] = useState({ unidadeId: '', tipo: '', dataOcorrencia: hojeISO(), descricao: '' })
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  function alterar(campo) {
    return (e) => {
      setForm((f) => ({ ...f, [campo]: e.target.value }))
      setErro('')
    }
  }

  async function registrar(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const resposta = await api.post('/admin/notificacoes', {
        unidadeId: Number(form.unidadeId),
        tipo: form.tipo,
        dataOcorrencia: form.dataOcorrencia,
        descricao: form.descricao.trim(),
      })
      navigate(`/admin/notificacoes/${resposta.data.id}`, {
        state: { aviso: 'Notificação registrada. O proprietário já pode vê-la.' },
      })
    } catch (err) {
      setErro(mensagemErro(err, 'Não foi possível registrar a notificação. Confira os campos.'))
      setEnviando(false)
    }
  }

  return (
    <div className="pagina">
      <Voltar para="/admin/notificacoes">Notificações</Voltar>
      <h1 className="titulo-secao">Nova notificação</h1>

      {unidades.carregando && <Carregando texto="Carregando unidades…" />}
      {unidades.erro && <ErroAviso mensagem={mensagemErro(unidades.erro)} onTentarDeNovo={unidades.recarregar} />}

      {unidades.dados && (
        <div className="pagina-dupla">
          <form className="painel formulario pagina-principal" onSubmit={registrar}>
            <div className="formulario-linha">
              <label className="campo-form">
                <span>Unidade</span>
                <select value={form.unidadeId} onChange={alterar('unidadeId')} required>
                  <option value="" disabled>
                    Escolha a unidade
                  </option>
                  {unidades.dados.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.identificacao} ({u.proprietarioNome})
                    </option>
                  ))}
                </select>
              </label>

              <label className="campo-form">
                <span>Tipo de infração</span>
                <select value={form.tipo} onChange={alterar('tipo')} required>
                  <option value="" disabled>
                    Escolha o tipo
                  </option>
                  {Object.entries(TIPOS).map(([valor, rotulo]) => (
                    <option key={valor} value={valor}>
                      {rotulo}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="campo-form campo-data">
              <span>Data da ocorrência</span>
              <input
                type="date"
                value={form.dataOcorrencia}
                max={hojeISO()}
                onChange={alterar('dataOcorrencia')}
                required
              />
            </label>

            <label className="campo-form">
              <span>Descrição</span>
              <textarea
                rows={5}
                maxLength={LIMITE_DESCRICAO}
                placeholder="O que aconteceu, onde e em que horário."
                value={form.descricao}
                onChange={alterar('descricao')}
                required
              />
              <small className="contador">
                {form.descricao.length} / {LIMITE_DESCRICAO}
              </small>
            </label>

            {erro && (
              <p className="erro-form" role="alert">
                {erro}
              </p>
            )}

            <div className="formulario-acoes">
              <button type="submit" className="botao botao-principal" disabled={enviando}>
                {enviando ? 'Registrando…' : 'Registrar notificação'}
              </button>
              <button type="button" className="botao botao-contorno" onClick={() => navigate('/admin/notificacoes')}>
                Cancelar
              </button>
            </div>
          </form>

          <aside className="pagina-lateral">
            <HistoricoUnidade unidade={unidades.dados.find((u) => String(u.id) === form.unidadeId)} />
          </aside>
        </div>
      )}
    </div>
  )
}
