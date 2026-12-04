package br.ufpi.multaja.api.dto.notificacao;

import br.ufpi.multaja.api.dto.contestacao.ContestacaoDTO;

/**
 * RF-A04 / RF-P04: notificação + contestação (pode ser null).
 * contestacaoIndisponivel = true quando o contestacoes-service falhou (fallback do Circuit Breaker).
 */
public record NotificacaoDetalheDTO(
        NotificacaoDTO notificacao,
        ContestacaoDTO contestacao,
        boolean contestacaoIndisponivel) {
}
