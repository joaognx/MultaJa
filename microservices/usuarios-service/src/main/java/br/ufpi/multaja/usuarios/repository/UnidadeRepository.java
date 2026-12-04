package br.ufpi.multaja.usuarios.repository;

import br.ufpi.multaja.usuarios.model.Unidade;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UnidadeRepository extends JpaRepository<Unidade, Long> {
}
