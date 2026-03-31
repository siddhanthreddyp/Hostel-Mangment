package com.hostel.repository;

import com.hostel.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByHostelId(Long hostelId);
    Optional<Rating> findByStudentIdAndHostelId(Long studentId, Long hostelId);

    @Query("SELECT AVG(r.stars) FROM Rating r WHERE r.hostel.id = :hostelId")
    Double findAverageRatingByHostel(Long hostelId);

    @Query("SELECT COUNT(r) FROM Rating r WHERE r.hostel.id = :hostelId")
    Long countByHostelId(Long hostelId);
}
