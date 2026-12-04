package br.ufpi.multaja.api.dto.auth;

import br.ufpi.multaja.api.enums.Perfil;

public record LoginResponse(String token, Long usuarioId, String nome, Perfil perfil) {
}
