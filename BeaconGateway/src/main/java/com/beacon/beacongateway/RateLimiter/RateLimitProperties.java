package com.beacon.beacongateway.RateLimiter;
import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "rate-limit")
@Getter
public class RateLimitProperties {

    @Value("${rate-limit.default-limit}")
    private int defaultLimit;
    @Value("${rate-limit.code-limit}")
    private int codeLimit;
    @Value("${rate-limit.ai-limit}")
    private int aiLimit;
    @Value("${rate-limit.user-limit}")
    private int userLimit;
    @Value("${rate-limit.auth-limit}")
    private int authLimit;
    public void setDefaultLimit(int defaultLimit) {
        this.defaultLimit = defaultLimit;
    }

    public void setCodeLimit(int codeLimit) {
        this.codeLimit = codeLimit;
    }

    public void setAiLimit(int aiLimit) {
        this.aiLimit = aiLimit;
    }

    public void setUserLimit(int userLimit) {
        this.userLimit = userLimit;
    }

    public void setAuthLimit(int authLimit) {
        this.authLimit = authLimit;
    }
}