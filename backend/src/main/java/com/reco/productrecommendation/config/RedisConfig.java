package com.reco.productrecommendation.config;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Cache Configuration - Use simple in-memory caching without Redis.
 * This prevents cart operations from failing when Redis is unavailable.
 */
@Configuration
@EnableCaching
public class RedisConfig {

    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager(
                "cart",
                "cartCount",
                "cartTotal",
                "cartItems"
        );
    }
}
