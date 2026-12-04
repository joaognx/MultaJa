package br.ufpi.multaja.api.dto.contestacao;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** RF-P03: corpo do POST /api/proprietario/notificacoes/{id}/contestacao. */
public record ContestacaoRequest(@NotBlank @Size(max = 2000) String texto) {
}
