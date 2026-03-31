package com.hostel.repository;

import com.hostel.entity.Allocation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AllocationRepository extends JpaRepository<Allocation, Long> {
    List<Allocation> findByStudentId(Long studentId);
    List<Allocation> findByStudentIdAndStatus(Long studentId, Allocation.AllocationStatus status);
    Page<Allocation> findByStatus(Allocation.AllocationStatus status, Pageable pageable);
    List<Allocation> findByHostelId(Long hostelId);
    List<Allocation> findByRoomId(Long roomId);

    Optional<Allocation> findByStudentIdAndStatusIn(Long studentId, List<Allocation.AllocationStatus> statuses);

    @Query("SELECT COUNT(a) FROM Allocation a WHERE a.status = :status")
    Long countByStatus(Allocation.AllocationStatus status);

    @Query("SELECT a FROM Allocation a WHERE a.student.id = :studentId AND a.status IN ('PENDING', 'APPROVED')")
    Optional<Allocation> findActiveAllocationByStudent(Long studentId);

    boolean existsByStudentIdAndStatusIn(Long studentId, List<Allocation.AllocationStatus> statuses);
}
