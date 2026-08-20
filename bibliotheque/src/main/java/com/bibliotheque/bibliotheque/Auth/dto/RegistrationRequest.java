package com.bibliotheque.bibliotheque.Auth.dto;

import com.bibliotheque.bibliotheque.Auth.entity.Region;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class RegistrationRequest {

    @NotBlank(message = "First name is mandatory")
    private String firstname;

    @NotBlank(message = "Last name is mandatory")
    private String lastname;

    @Email(message = "Email is not formatted")
    @NotEmpty(message = "Email is mandatory")
    @NotBlank(message = "Email is mandatory")
    private String email;

    @NotEmpty(message = "Password is mandatory")
    @NotBlank(message = "Password is mandatory")
    @Size(min = 8, message = "Password should be at least 8 characters")
    private String password;

    // Champs de profil — facultatifs (colonnes NULLABLE)
    private LocalDate dateOfBirth;

    // Téléphone tunisien : mobile (2, 4, 5, 9) suivi de 7 chiffres
    @Pattern(regexp = "^(2|4|5|9)[0-9]{7}$", message = "Le numéro de téléphone doit être au format tunisien")
    private String phoneNumber;

    private Region region;
}