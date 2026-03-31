package com.hostel.dto.response;

import com.hostel.entity.Room;
import lombok.*;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class RoomResponse {
    private Long id;
    private String roomNumber;
    private Room.RoomType roomType;
    private Integer capacity;
    private Integer currentOccupancy;
    private Integer availableSlots;
    private Room.RoomStatus status;
    private Double monthlyRent;
    private String amenities;
    private String floor;
    private Long hostelId;
    private String hostelName;
}
