package br.ufpi.multaja.gateway;

import br.ufpi.multaja.api.Headers;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Objects;

@Component
public class AutenticacaoFilter implements GlobalFilter, Ordered {

    private final SecretKey chave;

    public AutenticacaoFilter(@Value("${jwt.secret}") String segredo) {
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
    }


    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest limpa = exchange.getRequest().mutate()
                .headers(h -> {
                    h.remove(Headers.USER_ID);
                    h.remove(Headers.USER_PERFIL);
                })
                .build();

        String caminho = limpa.getPath().value();

        if (caminho.startsWith("/api/auth/")) {
            return chain.filter(exchange.mutate().request(limpa).build());
        }

        String auth = limpa.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

        if (auth == null || !auth.startsWith("Bearer ")){
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }


       String token = auth.substring(7);

        Claims claims;
        try {
            claims = Jwts.parser()
                    .verifyWith(chave)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (JwtException e) {
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }

        String usuarioId = claims.getSubject();
        String perfil = claims.get("perfil", String.class);

        if (caminho.startsWith("/api/admin") && !Objects.equals(perfil, "ADMIN")){
            exchange.getResponse().setStatusCode(HttpStatus.FORBIDDEN);
            return exchange.getResponse().setComplete();
        }

        if (caminho.startsWith("/api/proprietario") && !Objects.equals(perfil, "PROPRIETARIO")){
            exchange.getResponse().setStatusCode(HttpStatus.FORBIDDEN);
            return exchange.getResponse().setComplete();
        }

        ServerHttpRequest comUsuario = limpa.mutate()
                .header(Headers.USER_ID, usuarioId)
                .header(Headers.USER_PERFIL, perfil)
                .build();

        return chain.filter(exchange.mutate().request(comUsuario).build());
    }

    @Override
    public int getOrder() {
        return -1;
    }
}