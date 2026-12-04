package br.ufpi.multaja.contestacoes.repository;

import br.ufpi.multaja.contestacoes.model.Contestacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ContestacaoRepository extends JpaRepository<Contestacao, Long> {
    Optional<Contestacao> findByNotificacaoId(Long notificacaoId);

    boolean existsByNotificacaoId(Long notificacaoId);
}
