package br.ufpi.multaja.api.dto.contestacao;

import br.ufpi.multaja.api.enums.DecisaoContestacao;
import jakarta.validation.constraints.NotNull;

/** RF-A05: justificativa é obrigatória quando decisao = REJEITAR (validar no Service). */
public record RespostaContestacaoRequest(@NotNull DecisaoContestacao decisao, String justificativa) {
}
