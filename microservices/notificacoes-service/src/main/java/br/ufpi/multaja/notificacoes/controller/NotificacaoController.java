package br.ufpi.multaja.notificacoes.controller;

import br.ufpi.multaja.api.Headers;
import br.ufpi.multaja.api.dto.notificacao.AtualizarStatusRequest;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDTO;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoDetalheDTO;
import br.ufpi.multaja.api.dto.notificacao.NotificacaoRequest;
import br.ufpi.multaja.api.enums.StatusNotificacao;
import br.ufpi.multaja.notificacoes.service.NotificacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class NotificacaoController {

    private final NotificacaoService service;

    public NotificacaoController(NotificacaoService service) {
        this.service = service;
    }

    // ---------- Administrador (o gateway garante perfil ADMIN) ----------

    @PostMapping("/api/admin/notificacoes")
    @ResponseStatus(HttpStatus.CREATED)
    public NotificacaoDTO registrar(@Valid @RequestBody NotificacaoRequest request) {
        return service.registrar(request);
    }

    @GetMapping("/api/admin/notificacoes")
    public List<NotificacaoDTO> listar(@RequestParam(required = false) Long unidadeId,
                                       @RequestParam(required = false) StatusNotificacao status) {
        return service.listar(unidadeId, status);
    }

    @GetMapping("/api/admin/notificacoes/{id}")
    public NotificacaoDetalheDTO detalharAdmin(@PathVariable Long id) {
        return service.detalharAdmin(id);
    }

    // ---------- Proprietário (o gateway garante perfil PROPRIETARIO) ----------

    @GetMapping("/api/proprietario/notificacoes")
    public List<NotificacaoDTO> listarMinhas(@RequestHeader(Headers.USER_ID) Long usuarioId) {
        return service.listarDoProprietario(usuarioId);
    }

    @GetMapping("/api/proprietario/notificacoes/{id}")
    public NotificacaoDetalheDTO detalharMinha(@PathVariable Long id,
                                               @RequestHeader(Headers.USER_ID) Long usuarioId) {
        return service.detalharProprietario(id, usuarioId);
    }

    // ---------- Internas (usadas pelo contestacoes-service; não roteadas no gateway) ----------

    @GetMapping("/internal/notificacoes/{id}")
    public NotificacaoDTO buscar(@PathVariable Long id) {
        return service.buscar(id);
    }

    @PutMapping("/internal/notificacoes/{id}/status")
    public NotificacaoDTO atualizarStatus(@PathVariable Long id, @Valid @RequestBody AtualizarStatusRequest request) {
        return service.atualizarStatus(id, request.status());
    }
}
