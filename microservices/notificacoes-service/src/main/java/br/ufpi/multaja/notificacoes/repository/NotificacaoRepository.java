package br.ufpi.multaja.notificacoes.repository;

import br.ufpi.multaja.api.enums.StatusNotificacao;
import br.ufpi.multaja.notificacoes.model.Notificacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificacaoRepository extends JpaRepository<Notificacao, Long> {

    /** RF-A03: filtros opcionais (null = sem filtro). */
    @Query("""
            select n from Notificacao n
            where (:unidadeId is null or n.unidadeId = :unidadeId)
              and (:status is null or n.status = :status)
            order by n.dataRegistro desc
            """)
    List<Notificacao> filtrar(@Param("unidadeId") Long unidadeId, @Param("status") StatusNotificacao status);

    /** RF-P02. */
    List<Notificacao> findByProprietarioIdOrderByDataRegistroDesc(Long proprietarioId);
}
