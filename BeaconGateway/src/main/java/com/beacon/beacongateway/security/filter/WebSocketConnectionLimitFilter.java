
package com.beacon.beacongateway.security.filter;

import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Component
@RequiredArgsConstructor
public class WebSocketConnectionLimitFilter
        implements GlobalFilter, Ordered {

    private final ConcurrentMap<String, UUID> activeConnections =
            new ConcurrentHashMap<>();

    @Override
    public Mono<Void> filter(
            ServerWebExchange exchange,
            GatewayFilterChain chain) {

        String path = exchange.getRequest().getURI().getPath();
        String upgrade = exchange.getRequest()
                .getHeaders().getUpgrade();

        if (!"/beacon/api/v1/code/ws".equals(path)
                || !"websocket".equalsIgnoreCase(upgrade)) {
            return chain.filter(exchange);
        }

        String problemId = exchange.getRequest()
                .getQueryParams().getFirst("problemId");

        if (problemId == null || problemId.isBlank()) {
            exchange.getResponse()
                    .setStatusCode(HttpStatus.BAD_REQUEST);
            return exchange.getResponse().setComplete();
        }

        return exchange.getPrincipal()
                .cast(OAuth2AuthenticationToken.class)
                .flatMap(auth -> {
                    String userId = auth.getName();
                    String key = userId + ":" + problemId;
                    UUID connectionId = UUID.randomUUID();

                    if (activeConnections.putIfAbsent(
                            key, connectionId) != null) {
                        exchange.getResponse()
                                .setStatusCode(HttpStatus.CONFLICT);
                        return exchange.getResponse().setComplete();
                    }

                    return chain.filter(exchange)
                            .doFinally(signal ->
                                    activeConnections.remove(
                                            key, connectionId));
                })
                .switchIfEmpty(Mono.defer(() -> {
                    exchange.getResponse()
                            .setStatusCode(HttpStatus.UNAUTHORIZED);
                    return exchange.getResponse().setComplete();
                }));
    }

    @Override
    public int getOrder() {
        return 1;
    }
}
