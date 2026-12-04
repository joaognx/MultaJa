package br.ufpi.multaja.api.dto.notificacao;

import br.ufpi.multaja.api.enums.StatusNotificacao;
import jakarta.validation.constraints.NotNull;

/** Corpo da rota interna PUT /internal/notificacoes/{id}/status. */
public record AtualizarStatusRequest(@NotNull StatusNotificacao status) {
}
