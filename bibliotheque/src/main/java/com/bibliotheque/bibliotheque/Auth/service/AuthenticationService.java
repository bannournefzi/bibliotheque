package com.bibliotheque.bibliotheque.Auth.service;

import com.bibliotheque.bibliotheque.Auth.dto.AuthenticationRequest;
import com.bibliotheque.bibliotheque.Auth.dto.AuthenticationResponse;
import com.bibliotheque.bibliotheque.Auth.dto.RegistrationRequest;
import com.bibliotheque.bibliotheque.Auth.entity.Role;
import com.bibliotheque.bibliotheque.Auth.entity.User;
import com.bibliotheque.bibliotheque.Auth.repository.UserRepository;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private static final Logger log = LoggerFactory.getLogger(AuthenticationService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    @Value("${application.frontend.activate-account-url}")
    private String activateAccountUrl;

    public void register(RegistrationRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalStateException("Un compte existe déjà avec cet email");
        }

        String activationToken = UUID.randomUUID().toString();

        var user = User.builder()
                .firstname(request.getFirstname())
                .lastname(request.getLastname())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .enabled(false)
                .activationToken(activationToken)
                .dateOfBirth(request.getDateOfBirth())
                .phoneNumber(request.getPhoneNumber())
                .region(request.getRegion())
                .build();

        userRepository.save(user);

        String activationLink = activateAccountUrl + "?token=" + activationToken;
        try {
            emailService.sendActivationEmail(user.getEmail(), activationLink);
        } catch (MessagingException e) {
            log.warn("Échec de l'envoi de l'email d'activation pour {}", user.getEmail(), e);
            throw new IllegalStateException("Compte créé mais échec de l'envoi de l'email d'activation");
        }
    }

    public void activateAccount(String token) {
        User user = userRepository.findByActivationToken(token)
                .orElseThrow(() -> new IllegalStateException("Lien d'activation invalide ou déjà utilisé"));

        user.setEnabled(true);
        user.setActivationToken(null);
        userRepository.save(user);
    }

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );
        } catch (AuthenticationException e) {
            log.warn("Échec de connexion pour {} : {}", request.getEmail(), e.getClass().getSimpleName());
            throw e;
        }

        var user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalStateException("Utilisateur introuvable"));

        var jwtToken = jwtService.generateToken(
                Map.of("role", user.getRole().name()),
                user
        );

        return AuthenticationResponse.builder()
                .token(jwtToken)
                .build();
    }
}