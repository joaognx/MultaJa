package br.ufpi.multaja.api.dto.notificacao;

import br.ufpi.multaja.api.enums.TipoInfracao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;

import java.time.LocalDate;

/** RF-A02: corpo do POST /api/admin/notificacoes. */
public record NotificacaoRequest(
        @NotNull Long unidadeId,
        @NotNull TipoInfracao tipo,
        @NotBlank String descricao,
        @NotNull @PastOrPresent LocalDate dataOcorrencia) {
}
