package com.beacon.beacongateway.RateLimiter;

import com.beacon.beacongateway.config.KeyResolverForRateLimiter;
import com.beacon.beacongateway.config.OAuth2AuthorizationConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class RateLimiter implements GlobalFilter, Ordered {
    private final GatewayRateLimiter gatewayRateLimiter;
    private final RateLimitProperties properties;
    private final KeyResolverForRateLimiter key;
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest()
                .getPath()
                .value();

        int limit = resolveLimit(path);
        return key.resolve(exchange)
                .flatMap(key -> {

                    String bucketKey = key + ":" + getRoute(path);

                    boolean allowed =
                            gatewayRateLimiter.tryConsume(bucketKey, limit);

                    if (!allowed) {
                        exchange.getResponse()
                                .setStatusCode(
                                        HttpStatus.TOO_MANY_REQUESTS
                                );

                        exchange.getResponse()
                                .getHeaders()
                                .add(
                                        "Retry-After",
                                        "60"
                                );

                        return exchange.getResponse()
                                .setComplete();
                    }

                    return chain.filter(exchange);
                });
    };
    private int resolveLimit(String path) {

        if (path.startsWith("/beacon/api/v1/code")) {
            return properties.getCodeLimit();
        }

        if (path.startsWith("/beacon/api/v1/ai")) {
            return properties.getAiLimit();
        }

        if (path.startsWith("/beacon/api/v1/user")) {
            return properties.getUserLimit();
        }

        if (path.startsWith("/beacon/api/v1/auth")) {
            return properties.getAuthLimit();
        }

        return properties.getDefaultLimit();
    }

    private String getRoute(String path) {

        if (path.startsWith("/beacon/api/v1/code")) {
            return "CODE";
        }

        if (path.startsWith("/beacon/api/v1/ai")) {
            return "AI";
        }

        if (path.startsWith("/beacon/api/v1/user")) {
            return "USER";
        }

        if (path.startsWith("/beacon/api/v1/auth")) {
            return "AUTH";
        }

        return "DEFAULT";
    }


    @Override
    public int getOrder() {
        return -100;
    }
}
