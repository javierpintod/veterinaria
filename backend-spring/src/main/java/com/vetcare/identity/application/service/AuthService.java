package com.vetcare.identity.application.service;

import com.vetcare.identity.application.dto.AuthResponse;
import com.vetcare.identity.application.dto.LoginRequest;
import com.vetcare.identity.application.dto.RegisterRequest;
import com.vetcare.identity.application.dto.UserDto;
import com.vetcare.identity.domain.model.Role;
import com.vetcare.identity.domain.model.User;
import com.vetcare.identity.domain.repository.UserRepository;
import com.vetcare.identity.domain.session.UserSessionManager;
import com.vetcare.identity.infrastructure.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(AuthenticationManager authenticationManager,
                       UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    public AuthResponse login(LoginRequest loginRequest, String clientInfo) {
        String identifier = loginRequest.getUsername();
        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier))
                .orElseThrow(() -> new BadCredentialsException("El usuario o correo no existe"));

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getUsername(), loginRequest.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        UserSessionManager.RegistrationResult registration = UserSessionManager.getInstance()
                .registerSession(user.getUsername(), jwt, user.getRole().name(), clientInfo != null ? clientInfo : "Web Client");

        return new AuthResponse(
                jwt, user.getId(), user.getUsername(), user.getEmail(), user.getFullName(),
                user.getRole(), user.getLicenseNumber(),
                registration.getSession().getSessionId(),
                registration.isPreviousSessionInvalidated()
        );
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, String clientInfo) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("El nombre de usuario ya está registrado");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("El correo electrónico ya está en uso");
        }

        User user = new User(
                request.getUsername(),
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                request.getFullName(),
                request.getRole() != null ? request.getRole() : Role.ROLE_VET,
                request.getLicenseNumber()
        );

        userRepository.save(user);
        String jwt = tokenProvider.generateTokenFromUsername(user.getUsername(), user.getRole().name());

        UserSessionManager.RegistrationResult registration = UserSessionManager.getInstance()
                .registerSession(user.getUsername(), jwt, user.getRole().name(), clientInfo != null ? clientInfo : "Web Client");

        return new AuthResponse(
                jwt, user.getId(), user.getUsername(), user.getEmail(), user.getFullName(),
                user.getRole(), user.getLicenseNumber(),
                registration.getSession().getSessionId(),
                registration.isPreviousSessionInvalidated()
        );
    }

    public void logout(String username) {
        UserSessionManager.getInstance().invalidateSession(username);
        SecurityContextHolder.clearContext();
    }

    public UserDto getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        return UserDto.fromEntity(user);
    }

    public Map<String, Object> getActiveSessionsSummary() {
        List<Map<String, Object>> sessions = UserSessionManager.getInstance().getAllActiveSessions().stream()
                .map(s -> Map.<String, Object>of(
                        "sessionId", s.getSessionId(),
                        "username", s.getUsername(),
                        "role", s.getRole(),
                        "loginAt", s.getLoginAt().toString()
                ))
                .collect(Collectors.toList());

        return Map.of(
                "singletonActiveUsers", UserSessionManager.getInstance().getActiveSessionCount(),
                "sessions", sessions
        );
    }
}
