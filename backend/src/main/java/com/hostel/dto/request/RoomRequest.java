package com.hostel.dto.request;

import com.hostel.entity.Room;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RoomRequest {
    @NotBlank(message = "Room number is required")
    private String roomNumber;

    @NotNull(message = "Room type is required")
    private Room.RoomType roomType;

    @NotNull(message = "Capacity is required")
    @Min(value = 1, message = "Capacity must be at least 1")
    private Integer capacity;

    private Double monthlyRent;
    private String amenities;
    private String floor;
    private Room.RoomStatus status;
}
