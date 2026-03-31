package com.hostel.controller;

import com.hostel.dto.request.AllocationRequest;
import com.hostel.dto.response.AllocationResponse;
import com.hostel.dto.response.ApiResponse;
import com.hostel.entity.Allocation;
import com.hostel.entity.User;
import com.hostel.repository.UserRepository;
import com.hostel.service.impl.AllocationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/allocations")
@RequiredArgsConstructor
@Tag(name = "Allocations", description = "Room allocation management")
public class AllocationController {

    private final AllocationService allocationService;
    private final UserRepository userRepository;

    @PostMapping("/apply")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AllocationResponse>> apply(
            Authentication auth, @Valid @RequestBody AllocationRequest request) {
        Long studentId = getUserId(auth);
        return ResponseEntity.ok(ApiResponse.success("Application submitted", allocationService.applyForAllocation(studentId, request)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AllocationResponse>> getMyAllocation(Authentication auth) {
        Long studentId = getUserId(auth);
        return ResponseEntity.ok(ApiResponse.success("Allocation fetched", allocationService.getMyAllocation(studentId)));
    }

    @GetMapping("/my/history")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<AllocationResponse>>> getMyHistory(Authentication auth) {
        Long studentId = getUserId(auth);
        return ResponseEntity.ok(ApiResponse.success("History fetched", allocationService.getStudentHistory(studentId)));
    }

    @DeleteMapping("/{id}/cancel")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AllocationResponse>> cancelAllocation(
            @PathVariable Long id, Authentication auth) {
        Long studentId = getUserId(auth);
        return ResponseEntity.ok(ApiResponse.success("Cancelled", allocationService.cancelAllocation(id, studentId)));
    }

    // Admin endpoints
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<AllocationResponse>>> getAllAllocations(
            @RequestParam(required = false) Allocation.AllocationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success("Allocations fetched", allocationService.getAllAllocations(status, pageable)));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AllocationResponse>> approve(
            @PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String remarks = body != null ? body.get("remarks") : null;
        return ResponseEntity.ok(ApiResponse.success("Approved", allocationService.approveAllocation(id, remarks)));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AllocationResponse>> reject(
            @PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String remarks = body != null ? body.get("remarks") : null;
        return ResponseEntity.ok(ApiResponse.success("Rejected", allocationService.rejectAllocation(id, remarks)));
    }

    private Long getUserId(Authentication auth) {
        return userRepository.findByUsername(auth.getName())
                .map(User::getId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
