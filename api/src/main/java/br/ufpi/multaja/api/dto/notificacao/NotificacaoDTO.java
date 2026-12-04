package br.ufpi.multaja.api.dto.notificacao;

import br.ufpi.multaja.api.enums.StatusNotificacao;
import br.ufpi.multaja.api.enums.TipoInfracao;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Item de listagem e dados básicos de uma notificação. */
public record NotificacaoDTO(
        Long id,
        Long unidadeId,
        Long proprietarioId,
        TipoInfracao tipo,
        String descricao,
        LocalDate dataOcorrencia,
        LocalDateTime dataRegistro,
        StatusNotificacao status,
        LocalDateTime prazoContestacao) {
}
