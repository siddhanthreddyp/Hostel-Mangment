package com.hostel.controller;

import com.hostel.dto.request.RatingRequest;
import com.hostel.dto.response.ApiResponse;
import com.hostel.entity.*;
import com.hostel.repository.UserRepository;
import com.hostel.service.impl.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ratings")
@RequiredArgsConstructor
@Tag(name = "Ratings", description = "Hostel ratings and reviews")
public class RatingController {

    private final RatingService ratingService;
    private final UserRepository userRepository;

    @PostMapping("/hostel/{hostelId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Rating>> addRating(
            @PathVariable Long hostelId,
            @RequestBody RatingRequest request,
            Authentication auth) {
        Long studentId = userRepository.findByUsername(auth.getName()).map(User::getId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(ApiResponse.success("Rating saved", ratingService.addOrUpdateRating(studentId, hostelId, request)));
    }

    @GetMapping("/hostel/{hostelId}")
    public ResponseEntity<ApiResponse<List<Rating>>> getRatings(@PathVariable Long hostelId) {
        return ResponseEntity.ok(ApiResponse.success("Ratings fetched", ratingService.getRatingsByHostel(hostelId)));
    }

    @GetMapping("/hostel/{hostelId}/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSummary(@PathVariable Long hostelId) {
        return ResponseEntity.ok(ApiResponse.success("Summary fetched", ratingService.getHostelRatingSummary(hostelId)));
    }
}
