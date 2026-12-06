package br.ufpi.multaja.notificacoes.service;

import br.ufpi.multaja.api.dto.notificacao.NotificacaoDTO;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDetalheDTO;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoRequest;
import br.ufpi.multaja.api.dto.unidade.UnidadeDTO;
import br.ufpi.multaja.api.enums.StatusNotificacao;
import br.ufpi.multaja.notificacoes.client.ContestacaoConsulta;
import br.ufpi.multaja.notificacoes.client.UsuariosClient;
import br.ufpi.multaja.notificacoes.model.Notificacao;
import br.ufpi.multaja.notificacoes.repository.NotificacaoRepository;
import br.ufpi.multaja.util.exception.RecursoNaoEncontradoException;
import br.ufpi.multaja.util.exception.RegraNegocioException;
import feign.FeignException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/** Pessoa 2: regras de negócio das notificações. */
@Service
public class NotificacaoService {

    private final NotificacaoRepository repo;
    private final UsuariosClient usuariosClient;
    private final ContestacaoConsulta contestacaoConsulta;
    private final int prazoDias;

    public NotificacaoService(NotificacaoRepository repo, UsuariosClient usuariosClient,
                              ContestacaoConsulta contestacaoConsulta,
                              @Value("${multaja.prazo-contestacao-dias}") int prazoDias) {
        this.repo = repo;
        this.usuariosClient = usuariosClient;
        this.contestacaoConsulta = contestacaoConsulta;
        this.prazoDias = prazoDias;
    }

    /** RF-A02: validar unidade via usuariosClient, copiar proprietarioId, salvar PENDENTE. */
    public NotificacaoDTO registrar(NotificacaoRequest request) {
        UnidadeDTO unidade = buscarUnidade(request.unidadeId());
        Notificacao nova = new Notificacao(unidade.id(), unidade.proprietarioId(), request.tipo(),
                request.descricao().trim(), request.dataOcorrencia(), LocalDateTime.now());
        return toDTO(repo.save(nova));
    }

    /** Chama o usuarios-service e traduz as falhas da chamada em exceções do :util. */
    private UnidadeDTO buscarUnidade(Long unidadeId){
        try {
            return usuariosClient.buscarUnidade(unidadeId);
        } catch (FeignException.NotFound e){
            throw new RecursoNaoEncontradoException("Unidade " + unidadeId + " não encontrada");
        } catch (FeignException e){
            throw new RegraNegocioException("Serviço de usuários indisponível. Tente novamente em instantes.");
        }
    }

    /** RF-A03. */
    public List<NotificacaoDTO> listar(Long unidadeId, StatusNotificacao status) {
        return repo.filtrar(unidadeId, status).stream().map(this::toDTO).toList();
    }

    /** RF-A04 (admin) — com contestação via ContestacoesClient + @CircuitBreaker. */
    public NotificacaoDetalheDTO detalharAdmin(Long id) {
        return contestacaoConsulta.detalhar(toDTO(encontrar(id)));
    }

    /** RF-P02. */
    public List<NotificacaoDTO> listarDoProprietario(Long proprietarioId) {
        return repo.findByProprietarioIdOrderByDataRegistroDesc(proprietarioId).stream().map(this::toDTO).toList();
    }

    /** RF-P02/RF-P04: igual ao detalharAdmin, mas negar se proprietarioId não for o dono. */
    public NotificacaoDetalheDTO detalharProprietario(Long id, Long proprietarioId) {
        Notificacao n = encontrar(id);
        // escolha da exceção 404 ao invés do 403 do contrato para não revelar a existência do ID
        if(!n.getProprietarioId().equals(proprietarioId)){
            throw new RecursoNaoEncontradoException("Notificação "+ id + " não encontrada");
        }
        return contestacaoConsulta.detalhar(toDTO(n));
    }

    /** Interna: usada pelo contestacoes-service. */
    public NotificacaoDTO buscar(Long id) {
        return toDTO(encontrar(id));
    }

    /**
     * Interna: PENDENTE -> CONTESTADA só se dentro do prazo; CONTESTADA -> ENCERRADA;
     * CONTESTADA -> PENDENTE (compensação). Qualquer outra transição: RegraNegocioException.
     */
    @Transactional
    public NotificacaoDTO atualizarStatus(Long id, StatusNotificacao novoStatus) {
        Notificacao n = encontrar(id);
        StatusNotificacao atual = n.getStatus();
        LocalDateTime prazo = n.getDataRegistro().plusDays(prazoDias);

        switch (atual){
            case PENDENTE -> {
                if(novoStatus != StatusNotificacao.CONTESTADA){
                    throw new RegraNegocioException("Uma notificação pendente só pode passar para contestada.");
                }
                if(LocalDateTime.now().isAfter(prazo)){
                    throw new RegraNegocioException("O prazo venceu em " +
                            prazo.format(DateTimeFormatter.ofPattern("dd/MM/yyyy 'às' HH:mm")) + ".");
                }
            }
            case CONTESTADA -> {
                if(novoStatus != StatusNotificacao.ENCERRADA && novoStatus != StatusNotificacao.PENDENTE){
                    throw new RegraNegocioException("Uma notificação contestada só pode ser encerrada.");
                }
            }
            case ENCERRADA -> {
                throw new RegraNegocioException("Esta notificação já foi encerrada e não pode mais ser alterada.");
            }
        }
        n.setStatus(novoStatus);
        return toDTO(repo.save(n));
    }

    private Notificacao encontrar(Long id){
        return repo.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("Notificação " + id + " não encontrada"));
    }

    private NotificacaoDTO toDTO(Notificacao n) {
        return new NotificacaoDTO(n.getId(), n.getUnidadeId(), n.getProprietarioId(), n.getTipo(),
                n.getDescricao(), n.getDataOcorrencia(), n.getDataRegistro(), n.getStatus(),
                n.getDataRegistro().plusDays(prazoDias));
    }
}
