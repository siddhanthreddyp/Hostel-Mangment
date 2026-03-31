package com.hostel.dto.response;

import com.hostel.entity.Allocation;
import com.hostel.entity.Room;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class AllocationResponse {
    private Long id;
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private Long roomId;
    private String roomNumber;
    private Room.RoomType roomType;
    private Long hostelId;
    private String hostelName;
    private Allocation.AllocationStatus status;
    private LocalDate allocationDate;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private String academicYear;
    private String adminRemarks;
    private LocalDateTime createdAt;
}
