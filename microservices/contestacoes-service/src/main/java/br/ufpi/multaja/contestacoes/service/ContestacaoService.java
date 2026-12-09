package br.ufpi.multaja.contestacoes.service;

import br.ufpi.multaja.api.dto.contestacao.ContestacaoDTO;
import br.ufpi.multaja.api.dto.contestacao.ContestacaoRequest;
import br.ufpi.multaja.api.dto.contestacao.RespostaContestacaoRequest;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDTO;
import br.ufpi.multaja.api.enums.DecisaoContestacao;
import br.ufpi.multaja.api.enums.StatusContestacao;
import br.ufpi.multaja.api.enums.StatusNotificacao;
import br.ufpi.multaja.contestacoes.client.NotificacaoConsulta;
import br.ufpi.multaja.contestacoes.model.Contestacao;
import br.ufpi.multaja.contestacoes.repository.ContestacaoRepository;
import br.ufpi.multaja.util.exception.RecursoNaoEncontradoException;
import br.ufpi.multaja.util.exception.RegraNegocioException;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/** Pessoa 3: regras de negócio das contestações. */
@Service
public class ContestacaoService {

    private final ContestacaoRepository repo;
    private final NotificacaoConsulta notificacaoConsulta;

    public ContestacaoService(ContestacaoRepository repo, NotificacaoConsulta notificacaoConsulta) {
        this.repo = repo;
        this.notificacaoConsulta = notificacaoConsulta;
    }

    /**
     * RF-P03:
     * 1. buscar a notificação (notificacaoConsulta) e conferir se proprietarioId é o dono;
     * 2. recusar se já existe contestação (existsByNotificacaoId);
     * 3. atualizar status para CONTESTADA (o notificacoes-service valida PENDENTE + prazo);
     * 4. salvar a contestação; se falhar, voltar a notificação para PENDENTE (compensação).
     */
    public ContestacaoDTO contestar(Long notificacaoId, Long proprietarioId, ContestacaoRequest request) {
        NotificacaoDTO notificacao = notificacaoConsulta.buscar(notificacaoId);
        // 404 ao invés de 403 para não revelar a existência do ID (mesma escolha do notificacoes-service)
        if (!notificacao.proprietarioId().equals(proprietarioId)) {
            throw new RecursoNaoEncontradoException("Notificação " + notificacaoId + " não encontrada");
        }
        if (repo.existsByNotificacaoId(notificacaoId)) {
            throw new RegraNegocioException("Esta notificação já foi contestada. Cada notificação aceita uma única contestação.");
        }
        validarPodeContestar(notificacao);

        notificacaoConsulta.atualizarStatus(notificacaoId, StatusNotificacao.CONTESTADA);
        try {
            Contestacao nova = new Contestacao(notificacaoId, proprietarioId, request.texto().trim());
            return toDTO(repo.saveAndFlush(nova));
        } catch (RuntimeException e) {
            // dois bancos, sem transação única: desfaz a mudança de status no notificacoes-service
            notificacaoConsulta.atualizarStatus(notificacaoId, StatusNotificacao.PENDENTE);
            throw new RegraNegocioException("Não foi possível registrar a contestação. Tente novamente.");
        }
    }

    /**
     * RF-A05: só se AGUARDANDO_ANALISE; justificativa obrigatória para REJEITAR;
     * depois mudar a notificação para ENCERRADA.
     * Se encerrar a notificação falhar, o @Transactional desfaz a análise gravada aqui.
     */
    @Transactional
    public ContestacaoDTO responder(Long contestacaoId, RespostaContestacaoRequest request) {
        Contestacao contestacao = encontrar(contestacaoId);
        if (contestacao.getStatus() != StatusContestacao.AGUARDANDO_ANALISE) {
            throw new RegraNegocioException("Esta contestação já foi analisada.");
        }

        String justificativa = request.justificativa() == null || request.justificativa().isBlank()
                ? null : request.justificativa().trim();
        boolean rejeitar = request.decisao() == DecisaoContestacao.REJEITAR;
        if (rejeitar && justificativa == null) {
            throw new RegraNegocioException("A justificativa é obrigatória para rejeitar a contestação.");
        }

        contestacao.analisar(rejeitar ? StatusContestacao.REJEITADA : StatusContestacao.ACEITA, justificativa);
        repo.save(contestacao);
        notificacaoConsulta.atualizarStatus(contestacao.getNotificacaoId(), StatusNotificacao.ENCERRADA);
        return toDTO(contestacao);
    }

    /** Interna: usada pelo notificacoes-service para montar o detalhe (RF-A04 / RF-P04). */
    public List<ContestacaoDTO> buscarPorNotificacao(Long notificacaoId) {
        return repo.findByNotificacaoId(notificacaoId).map(this::toDTO).stream().toList();
    }

    /** Confere antes de pedir a mudança, para dar uma mensagem clara (o notificacoes-service confere de novo). */
    private void validarPodeContestar(NotificacaoDTO notificacao) {
        if (notificacao.status() != StatusNotificacao.PENDENTE) {
            throw new RegraNegocioException("Só é possível contestar uma notificação pendente.");
        }
        if (LocalDateTime.now().isAfter(notificacao.prazoContestacao())) {
            throw new RegraNegocioException("O prazo venceu em " +
                    notificacao.prazoContestacao().format(DateTimeFormatter.ofPattern("dd/MM/yyyy 'às' HH:mm")) + ".");
        }
    }

    private Contestacao encontrar(Long id) {
        return repo.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("Contestação " + id + " não encontrada"));
    }

    private ContestacaoDTO toDTO(Contestacao c) {
        return new ContestacaoDTO(c.getId(), c.getNotificacaoId(), c.getProprietarioId(), c.getTexto(),
                c.getDataEnvio(), c.getStatus(), c.getJustificativa(), c.getDataAnalise());
    }
}
