package br.ufpi.multaja.notificacoes.client;


import br.ufpi.multaja.api.dto.contestacao.ContestacaoDTO;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDTO;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDetalheDTO;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Component;

/**
 *  Junta a notificação com a contestação (que vem do contestacoes-service)
 *  Fica em uma classe separada do NotificacaoService para o @CircuitBreaker funcionar **/

@Component
public class ContestacaoConsulta {

    private final ContestacoesClient client;

    public ContestacaoConsulta(ContestacoesClient client){
        this.client = client;
    }

    @CircuitBreaker(name= "contestacoes", fallbackMethod = "semContestacao")
    public NotificacaoDetalheDTO detalhar(NotificacaoDTO notificacao){
        ContestacaoDTO contestacao = client.buscarPorNotificacao(notificacao.id())
                .stream().findFirst().orElse(null);
        return new NotificacaoDetalheDTO(notificacao, contestacao, false);
    }

    /** Fallback: o contestacoes-service caiu ou demorou; a notificação aparece mesmo assim. */
    private NotificacaoDetalheDTO semContestacao(NotificacaoDTO notificacao, Throwable erro){
        return new NotificacaoDetalheDTO(notificacao, null, true);
    }
}
