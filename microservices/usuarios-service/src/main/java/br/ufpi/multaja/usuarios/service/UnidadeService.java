package br.ufpi.multaja.usuarios.service;

import br.ufpi.multaja.api.dto.unidade.UnidadeDTO;
import br.ufpi.multaja.usuarios.model.Unidade;
import br.ufpi.multaja.usuarios.repository.UnidadeRepository;
import br.ufpi.multaja.util.exception.RecursoNaoEncontradoException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class UnidadeService {

    private final UnidadeRepository unidades;

    public UnidadeService(UnidadeRepository unidades) {
        this.unidades = unidades;
    }

    public List<UnidadeDTO> listar() {
        return unidades.findAll().stream().map(this::toDTO).toList();
    }

    public UnidadeDTO buscar(Long id) {
        return unidades.findById(id)
                .map(this::toDTO)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Unidade " + id + " não encontrada"));
    }

    private UnidadeDTO toDTO(Unidade u) {
        return new UnidadeDTO(u.getId(), u.getIdentificacao(),
                u.getProprietario().getId(), u.getProprietario().getNome());
    }
}
