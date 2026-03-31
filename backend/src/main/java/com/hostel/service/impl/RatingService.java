package com.hostel.service.impl;

import com.hostel.dto.request.RatingRequest;
import com.hostel.entity.*;
import com.hostel.exception.BadRequestException;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.*;
import lombok.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RatingService {

    private final RatingRepository ratingRepository;
    private final UserRepository userRepository;
    private final HostelRepository hostelRepository;

    @Transactional
    public Rating addOrUpdateRating(Long studentId, Long hostelId, RatingRequest req) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        Hostel hostel = hostelRepository.findById(hostelId)
                .orElseThrow(() -> new ResourceNotFoundException("Hostel not found"));

        Rating rating = ratingRepository.findByStudentIdAndHostelId(studentId, hostelId)
                .orElse(Rating.builder().student(student).hostel(hostel).build());

        rating.setStars(req.getStars());
        rating.setComment(req.getComment());
        rating.setCategory(req.getCategory());
        return ratingRepository.save(rating);
    }

    public List<Rating> getRatingsByHostel(Long hostelId) {
        return ratingRepository.findByHostelId(hostelId);
    }

    public Map<String, Object> getHostelRatingSummary(Long hostelId) {
        Double avg = ratingRepository.findAverageRatingByHostel(hostelId);
        Long count = ratingRepository.countByHostelId(hostelId);
        Map<String, Object> summary = new HashMap<>();
        summary.put("averageRating", avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        summary.put("totalRatings", count);
        return summary;
    }
}
