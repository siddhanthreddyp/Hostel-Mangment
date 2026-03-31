package com.hostel.dto.response;

import lombok.*;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class DashboardStats {
    private Long totalHostels;
    private Long totalRooms;
    private Long totalStudents;
    private Long pendingApplications;
    private Long approvedAllocations;
    private Long waitlistCount;
    private Long totalCapacity;
    private Long totalOccupied;
    private Double occupancyRate;
}
