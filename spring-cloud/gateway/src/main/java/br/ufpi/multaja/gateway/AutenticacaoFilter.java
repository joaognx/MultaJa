package br.ufpi.multaja.gateway;

import br.ufpi.multaja.api.Headers;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Filtro global de autenticação (Pessoa 1, sábado).
 *
 * Já feito: remove X-User-Id / X-User-Perfil que venham do cliente, para ninguém se passar por outro usuário.
 *
 * TODO:
 *  1. Se o caminho começa com /api/auth/ -> deixar passar sem token.
 *  2. Ler "Authorization: Bearer <token>"; ausente ou inválido -> responder 401.
 *  3. Validar o token com jjwt (Jwts.parser().verifyWith(chave).build().parseSignedClaims(token)),
 *     usando a mesma jwt.secret do usuarios-service.
 *  4. /api/admin/** exige perfil ADMIN; /api/proprietario/** exige PROPRIETARIO -> senão 403.
 *  5. Repassar Headers.USER_ID (subject) e Headers.USER_PERFIL (claim "perfil") para o serviço.
 */
@Component
public class AutenticacaoFilter implements GlobalFilter, Ordered {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest limpa = exchange.getRequest().mutate()
                .headers(h -> {
                    h.remove(Headers.USER_ID);
                    h.remove(Headers.USER_PERFIL);
                })
                .build();

        // TODO passos 1 a 5
        return chain.filter(exchange.mutate().request(limpa).build());
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
