package br.ufpi.multaja.contestacoes.client;

import br.ufpi.multaja.api.dto.notificacao.AtualizarStatusRequest;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * Rotas internas do notificacoes-service. Usamos PUT (e não PATCH) porque o
 * cliente HTTP padrão do Feign não suporta PATCH.
 */
@FeignClient(name = "notificacoes-service")
public interface NotificacoesClient {

    @GetMapping("/internal/notificacoes/{id}")
    NotificacaoDTO buscar(@PathVariable("id") Long id);

    @PutMapping("/internal/notificacoes/{id}/status")
    NotificacaoDTO atualizarStatus(@PathVariable("id") Long id, @RequestBody AtualizarStatusRequest request);
}
