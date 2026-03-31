package com.hostel.service.impl;

import com.hostel.dto.response.DashboardStats;
import com.hostel.entity.Allocation;
import com.hostel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final HostelRepository hostelRepository;
    private final RoomRepository roomRepository;
    private final AllocationRepository allocationRepository;
    private final UserRepository userRepository;
    private final WaitlistRepository waitlistRepository;

    public DashboardStats getAdminStats() {
        long totalHostels = hostelRepository.count();
        long totalRooms = roomRepository.count();
        long pendingApplications = allocationRepository.countByStatus(Allocation.AllocationStatus.PENDING);
        long approvedAllocations = allocationRepository.countByStatus(Allocation.AllocationStatus.APPROVED);
        long totalStudents = userRepository.findAll().stream()
                .filter(u -> u.getRole() == com.hostel.entity.User.Role.STUDENT).count();
        long waitlistCount = waitlistRepository.findByStatusOrderByCreatedAtAsc(
                com.hostel.entity.Waitlist.WaitlistStatus.WAITING).size();

        // Calculate occupancy rate
        long totalCapacity = roomRepository.findAll().stream()
                .mapToLong(r -> r.getCapacity()).sum();
        long totalOccupied = roomRepository.findAll().stream()
                .mapToLong(r -> r.getCurrentOccupancy()).sum();
        double occupancyRate = totalCapacity > 0 ? (double) totalOccupied / totalCapacity * 100 : 0;

        return DashboardStats.builder()
                .totalHostels(totalHostels)
                .totalRooms(totalRooms)
                .pendingApplications(pendingApplications)
                .approvedAllocations(approvedAllocations)
                .totalStudents(totalStudents)
                .waitlistCount(waitlistCount)
                .totalCapacity(totalCapacity)
                .totalOccupied(totalOccupied)
                .occupancyRate(Math.round(occupancyRate * 10.0) / 10.0)
                .build();
    }
}
