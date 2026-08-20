package com.bibliotheque.bibliotheque.Auth.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Sert les images de couverture stockées dans uploads/books/
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }
}