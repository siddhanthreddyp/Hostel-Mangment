package com.hostel.repository;

import com.hostel.entity.Hostel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HostelRepository extends JpaRepository<Hostel, Long> {
    List<Hostel> findByHostelType(Hostel.HostelType hostelType);
    List<Hostel> findByActive(Boolean active);
    Page<Hostel> findByHostelTypeAndActive(Hostel.HostelType hostelType, Boolean active, Pageable pageable);

    @Query("SELECT h FROM Hostel h WHERE h.active = true ORDER BY " +
           "(SELECT COALESCE(AVG(r.stars), 0) FROM Rating r WHERE r.hostel = h) DESC")
    List<Hostel> findAllOrderByRating();

    @Query("SELECT h FROM Hostel h JOIN h.rooms r WHERE r.status = 'AVAILABLE' AND r.currentOccupancy < r.capacity AND h.active = true")
    List<Hostel> findHostelsWithAvailableRooms();
}
