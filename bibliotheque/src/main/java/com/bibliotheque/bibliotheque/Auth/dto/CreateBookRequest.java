package com.bibliotheque.bibliotheque.Auth.dto;

import com.bibliotheque.bibliotheque.Auth.entity.Category;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateBookRequest {

    @NotBlank(message = "Le titre est obligatoire")
    private String title;

    @NotBlank(message = "L'auteur est obligatoire")
    private String author;

    private String isbn;

    @NotNull(message = "La catégorie est obligatoire")
    private Category category;

    private String description;

    @Min(value = 1000, message = "L'année de publication est invalide")
    private Integer publicationYear;

    private String publisher;

    private String language;

    @Min(value = 1, message = "Le nombre de pages est invalide")
    private Integer pageCount;

    @NotNull(message = "La quantité est obligatoire")
    @Min(value = 0, message = "La quantité doit être positive ou nulle")
    private Integer quantity;
}