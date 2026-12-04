package br.ufpi.multaja.notificacoes.service;

import br.ufpi.multaja.api.dto.notificacao.NotificacaoDTO;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDetalheDTO;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoRequest;
import br.ufpi.multaja.api.enums.StatusNotificacao;
import br.ufpi.multaja.notificacoes.client.ContestacoesClient;
import br.ufpi.multaja.notificacoes.client.UsuariosClient;
import br.ufpi.multaja.notificacoes.model.Notificacao;
import br.ufpi.multaja.notificacoes.repository.NotificacaoRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

/** Pessoa 2: regras de negócio das notificações. */
@Service
public class NotificacaoService {

    private final NotificacaoRepository repo;
    private final UsuariosClient usuariosClient;
    private final ContestacoesClient contestacoesClient;
    private final int prazoDias;

    public NotificacaoService(NotificacaoRepository repo, UsuariosClient usuariosClient,
                              ContestacoesClient contestacoesClient,
                              @Value("${multaja.prazo-contestacao-dias}") int prazoDias) {
        this.repo = repo;
        this.usuariosClient = usuariosClient;
        this.contestacoesClient = contestacoesClient;
        this.prazoDias = prazoDias;
    }

    /** RF-A02: validar unidade via usuariosClient, copiar proprietarioId, salvar PENDENTE. */
    public NotificacaoDTO registrar(NotificacaoRequest request) {
        throw new UnsupportedOperationException("TODO RF-A02");
    }

    /** RF-A03. */
    public List<NotificacaoDTO> listar(Long unidadeId, StatusNotificacao status) {
        return repo.filtrar(unidadeId, status).stream().map(this::toDTO).toList();
    }

    /** RF-A04 (admin) — com contestação via ContestacoesClient + @CircuitBreaker. */
    public NotificacaoDetalheDTO detalharAdmin(Long id) {
        throw new UnsupportedOperationException("TODO RF-A04");
    }

    /** RF-P02. */
    public List<NotificacaoDTO> listarDoProprietario(Long proprietarioId) {
        return repo.findByProprietarioIdOrderByDataRegistroDesc(proprietarioId).stream().map(this::toDTO).toList();
    }

    /** RF-P02/RF-P04: igual ao detalharAdmin, mas negar se proprietarioId não for o dono. */
    public NotificacaoDetalheDTO detalharProprietario(Long id, Long proprietarioId) {
        throw new UnsupportedOperationException("TODO RF-P04");
    }

    /** Interna: usada pelo contestacoes-service. */
    public NotificacaoDTO buscar(Long id) {
        throw new UnsupportedOperationException("TODO rota interna");
    }

    /**
     * Interna: PENDENTE -> CONTESTADA só se dentro do prazo; CONTESTADA -> ENCERRADA;
     * CONTESTADA -> PENDENTE (compensação). Qualquer outra transição: RegraNegocioException.
     */
    public NotificacaoDTO atualizarStatus(Long id, StatusNotificacao novoStatus) {
        throw new UnsupportedOperationException("TODO rota interna");
    }

    private NotificacaoDTO toDTO(Notificacao n) {
        return new NotificacaoDTO(n.getId(), n.getUnidadeId(), n.getProprietarioId(), n.getTipo(),
                n.getDescricao(), n.getDataOcorrencia(), n.getDataRegistro(), n.getStatus(),
                n.getDataRegistro().plusDays(prazoDias));
    }
}
