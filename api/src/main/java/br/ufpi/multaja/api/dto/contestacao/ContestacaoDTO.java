package br.ufpi.multaja.api.dto.contestacao;

import br.ufpi.multaja.api.enums.StatusContestacao;

import java.time.LocalDateTime;

public record ContestacaoDTO(
        Long id,
        Long notificacaoId,
        Long proprietarioId,
        String texto,
        LocalDateTime dataEnvio,
        StatusContestacao status,
        String justificativa,
        LocalDateTime dataAnalise) {
}
