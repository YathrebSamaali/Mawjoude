package com.reco.productrecommendation.modules.category.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CategorySwaggerConfig {

    @Bean
    public GroupedOpenApi categoryGroupedOpenApi() {
        return GroupedOpenApi.builder()
                .group("category")
                .pathsToMatch("/api/categories/**")
                .build();
    }

    @Bean
    @ConditionalOnMissingBean(OpenAPI.class)
    public OpenAPI categoryOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Category API")
                        .description("API de gestion des catégories, hiérarchie et filtrage produit")
                        .version("1.0"));
    }
}
