package br.ufpi.multaja.contestacoes.controller;

import br.ufpi.multaja.api.Headers;
import br.ufpi.multaja.api.dto.contestacao.ContestacaoDTO;
import br.ufpi.multaja.api.dto.contestacao.ContestacaoRequest;
import br.ufpi.multaja.api.dto.contestacao.RespostaContestacaoRequest;
import br.ufpi.multaja.contestacoes.service.ContestacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ContestacaoController {

    private final ContestacaoService service;

    public ContestacaoController(ContestacaoService service) {
        this.service = service;
    }

    /** RF-P03 (gateway garante perfil PROPRIETARIO). */
    @PostMapping("/api/proprietario/notificacoes/{notificacaoId}/contestacao")
    @ResponseStatus(HttpStatus.CREATED)
    public ContestacaoDTO contestar(@PathVariable Long notificacaoId,
                                    @RequestHeader(Headers.USER_ID) Long usuarioId,
                                    @Valid @RequestBody ContestacaoRequest request) {
        return service.contestar(notificacaoId, usuarioId, request);
    }

    /** RF-A05 (gateway garante perfil ADMIN). */
    @PostMapping("/api/admin/contestacoes/{id}/resposta")
    public ContestacaoDTO responder(@PathVariable Long id, @Valid @RequestBody RespostaContestacaoRequest request) {
        return service.responder(id, request);
    }

    /** Interna: não roteada no gateway. */
    @GetMapping("/internal/contestacoes")
    public List<ContestacaoDTO> buscarPorNotificacao(@RequestParam Long notificacaoId) {
        return service.buscarPorNotificacao(notificacaoId);
    }
}
