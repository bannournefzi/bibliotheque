package com.bibliotheque.bibliotheque.Auth.service;

import com.bibliotheque.bibliotheque.Auth.dto.CreateAdminRequest;
import com.bibliotheque.bibliotheque.Auth.dto.CreateUserRequest;
import com.bibliotheque.bibliotheque.Auth.dto.UpdateUserRequest;
import com.bibliotheque.bibliotheque.Auth.dto.UserResponse;
import com.bibliotheque.bibliotheque.Auth.entity.Role;
import com.bibliotheque.bibliotheque.Auth.entity.User;
import com.bibliotheque.bibliotheque.Auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public void createOrPromoteAdmin(CreateAdminRequest request) {
        userRepository.findByEmail(request.getEmail())
                .ifPresentOrElse(
                        this::promoteToAdmin,
                        () -> createAdmin(request)
                );
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll(Sort.by("id")).stream()
                .map(this::toResponse)
                .toList();
    }

    public UserResponse getUserById(Long id) {
        return toResponse(findUser(id));
    }

    public UserResponse createUser(CreateUserRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalStateException("Un compte existe déjà avec cet email");
        }

        var user = User.builder()
                .firstname(request.getFirstname())
                .lastname(request.getLastname())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .enabled(true)
                .dateOfBirth(request.getDateOfBirth())
                .phoneNumber(request.getPhoneNumber())
                .region(request.getRegion())
                .build();

        return toResponse(userRepository.save(user));
    }

    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = findUser(id);

        var existing = userRepository.findByEmail(request.getEmail());
        if (existing.isPresent() && !existing.get().getId().equals(id)) {
            throw new IllegalStateException("Un compte existe déjà avec cet email");
        }

        user.setFirstname(request.getFirstname());
        user.setLastname(request.getLastname());
        user.setEmail(request.getEmail());
        user.setRole(request.getRole());
        user.setEnabled(request.getEnabled());
        user.setDateOfBirth(request.getDateOfBirth());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRegion(request.getRegion());

        return toResponse(userRepository.save(user));
    }

    public void deleteUser(Long id) {
        findUser(id);
        userRepository.deleteById(id);
    }

    private void promoteToAdmin(User user) {
        user.setRole(Role.ADMIN);
        user.setEnabled(true);
        user.setActivationToken(null);
        userRepository.save(user);
    }

    private void createAdmin(CreateAdminRequest request) {
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new IllegalStateException("Un mot de passe est requis pour créer un nouveau compte");
        }

        var user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ADMIN)
                .enabled(true)
                .build();

        userRepository.save(user);
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalStateException("Utilisateur introuvable"));
    }

    private UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .firstname(user.getFirstname())
                .lastname(user.getLastname())
                .email(user.getEmail())
                .role(user.getRole())
                .enabled(Boolean.TRUE.equals(user.getEnabled()))
                .createdAt(user.getCreatedAt())
                .dateOfBirth(user.getDateOfBirth())
                .phoneNumber(user.getPhoneNumber())
                .region(user.getRegion())
                .build();
    }
}