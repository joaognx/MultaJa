package br.ufpi.multaja.notificacoes.client;

import br.ufpi.multaja.api.dto.contestacao.ContestacaoDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

/**
 * Devolve lista vazia ou com 1 item (no máximo uma contestação por notificação).
 * Pessoa 2: envolver a chamada com @CircuitBreaker(name = "contestacoes", fallbackMethod = ...)
 * no Service, montando NotificacaoDetalheDTO com contestacaoIndisponivel = true no fallback.
 */
@FeignClient(name = "contestacoes-service")
public interface ContestacoesClient {

    @GetMapping("/internal/contestacoes")
    List<ContestacaoDTO> buscarPorNotificacao(@RequestParam("notificacaoId") Long notificacaoId);
}
