package com.reco.productrecommendation.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class OpenApiConfig {

    @Bean
    @Primary
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .components(new Components().addSecuritySchemes("bearerAuth",
                        new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .in(SecurityScheme.In.HEADER)
                                .name("Authorization")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .info(new Info()
                        .title("Product Recommendation System API")
                        .version("1.0")
                        .description("API for Product Recommendation System"));
    }

    @Bean
    public GroupedOpenApi authApi() {
        return GroupedOpenApi.builder()
                .group("auth")
                .pathsToMatch("/api/auth/**", "/auth/**")
                .build();
    }

    @Bean
    public GroupedOpenApi userApi() {
        return GroupedOpenApi.builder()
                .group("user")
                .pathsToMatch("/api/users/**")
                .build();
    }

    @Bean
    public GroupedOpenApi profileApi() {
        return GroupedOpenApi.builder()
                .group("profile")
                .pathsToMatch("/api/profile/**")
                .build();
    }

    @Bean
    public GroupedOpenApi adminApi() {
        return GroupedOpenApi.builder()
                .group("admin")
                .pathsToMatch("/api/admin/**", "/api/dashboard/**")
                .build();
    }

    @Bean
    public GroupedOpenApi analyticsApi() {
        return GroupedOpenApi.builder()
                .group("analytics")
                .pathsToMatch("/api/analytics/**", "/api/dashboard/**")
                .build();
    }

    @Bean
    public GroupedOpenApi productApi() {
        return GroupedOpenApi.builder()
                .group("product")
                .pathsToMatch("/api/products/**")
                .build();
    }

    @Bean
    public GroupedOpenApi cartApi() {
        return GroupedOpenApi.builder()
                .group("cart")
                .pathsToMatch("/api/cart/**")
                .build();
    }

    @Bean
    public GroupedOpenApi categoryApi() {
        return GroupedOpenApi.builder()
                .group("category")
                .pathsToMatch("/api/categories/**")
                .build();
    }

    @Bean
    public GroupedOpenApi wishlistApi() {
        return GroupedOpenApi.builder()
                .group("wishlist")
                .pathsToMatch("/api/wishlist/**")
                .build();
    }

    @Bean
    public GroupedOpenApi orderApi() {
        return GroupedOpenApi.builder()
                .group("order")
                .pathsToMatch("/api/orders/**")
                .build();
    }

    @Bean
    public GroupedOpenApi reviewApi() {
        return GroupedOpenApi.builder()
                .group("review")
                .pathsToMatch("/api/reviews/**")
                .build();
    }

    @Bean
    public GroupedOpenApi notificationApi() {
        return GroupedOpenApi.builder()
                .group("notification")
                .pathsToMatch("/api/notifications/**")
                .build();
    }

    @Bean
    public GroupedOpenApi sessionApi() {
        return GroupedOpenApi.builder()
                .group("session")
                .pathsToMatch("/api/sessions/**")
                .build();
    }

    @Bean
    public GroupedOpenApi searchHistoryApi() {
        return GroupedOpenApi.builder()
                .group("search-history")
                .pathsToMatch("/api/search-history/**")
                .build();
    }

    @Bean
    public GroupedOpenApi userEventApi() {
        return GroupedOpenApi.builder()
                .group("user-events")
                .pathsToMatch("/api/user-events/**")
                .build();
    }

    @Bean
    public GroupedOpenApi offerApi() {
        return GroupedOpenApi.builder()
                .group("offer")
                .pathsToMatch("/api/offers/**")
                .build();
    }

    @Bean
    public GroupedOpenApi vendorAuthApi() {
        return GroupedOpenApi.builder()
                .group("vendor-auth")
                .pathsToMatch("/api/vendor/auth/**")
                .build();
    }

    @Bean
    public GroupedOpenApi vendorApi() {
        return GroupedOpenApi.builder()
                .group("vendor")
                .pathsToMatch("/api/vendors/**")
                .build();
    }

    @Bean
    public GroupedOpenApi vendorStatsApi() {
        return GroupedOpenApi.builder()
                .group("vendor-stats")
                .pathsToMatch("/api/vendors/stats/**")
                .build();
    }

    @Bean
    public GroupedOpenApi vendorProductsApi() {
        return GroupedOpenApi.builder()
                .group("vendor-products")
                .pathsToMatch("/api/vendors/products/**")
                .build();
    }
}
