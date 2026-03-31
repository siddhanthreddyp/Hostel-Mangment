package com.hostel.dto.request;

import com.hostel.entity.Room;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AllocationRequest {
    private Long preferredHostelId;
    private Room.RoomType preferredRoomType;

    @NotBlank(message = "Academic year is required")
    private String academicYear;
}
