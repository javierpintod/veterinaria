package com.vetcare.portal.infrastructure.web;

import com.vetcare.portal.application.service.PortalQueryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
public class PublicLookupController {

    private final PortalQueryService portalQueryService;

    public PublicLookupController(PortalQueryService portalQueryService) {
        this.portalQueryService = portalQueryService;
    }

    @GetMapping("/lookup")
    public ResponseEntity<?> lookupPatients(@RequestParam(required = false) String query) {
        return ResponseEntity.ok(portalQueryService.lookupPublicPatients(query));
    }
}
