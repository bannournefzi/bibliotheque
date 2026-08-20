package com.bibliotheque.bibliotheque.Auth.Controller;

import com.bibliotheque.bibliotheque.Auth.dto.AuthenticationRequest;
import com.bibliotheque.bibliotheque.Auth.dto.AuthenticationResponse;
import com.bibliotheque.bibliotheque.Auth.dto.RegistrationRequest;
import com.bibliotheque.bibliotheque.Auth.service.AuthenticationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthenticationController {

    private final AuthenticationService service;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ResponseEntity<?> register(@RequestBody @Valid RegistrationRequest request) {
        service.register(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/authenticate")
    public ResponseEntity<AuthenticationResponse> authenticate(@RequestBody @Valid AuthenticationRequest request) {
        return ResponseEntity.ok(service.authenticate(request));
    }

    @GetMapping("/activate-account")
    public ResponseEntity<Map<String, String>> activateAccount(@RequestParam String token) {
        service.activateAccount(token);
        return ResponseEntity.ok(Map.of("message", "Compte activé avec succès. Vous pouvez vous connecter."));
    }
}