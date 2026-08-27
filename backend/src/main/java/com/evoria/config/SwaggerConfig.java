package com.evoria.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI evoriaOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("Evoria Event Management API")
                        .description("Backend APIs for Evoria Event Management System")
                        .version("1.0"));
    }
}