package br.ufpi.multaja.util.exception;

/** HTTP 422 — regra violada (prazo vencido, status errado, justificativa ausente...). */
public class RegraNegocioException extends RuntimeException {
    public RegraNegocioException(String mensagem) {
        super(mensagem);
    }
}
