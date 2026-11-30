package com.vetcare.identity.domain.session;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Collections;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Servicio de Dominio (Patrón Singleton thread-safe) que garantiza una única instancia
 * de sesión activa por usuario dentro del Bounded Context Identity.
 */
public final class UserSessionManager {

    private static volatile UserSessionManager instance;
    private final Map<String, ActiveSession> activeSessions = new ConcurrentHashMap<>();

    private UserSessionManager() {}

    public static UserSessionManager getInstance() {
        if (instance == null) {
            synchronized (UserSessionManager.class) {
                if (instance == null) {
                    instance = new UserSessionManager();
                }
            }
        }
        return instance;
    }

    public RegistrationResult registerSession(String username, String jwtToken, String role, String clientInfo) {
        String key = username.toLowerCase();
        String sessionId = "SES-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        ActiveSession newSession = new ActiveSession(sessionId, username, jwtToken, role, clientInfo, LocalDateTime.now());

        ActiveSession previous = activeSessions.put(key, newSession);
        return new RegistrationResult(newSession, previous != null);
    }

    public boolean isTokenActive(String username, String jwtToken) {
        if (username == null || jwtToken == null) return false;
        ActiveSession current = activeSessions.get(username.toLowerCase());
        return current != null && jwtToken.equals(current.getJwtToken());
    }

    public boolean invalidateSession(String username) {
        if (username == null) return false;
        return activeSessions.remove(username.toLowerCase()) != null;
    }

    public Collection<ActiveSession> getAllActiveSessions() {
        return Collections.unmodifiableCollection(activeSessions.values());
    }

    public int getActiveSessionCount() {
        return activeSessions.size();
    }

    public static class ActiveSession {
        private final String sessionId;
        private final String username;
        private final String jwtToken;
        private final String role;
        private final String clientInfo;
        private final LocalDateTime loginAt;

        public ActiveSession(String sessionId, String username, String jwtToken, String role, String clientInfo, LocalDateTime loginAt) {
            this.sessionId = sessionId;
            this.username = username;
            this.jwtToken = jwtToken;
            this.role = role;
            this.clientInfo = clientInfo;
            this.loginAt = loginAt;
        }

        public String getSessionId() { return sessionId; }
        public String getUsername() { return username; }
        public String getJwtToken() { return jwtToken; }
        public String getRole() { return role; }
        public String getClientInfo() { return clientInfo; }
        public LocalDateTime getLoginAt() { return loginAt; }
    }

    public static class RegistrationResult {
        private final ActiveSession session;
        private final boolean previousSessionInvalidated;

        public RegistrationResult(ActiveSession session, boolean previousSessionInvalidated) {
            this.session = session;
            this.previousSessionInvalidated = previousSessionInvalidated;
        }

        public ActiveSession getSession() { return session; }
        public boolean isPreviousSessionInvalidated() { return previousSessionInvalidated; }
    }
}
