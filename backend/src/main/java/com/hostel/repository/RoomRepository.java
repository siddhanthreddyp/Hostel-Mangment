package com.hostel.repository;

import com.hostel.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByHostelId(Long hostelId);
    List<Room> findByHostelIdAndStatus(Long hostelId, Room.RoomStatus status);
    List<Room> findByHostelIdAndRoomType(Long hostelId, Room.RoomType roomType);

    @Query("SELECT r FROM Room r WHERE r.hostel.id = :hostelId AND r.currentOccupancy < r.capacity AND r.status = 'AVAILABLE'")
    List<Room> findAvailableRoomsByHostel(Long hostelId);

    @Query("SELECT r FROM Room r WHERE r.hostel.hostelType = :hostelType AND r.currentOccupancy < r.capacity AND r.status = 'AVAILABLE'")
    List<Room> findAvailableRoomsByHostelType(com.hostel.entity.Hostel.HostelType hostelType);

    Optional<Room> findByRoomNumberAndHostelId(String roomNumber, Long hostelId);

    @Query("SELECT COUNT(r) FROM Room r WHERE r.hostel.id = :hostelId AND r.status = 'AVAILABLE'")
    Long countAvailableRooms(Long hostelId);

    @Query("SELECT SUM(r.capacity - r.currentOccupancy) FROM Room r WHERE r.hostel.id = :hostelId AND r.status = 'AVAILABLE'")
    Long countAvailableCapacity(Long hostelId);
}
