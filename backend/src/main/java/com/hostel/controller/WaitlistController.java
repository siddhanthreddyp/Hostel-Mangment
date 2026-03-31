package com.hostel.controller;

import com.hostel.dto.response.ApiResponse;
import com.hostel.entity.User;
import com.hostel.entity.Waitlist;
import com.hostel.repository.UserRepository;
import com.hostel.service.impl.WaitlistService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/waitlist")
@RequiredArgsConstructor
@Tag(name = "Waitlist", description = "Waitlist management")
public class WaitlistController {

    private final WaitlistService waitlistService;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Waitlist>>> getAllWaiting() {
        return ResponseEntity.ok(ApiResponse.success("Waitlist fetched", waitlistService.getAllWaiting()));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMyStatus(Authentication auth) {
        Long studentId = userRepository.findByUsername(auth.getName()).map(User::getId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(ApiResponse.success("Status fetched", waitlistService.getMyWaitlistStatus(studentId)));
    }

    @DeleteMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Void>> removeMyself(Authentication auth) {
        Long studentId = userRepository.findByUsername(auth.getName()).map(User::getId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        waitlistService.removeFromWaitlist(studentId);
        return ResponseEntity.ok(ApiResponse.success("Removed from waitlist", null));
    }
}
