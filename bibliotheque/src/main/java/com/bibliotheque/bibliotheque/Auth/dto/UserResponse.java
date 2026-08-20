package com.bibliotheque.bibliotheque.Auth.dto;

import com.bibliotheque.bibliotheque.Auth.entity.Region;
import com.bibliotheque.bibliotheque.Auth.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long id;
    private String firstname;
    private String lastname;
    private String email;
    private Role role;
    private Boolean enabled;
    private LocalDateTime createdAt;
    private LocalDate dateOfBirth;
    private String phoneNumber;
    private Region region;
}