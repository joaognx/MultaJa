package br.ufpi.multaja.api;

/** Cabeçalhos que o Gateway preenche depois de validar o JWT. */
public final class Headers {
    public static final String USER_ID = "X-User-Id";
    public static final String USER_PERFIL = "X-User-Perfil";

    private Headers() {
    }
}
