package com.beacon.beacongateway.security.filter;

import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.security.Principal;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Component
@RequiredArgsConstructor
public class WebSocketConnectionLimitFilter implements GlobalFilter, Ordered {
    private final ConcurrentMap<String, UUID> activeConnections =
            new ConcurrentHashMap<>();
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest()
                .getURI()
                .getPath();

        String upgrade = exchange.getRequest()
                .getHeaders()
                .getUpgrade();

        // Apply only to WebSocket handshakes targeting /ws.
        if (!path.endsWith("/ws")
                || !"websocket".equalsIgnoreCase(upgrade)) {
            return chain.filter(exchange);
        }

        return exchange.<Principal>getPrincipal()
                .flatMap(principal -> {
                    // Use authenticated identity, never a client-supplied ID.
                    String userId = principal.getName();

                    UUID connectionId = UUID.randomUUID();

                    // Atomic check-and-register prevents concurrent duplicates.
                    UUID existing = activeConnections.putIfAbsent(
                            userId, connectionId);

                    if (existing != null) {
                        exchange.getResponse()
                                .setStatusCode(HttpStatus.CONFLICT);

                        return exchange.getResponse().setComplete();
                    }

                    // Release the slot when the downstream WebSocket
                    // handling completes, errors, or is cancelled.
                    return chain.filter(exchange)
                            .doFinally(signal ->
                                    activeConnections.remove(
                                            userId, connectionId));
                })
                .switchIfEmpty(Mono.defer(() -> {
                    exchange.getResponse()
                            .setStatusCode(HttpStatus.UNAUTHORIZED);

                    return exchange.getResponse().setComplete();
                }));
    }

    @Override
    public int getOrder() {
        return -10;
    }
}
