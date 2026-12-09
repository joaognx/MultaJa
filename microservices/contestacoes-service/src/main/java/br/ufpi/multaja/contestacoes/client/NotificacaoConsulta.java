package br.ufpi.multaja.contestacoes.client;

import br.ufpi.multaja.api.dto.notificacao.AtualizarStatusRequest;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDTO;
import br.ufpi.multaja.api.enums.StatusNotificacao;
import br.ufpi.multaja.util.exception.RecursoNaoEncontradoException;
import br.ufpi.multaja.util.exception.RegraNegocioException;
import com.fasterxml.jackson.databind.ObjectMapper;
import feign.FeignException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Component;

/**
 * Chamadas ao notificacoes-service com @CircuitBreaker (RF-P03 / RF-A05).
 * Fica em uma classe separada do ContestacaoService para o @CircuitBreaker funcionar.
 */
@Component
public class NotificacaoConsulta {

    private final NotificacoesClient client;
    private final ObjectMapper mapper;

    public NotificacaoConsulta(NotificacoesClient client, ObjectMapper mapper) {
        this.client = client;
        this.mapper = mapper;
    }

    @CircuitBreaker(name = "notificacoes", fallbackMethod = "buscarIndisponivel")
    public NotificacaoDTO buscar(Long notificacaoId) {
        try {
            return client.buscar(notificacaoId);
        } catch (FeignException.NotFound e) {
            throw new RecursoNaoEncontradoException("Notificação " + notificacaoId + " não encontrada");
        }
    }

    /** Quem valida a transição (e o prazo de 5 dias) é o notificacoes-service; aqui só repassamos o erro. */
    @CircuitBreaker(name = "notificacoes", fallbackMethod = "atualizarIndisponivel")
    public NotificacaoDTO atualizarStatus(Long notificacaoId, StatusNotificacao status) {
        try {
            return client.atualizarStatus(notificacaoId, new AtualizarStatusRequest(status));
        } catch (FeignException.NotFound e) {
            throw new RecursoNaoEncontradoException("Notificação " + notificacaoId + " não encontrada");
        } catch (FeignException.UnprocessableEntity e) {
            throw new RegraNegocioException(mensagemDoErro(e));
        }
    }

    /** Fallback: o notificacoes-service caiu ou demorou. */
    private NotificacaoDTO buscarIndisponivel(Long notificacaoId, Throwable erro) {
        throw indisponivel(erro);
    }

    private NotificacaoDTO atualizarIndisponivel(Long notificacaoId, StatusNotificacao status, Throwable erro) {
        throw indisponivel(erro);
    }

    /** Erros de negócio (404 / 422) passam direto; só falha de comunicação vira "tente mais tarde". */
    private RuntimeException indisponivel(Throwable erro) {
        if (erro instanceof RecursoNaoEncontradoException || erro instanceof RegraNegocioException) {
            return (RuntimeException) erro;
        }
        return new RegraNegocioException("Serviço de notificações indisponível. Tente novamente mais tarde.");
    }

    /** Lê o campo "mensagem" do ErrorResponse devolvido pelo notificacoes-service. */
    private String mensagemDoErro(FeignException e) {
        try {
            return mapper.readTree(e.contentUTF8()).path("mensagem").asText("Operação não permitida.");
        } catch (Exception ex) {
            return "Operação não permitida.";
        }
    }
}
