package br.ufpi.multaja.usuarios.service;

import br.ufpi.multaja.api.dto.auth.LoginRequest;
import br.ufpi.multaja.api.dto.auth.LoginResponse;
import br.ufpi.multaja.usuarios.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.encoder = encoder;
    }

    /**
     * RF-A01 / RF-P01 (Pessoa 1).
     * 1. buscar por e-mail; 2. conferir a senha com encoder.matches;
     * 3. se falhar: throw new NaoAutenticadoException("E-mail ou senha inválidos") -> 401;
     * 4. gerar JWT (jjwt) com subject = id e claim "perfil", assinado com jwt.secret.
     */
    public LoginResponse login(LoginRequest request) {
        throw new UnsupportedOperationException("TODO RF-A01/RF-P01");
    }
}
