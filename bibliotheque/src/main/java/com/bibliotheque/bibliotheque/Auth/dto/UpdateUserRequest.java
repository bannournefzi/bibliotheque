package com.bibliotheque.bibliotheque.Auth.dto;

import com.bibliotheque.bibliotheque.Auth.entity.Region;
import com.bibliotheque.bibliotheque.Auth.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserRequest {

    @NotBlank(message = "Le prénom est obligatoire")
    private String firstname;

    @NotBlank(message = "Le nom est obligatoire")
    private String lastname;

    @Email(message = "Email invalide")
    @NotBlank(message = "L'email est obligatoire")
    private String email;

    @NotNull(message = "Le rôle est obligatoire")
    private Role role;

    @NotNull(message = "Le statut est obligatoire")
    private Boolean enabled;

    // Champs de profil — facultatifs
    private LocalDate dateOfBirth;

    @Pattern(regexp = "^(2|4|5|9)[0-9]{7}$", message = "Le numéro de téléphone doit être au format tunisien")
    private String phoneNumber;

    private Region region;
}