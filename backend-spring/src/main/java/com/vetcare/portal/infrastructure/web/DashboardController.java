package com.vetcare.portal.infrastructure.web;

import com.vetcare.portal.application.dto.DashboardStatsDto;
import com.vetcare.portal.application.service.PortalQueryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class DashboardController {

    private final PortalQueryService portalQueryService;

    public DashboardController(PortalQueryService portalQueryService) {
        this.portalQueryService = portalQueryService;
    }

    @GetMapping("/health")
    public ResponseEntity<?> healthCheck() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "VetCare Pro Spring Boot API (DDD)",
                "architecture", "Domain-Driven Design (Bounded Contexts)",
                "auth", "JWT Bearer Token + Singleton Session"
        ));
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsDto> getStats() {
        return ResponseEntity.ok(portalQueryService.getDashboardStats());
    }
}
