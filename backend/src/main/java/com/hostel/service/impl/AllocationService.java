package com.hostel.service.impl;

import com.hostel.dto.request.AllocationRequest;
import com.hostel.dto.response.AllocationResponse;
import com.hostel.entity.*;
import com.hostel.exception.BadRequestException;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AllocationService {

    private final AllocationRepository allocationRepository;
    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final HostelRepository hostelRepository;
    private final WaitlistRepository waitlistRepository;

    @Transactional
    public AllocationResponse applyForAllocation(Long studentId, AllocationRequest request) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        // Check if already has active allocation
        boolean hasActive = allocationRepository.existsByStudentIdAndStatusIn(
                studentId, List.of(Allocation.AllocationStatus.PENDING, Allocation.AllocationStatus.APPROVED));
        if (hasActive) {
            throw new BadRequestException("You already have an active allocation application");
        }

        // Check if already on waitlist
        if (waitlistRepository.existsByStudentIdAndStatus(studentId, Waitlist.WaitlistStatus.WAITING)) {
            throw new BadRequestException("You are already on the waitlist");
        }

        // Determine correct hostel type based on gender
        Hostel.HostelType requiredType = (student.getGender() == User.Gender.FEMALE)
                ? Hostel.HostelType.GIRLS : Hostel.HostelType.BOYS;

        // Try smart auto-allocation
        List<Room> availableRooms = roomRepository.findAvailableRoomsByHostelType(requiredType);

        // Filter by preferred room type if specified
        if (request.getPreferredRoomType() != null) {
            List<Room> filtered = availableRooms.stream()
                    .filter(r -> r.getRoomType() == request.getPreferredRoomType())
                    .collect(Collectors.toList());
            if (!filtered.isEmpty()) availableRooms = filtered;
        }

        // Filter by preferred hostel if specified
        if (request.getPreferredHostelId() != null) {
            List<Room> filtered = availableRooms.stream()
                    .filter(r -> r.getHostel().getId().equals(request.getPreferredHostelId()))
                    .collect(Collectors.toList());
            if (!filtered.isEmpty()) availableRooms = filtered;
        }

        if (!availableRooms.isEmpty()) {
            // Sort by priority: prefer rooms with more occupancy (fill rooms before opening new ones)
            availableRooms.sort(Comparator.comparingInt(Room::getCurrentOccupancy).reversed());
            Room assignedRoom = availableRooms.get(0);

            Allocation allocation = Allocation.builder()
                    .student(student)
                    .room(assignedRoom)
                    .hostel(assignedRoom.getHostel())
                    .status(Allocation.AllocationStatus.PENDING)
                    .academicYear(request.getAcademicYear())
                    .allocationDate(LocalDate.now())
                    .build();

            allocationRepository.save(allocation);
            return toResponse(allocation);
        } else {
            // Add to waitlist
            int priority = calculatePriority(student);
            Waitlist waitlist = Waitlist.builder()
                    .student(student)
                    .preferredRoomType(request.getPreferredRoomType())
                    .priorityScore(priority)
                    .academicYear(request.getAcademicYear())
                    .status(Waitlist.WaitlistStatus.WAITING)
                    .build();

            if (request.getPreferredHostelId() != null) {
                hostelRepository.findById(request.getPreferredHostelId())
                        .ifPresent(waitlist::setHostel);
            }

            waitlistRepository.save(waitlist);
            throw new BadRequestException("No rooms available. You have been added to the waitlist.");
        }
    }

    private int calculatePriority(User student) {
        int score = 0;
        if (student.getYearOfStudy() != null) score += student.getYearOfStudy() * 10;
        if (student.getCgpa() != null) score += (int)(student.getCgpa() * 5);
        return score;
    }

    public AllocationResponse getMyAllocation(Long studentId) {
        Allocation allocation = allocationRepository.findActiveAllocationByStudent(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("No active allocation found"));
        return toResponse(allocation);
    }

    public List<AllocationResponse> getStudentHistory(Long studentId) {
        return allocationRepository.findByStudentId(studentId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public Page<AllocationResponse> getAllAllocations(Allocation.AllocationStatus status, Pageable pageable) {
        Page<Allocation> page = (status != null)
                ? allocationRepository.findByStatus(status, pageable)
                : allocationRepository.findAll(pageable);
        return page.map(this::toResponse);
    }

    @Transactional
    public AllocationResponse approveAllocation(Long id, String remarks) {
        Allocation allocation = allocationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found: " + id));

        if (allocation.getStatus() != Allocation.AllocationStatus.PENDING) {
            throw new BadRequestException("Allocation is not in PENDING state");
        }

        Room room = allocation.getRoom();
        if (!room.isAvailable()) {
            throw new BadRequestException("Room is no longer available");
        }

        allocation.setStatus(Allocation.AllocationStatus.APPROVED);
        allocation.setAdminRemarks(remarks);
        allocation.setCheckInDate(LocalDate.now());

        room.setCurrentOccupancy(room.getCurrentOccupancy() + 1);
        if (room.getCurrentOccupancy() >= room.getCapacity()) {
            room.setStatus(Room.RoomStatus.FULL);
        }
        roomRepository.save(room);

        return toResponse(allocationRepository.save(allocation));
    }

    @Transactional
    public AllocationResponse rejectAllocation(Long id, String remarks) {
        Allocation allocation = allocationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found: " + id));

        allocation.setStatus(Allocation.AllocationStatus.REJECTED);
        allocation.setAdminRemarks(remarks);
        allocationRepository.save(allocation);

        // Process waitlist
        processWaitlist(allocation.getHostel().getHostelType());

        return toResponse(allocation);
    }

    @Transactional
    public AllocationResponse cancelAllocation(Long id, Long studentId) {
        Allocation allocation = allocationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found: " + id));

        if (!allocation.getStudent().getId().equals(studentId)) {
            throw new BadRequestException("Unauthorized");
        }

        if (allocation.getStatus() == Allocation.AllocationStatus.APPROVED) {
            Room room = allocation.getRoom();
            room.setCurrentOccupancy(Math.max(0, room.getCurrentOccupancy() - 1));
            if (room.getStatus() == Room.RoomStatus.FULL) {
                room.setStatus(Room.RoomStatus.AVAILABLE);
            }
            roomRepository.save(room);
            processWaitlist(allocation.getHostel().getHostelType());
        }

        allocation.setStatus(Allocation.AllocationStatus.CANCELLED);
        return toResponse(allocationRepository.save(allocation));
    }

    @Scheduled(fixedRate = 3600000) // Run every hour
    @Transactional
    public void processWaitlistScheduled() {
        for (Hostel.HostelType type : Hostel.HostelType.values()) {
            processWaitlist(type);
        }
    }

    private void processWaitlist(Hostel.HostelType hostelType) {
        List<Room> available = roomRepository.findAvailableRoomsByHostelType(hostelType);
        if (available.isEmpty()) return;

        List<Waitlist> waiting = waitlistRepository.findByStatusOrderByCreatedAtAsc(Waitlist.WaitlistStatus.WAITING);
        // Filter by gender-compatible hostel type
        waiting = waiting.stream()
                .filter(w -> {
                    User.Gender gender = w.getStudent().getGender();
                    if (hostelType == Hostel.HostelType.GIRLS) return gender == User.Gender.FEMALE;
                    return gender != User.Gender.FEMALE;
                })
                .sorted(Comparator.comparingInt(Waitlist::getPriorityScore).reversed()
                        .thenComparing(Waitlist::getCreatedAt))
                .collect(Collectors.toList());

        for (Waitlist entry : waiting) {
            if (available.isEmpty()) break;
            Room room = available.remove(0);

            Allocation allocation = Allocation.builder()
                    .student(entry.getStudent())
                    .room(room)
                    .hostel(room.getHostel())
                    .status(Allocation.AllocationStatus.PENDING)
                    .allocationDate(LocalDate.now())
                    .build();

            allocationRepository.save(allocation);
            entry.setStatus(Waitlist.WaitlistStatus.ALLOCATED);
            waitlistRepository.save(entry);
        }
    }

    public AllocationResponse toResponse(Allocation a) {
        return AllocationResponse.builder()
                .id(a.getId())
                .studentId(a.getStudent().getId())
                .studentName(a.getStudent().getFullName())
                .studentEmail(a.getStudent().getEmail())
                .roomId(a.getRoom().getId())
                .roomNumber(a.getRoom().getRoomNumber())
                .roomType(a.getRoom().getRoomType())
                .hostelId(a.getHostel().getId())
                .hostelName(a.getHostel().getName())
                .status(a.getStatus())
                .allocationDate(a.getAllocationDate())
                .checkInDate(a.getCheckInDate())
                .checkOutDate(a.getCheckOutDate())
                .academicYear(a.getAcademicYear())
                .adminRemarks(a.getAdminRemarks())
                .createdAt(a.getCreatedAt())
                .build();
    }
}
