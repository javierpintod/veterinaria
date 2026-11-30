package com.vetcare.dto;

import com.vetcare.model.Role;

public class AuthResponse {

    private String token;
    private String tokenType = "Bearer";
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private Role role;
    private String licenseNumber;
    private String sessionId;
    private boolean previousSessionInvalidated;

    public AuthResponse() {}

    public AuthResponse(String token, Long id, String username, String email, String fullName, Role role, String licenseNumber) {
        this(token, id, username, email, fullName, role, licenseNumber, null, false);
    }

    public AuthResponse(String token, Long id, String username, String email, String fullName, Role role, String licenseNumber, String sessionId, boolean previousSessionInvalidated) {
        this.token = token;
        this.tokenType = "Bearer";
        this.id = id;
        this.username = username;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.licenseNumber = licenseNumber;
        this.sessionId = sessionId;
        this.previousSessionInvalidated = previousSessionInvalidated;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public String getLicenseNumber() {
        return licenseNumber;
    }

    public void setLicenseNumber(String licenseNumber) {
        this.licenseNumber = licenseNumber;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public boolean isPreviousSessionInvalidated() {
        return previousSessionInvalidated;
    }

    public void setPreviousSessionInvalidated(boolean previousSessionInvalidated) {
        this.previousSessionInvalidated = previousSessionInvalidated;
    }
}
