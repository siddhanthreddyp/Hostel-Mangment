package com.hostel.controller;

import com.hostel.dto.response.ApiResponse;
import com.hostel.dto.response.DashboardStats;
import com.hostel.service.impl.DashboardService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Dashboard statistics")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DashboardStats>> getAdminStats() {
        return ResponseEntity.ok(ApiResponse.success("Stats fetched", dashboardService.getAdminStats()));
    }
}
