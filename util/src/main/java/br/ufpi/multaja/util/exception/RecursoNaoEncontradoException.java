package br.ufpi.multaja.util.exception;

/** HTTP 404 — recurso não existe (ou não pertence ao usuário). */
public class RecursoNaoEncontradoException extends RuntimeException {
    public RecursoNaoEncontradoException(String mensagem) {
        super(mensagem);
    }
}
