package com.hostel.controller;

import com.hostel.dto.request.HostelRequest;
import com.hostel.dto.response.ApiResponse;
import com.hostel.dto.response.HostelResponse;
import com.hostel.entity.Hostel;
import com.hostel.service.impl.HostelService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/hostels")
@RequiredArgsConstructor
@Tag(name = "Hostels", description = "Hostel management APIs")
@SecurityRequirement(name = "bearerAuth")
public class HostelController {

    private final HostelService hostelService;

    @GetMapping
    @Operation(summary = "Get all hostels")
    public ResponseEntity<ApiResponse<List<HostelResponse>>> getAllHostels() {
        return ResponseEntity.ok(ApiResponse.success("Hostels fetched", hostelService.getAllHostels()));
    }

    @GetMapping("/paged")
    public ResponseEntity<ApiResponse<Page<HostelResponse>>> getHostelsPaged(
            @RequestParam(required = false) Hostel.HostelType type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name"));
        return ResponseEntity.ok(ApiResponse.success("Hostels fetched", hostelService.getHostelsPaged(type, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get hostel by ID")
    public ResponseEntity<ApiResponse<HostelResponse>> getHostelById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Hostel fetched", hostelService.getHostelById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new hostel (Admin only)")
    public ResponseEntity<ApiResponse<HostelResponse>> createHostel(@Valid @RequestBody HostelRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Hostel created", hostelService.createHostel(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update hostel (Admin only)")
    public ResponseEntity<ApiResponse<HostelResponse>> updateHostel(
            @PathVariable Long id, @Valid @RequestBody HostelRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Hostel updated", hostelService.updateHostel(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete hostel (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteHostel(@PathVariable Long id) {
        hostelService.deleteHostel(id);
        return ResponseEntity.ok(ApiResponse.success("Hostel deleted", null));
    }
}
