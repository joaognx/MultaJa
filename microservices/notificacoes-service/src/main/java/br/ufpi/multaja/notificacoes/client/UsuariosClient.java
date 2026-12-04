package br.ufpi.multaja.notificacoes.client;

import br.ufpi.multaja.api.dto.unidade.UnidadeDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/** Endereço resolvido pelo Eureka a partir do nome do serviço. */
@FeignClient(name = "usuarios-service")
public interface UsuariosClient {

    @GetMapping("/internal/unidades/{id}")
    UnidadeDTO buscarUnidade(@PathVariable("id") Long id);
}
