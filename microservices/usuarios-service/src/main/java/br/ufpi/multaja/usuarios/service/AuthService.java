package br.ufpi.multaja.usuarios.service;

import br.ufpi.multaja.api.dto.auth.LoginRequest;
import br.ufpi.multaja.api.dto.auth.LoginResponse;
import br.ufpi.multaja.usuarios.model.Usuario;
import br.ufpi.multaja.usuarios.repository.UsuarioRepository;
import br.ufpi.multaja.util.exception.NaoAutenticadoException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final SecretKey chave;
    private final long expiracaoMs;

    // @Value lê os valores do application.yml (jwt.secret e jwt.expiration-ms)
    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder,
                       @Value("${jwt.secret}") String segredo,
                       @Value("${jwt.expiration-ms}") long expiracaoMs) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        this.expiracaoMs = expiracaoMs;
    }

    public LoginResponse login(LoginRequest request) {
        // 1 e 2: busca pelo e-mail e confere a senha; se qualquer um falhar -> 401
        Usuario usuario = usuarios.findByEmail(request.email())
                .filter(u -> encoder.matches(request.senha(), u.getSenhaHash()))
                .orElseThrow(() -> new NaoAutenticadoException("E-mail ou senha inválidos"));

        // 3: gera o JWT com o id (subject) e o perfil (claim), válido por 1 hora
        Date agora = new Date();
        String token = Jwts.builder()
                .subject(usuario.getId().toString())
                .claim("perfil", usuario.getPerfil().name())
                .issuedAt(agora)
                .expiration(new Date(agora.getTime() + expiracaoMs))
                .signWith(chave)
                .compact();

        return new LoginResponse(token, usuario.getId(), usuario.getNome(), usuario.getPerfil());
    }
}