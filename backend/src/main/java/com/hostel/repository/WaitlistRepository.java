package com.hostel.repository;

import com.hostel.entity.Waitlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WaitlistRepository extends JpaRepository<Waitlist, Long> {
    List<Waitlist> findByStatusOrderByCreatedAtAsc(Waitlist.WaitlistStatus status);
    Optional<Waitlist> findByStudentIdAndStatus(Long studentId, Waitlist.WaitlistStatus status);
    boolean existsByStudentIdAndStatus(Long studentId, Waitlist.WaitlistStatus status);

    @Query("SELECT COUNT(w) FROM Waitlist w WHERE w.status = 'WAITING' AND w.createdAt < " +
           "(SELECT w2.createdAt FROM Waitlist w2 WHERE w2.student.id = :studentId AND w2.status = 'WAITING')")
    Long findPositionInWaitlist(Long studentId);
}
