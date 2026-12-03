package com.reco.productrecommendation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.context.annotation.Bean;
import java.io.File;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@SpringBootApplication
@ComponentScan(basePackages = {
    "com.reco.productrecommendation",
    "com.reco.productrecommendation.modules",
    "com.reco.productrecommendation.config",
    "com.reco.productrecommendation.security"
})
public class ProductRecommendationSystemApplication {
    private static final Logger logger = LoggerFactory.getLogger(ProductRecommendationSystemApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(ProductRecommendationSystemApplication.class, args);
    }
}
