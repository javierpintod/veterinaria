package com.vetcare.controller;

import com.vetcare.dto.AuthResponse;
import com.vetcare.dto.LoginRequest;
import com.vetcare.dto.RegisterRequest;
import com.vetcare.dto.UserDto;
import com.vetcare.model.Role;
import com.vetcare.model.User;
import com.vetcare.repository.UserRepository;
import com.vetcare.security.JwtTokenProvider;
import com.vetcare.security.UserSessionManager;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthController(AuthenticationManager authenticationManager,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest, HttpServletRequest request) {
        String identifier = loginRequest.getUsername();
        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier))
                .orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Credenciales inválidas", "message", "El usuario o correo no existe"));
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getUsername(), loginRequest.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        // Patrón Singleton: registra la única instancia activa para este usuario (reemplaza cualquier sesión previa)
        String clientInfo = request.getHeader("User-Agent");
        UserSessionManager.RegistrationResult registration = UserSessionManager.getInstance()
                .registerSession(user.getUsername(), jwt, user.getRole().name(), clientInfo != null ? clientInfo : "Web Client");

        return ResponseEntity.ok(new AuthResponse(
                jwt,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getLicenseNumber(),
                registration.getSession().getSessionId(),
                registration.isPreviousSessionInvalidated()
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest registerRequest, HttpServletRequest request) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Conflicto", "message", "El nombre de usuario ya está registrado"));
        }

        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Conflicto", "message", "El correo electrónico ya está en uso"));
        }

        User user = new User(
                registerRequest.getUsername(),
                registerRequest.getEmail(),
                passwordEncoder.encode(registerRequest.getPassword()),
                registerRequest.getFullName(),
                registerRequest.getRole() != null ? registerRequest.getRole() : Role.ROLE_VET,
                registerRequest.getLicenseNumber()
        );

        userRepository.save(user);

        String jwt = tokenProvider.generateTokenFromUsername(user.getUsername(), user.getRole().name());

        String clientInfo = request.getHeader("User-Agent");
        UserSessionManager.RegistrationResult registration = UserSessionManager.getInstance()
                .registerSession(user.getUsername(), jwt, user.getRole().name(), clientInfo != null ? clientInfo : "Web Client");

        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse(
                jwt,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getLicenseNumber(),
                registration.getSession().getSessionId(),
                registration.isPreviousSessionInvalidated()
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logoutUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof UserDetails userDetails) {
            UserSessionManager.getInstance().invalidateSession(userDetails.getUsername());
            SecurityContextHolder.clearContext();
            return ResponseEntity.ok(Map.of("message", "Instancia de sesión única cerrada correctamente"));
        }
        return ResponseEntity.ok(Map.of("message", "Sin sesión activa"));
    }

    @GetMapping("/sessions")
    public ResponseEntity<?> getActiveSessions() {
        List<Map<String, Object>> sessions = UserSessionManager.getInstance().getAllActiveSessions().stream()
                .map(s -> Map.<String, Object>of(
                        "sessionId", s.getSessionId(),
                        "username", s.getUsername(),
                        "role", s.getRole(),
                        "loginAt", s.getLoginAt().toString()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(Map.of(
                "singletonActiveUsers", UserSessionManager.getInstance().getActiveSessionCount(),
                "sessions", sessions
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserDetails)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "No autenticado"));
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        return ResponseEntity.ok(UserDto.fromEntity(user));
    }
}
