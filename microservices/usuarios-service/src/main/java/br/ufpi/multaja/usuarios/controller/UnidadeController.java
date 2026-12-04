package br.ufpi.multaja.usuarios.controller;

import br.ufpi.multaja.api.dto.unidade.UnidadeDTO;
import br.ufpi.multaja.usuarios.service.UnidadeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class UnidadeController {

    private final UnidadeService unidadeService;

    public UnidadeController(UnidadeService unidadeService) {
        this.unidadeService = unidadeService;
    }

    /** Pública (via gateway, só ADMIN): alimenta o select do formulário de notificação. */
    @GetMapping("/api/admin/unidades")
    public List<UnidadeDTO> listar() {
        return unidadeService.listar();
    }

    /** Interna: usada pelo notificacoes-service no RF-A02. Não é roteada pelo gateway. */
    @GetMapping("/internal/unidades/{id}")
    public UnidadeDTO buscar(@PathVariable Long id) {
        return unidadeService.buscar(id);
    }
}
