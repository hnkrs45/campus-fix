package com.campusfix.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI campusFixOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CampusFix REST API")
                        .version("1.0.0")
                        .description("University facilities issue-and-request tracker API."));
    }
}
