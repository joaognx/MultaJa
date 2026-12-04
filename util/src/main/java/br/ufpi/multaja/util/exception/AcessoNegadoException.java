package br.ufpi.multaja.util.exception;

/** HTTP 403 — usuário sem permissão. */
public class AcessoNegadoException extends RuntimeException {
    public AcessoNegadoException(String mensagem) {
        super(mensagem);
    }
}
