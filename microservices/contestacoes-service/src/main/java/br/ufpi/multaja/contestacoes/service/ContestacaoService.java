package br.ufpi.multaja.contestacoes.service;

import br.ufpi.multaja.api.dto.contestacao.ContestacaoDTO;
import br.ufpi.multaja.api.dto.contestacao.ContestacaoRequest;
import br.ufpi.multaja.api.dto.contestacao.RespostaContestacaoRequest;
import br.ufpi.multaja.contestacoes.client.NotificacoesClient;
import br.ufpi.multaja.contestacoes.model.Contestacao;
import br.ufpi.multaja.contestacoes.repository.ContestacaoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

/** Pessoa 3: regras de negócio das contestações. */
@Service
public class ContestacaoService {

    private final ContestacaoRepository repo;
    private final NotificacoesClient notificacoesClient;

    public ContestacaoService(ContestacaoRepository repo, NotificacoesClient notificacoesClient) {
        this.repo = repo;
        this.notificacoesClient = notificacoesClient;
    }

    /**
     * RF-P03:
     * 1. buscar a notificação (notificacoesClient) e conferir se proprietarioId é o dono;
     * 2. recusar se já existe contestação (existsByNotificacaoId);
     * 3. atualizar status para CONTESTADA (o notificacoes-service valida PENDENTE + prazo);
     * 4. salvar a contestação; se falhar, voltar a notificação para PENDENTE (compensação).
     */
    public ContestacaoDTO contestar(Long notificacaoId, Long proprietarioId, ContestacaoRequest request) {
        throw new UnsupportedOperationException("TODO RF-P03");
    }

    /**
     * RF-A05: só se AGUARDANDO_ANALISE; justificativa obrigatória para REJEITAR;
     * depois mudar a notificação para ENCERRADA.
     */
    public ContestacaoDTO responder(Long contestacaoId, RespostaContestacaoRequest request) {
        throw new UnsupportedOperationException("TODO RF-A05");
    }

    /** Interna: usada pelo notificacoes-service para montar o detalhe (RF-A04 / RF-P04). */
    public List<ContestacaoDTO> buscarPorNotificacao(Long notificacaoId) {
        return repo.findByNotificacaoId(notificacaoId).map(this::toDTO).stream().toList();
    }

    private ContestacaoDTO toDTO(Contestacao c) {
        return new ContestacaoDTO(c.getId(), c.getNotificacaoId(), c.getProprietarioId(), c.getTexto(),
                c.getDataEnvio(), c.getStatus(), c.getJustificativa(), c.getDataAnalise());
    }
}
