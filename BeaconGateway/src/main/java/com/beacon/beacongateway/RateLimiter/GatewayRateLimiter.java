package com.beacon.beacongateway.RateLimiter;
import com.github.benmanes.caffeine.cache.Cache;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class GatewayRateLimiter {

    private final Cache<String, Bucket> bucketCache;

    public boolean tryConsume(String key, int capacity) {

        Bucket bucket = bucketCache.get(
                key + ":" + capacity,
                k -> createBucket(capacity)
        );

        return bucket.tryConsume(1);
    }

    private Bucket createBucket(int capacity) {

        Bandwidth limit = Bandwidth.builder()
                .capacity(capacity)
                .refillGreedy(capacity, Duration.ofMinutes(1))
                .build();

        return Bucket.builder()
                .addLimit(limit)
                .build();
    }
}
