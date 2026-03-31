package com.hostel.service.impl;

import com.hostel.dto.request.RoomRequest;
import com.hostel.dto.response.RoomResponse;
import com.hostel.entity.*;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.HostelRepository;
import com.hostel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final HostelRepository hostelRepository;

    public List<RoomResponse> getRoomsByHostel(Long hostelId) {
        return roomRepository.findByHostelId(hostelId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<RoomResponse> getAvailableRoomsByHostel(Long hostelId) {
        return roomRepository.findAvailableRoomsByHostel(hostelId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found: " + id));
        return toResponse(room);
    }

    @Transactional
    public RoomResponse createRoom(Long hostelId, RoomRequest request) {
        Hostel hostel = hostelRepository.findById(hostelId)
                .orElseThrow(() -> new ResourceNotFoundException("Hostel not found: " + hostelId));

        Room room = Room.builder()
                .roomNumber(request.getRoomNumber())
                .roomType(request.getRoomType())
                .capacity(request.getCapacity())
                .currentOccupancy(0)
                .status(Room.RoomStatus.AVAILABLE)
                .monthlyRent(request.getMonthlyRent())
                .amenities(request.getAmenities())
                .floor(request.getFloor())
                .hostel(hostel)
                .build();

        return toResponse(roomRepository.save(room));
    }

    @Transactional
    public RoomResponse updateRoom(Long id, RoomRequest request) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found: " + id));
        room.setRoomNumber(request.getRoomNumber());
        room.setRoomType(request.getRoomType());
        room.setCapacity(request.getCapacity());
        room.setMonthlyRent(request.getMonthlyRent());
        room.setAmenities(request.getAmenities());
        room.setFloor(request.getFloor());
        if (request.getStatus() != null) room.setStatus(request.getStatus());
        return toResponse(roomRepository.save(room));
    }

    @Transactional
    public void deleteRoom(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found: " + id));
        room.setStatus(Room.RoomStatus.MAINTENANCE);
        roomRepository.save(room);
    }

    public RoomResponse toResponse(Room room) {
        return RoomResponse.builder()
                .id(room.getId())
                .roomNumber(room.getRoomNumber())
                .roomType(room.getRoomType())
                .capacity(room.getCapacity())
                .currentOccupancy(room.getCurrentOccupancy())
                .availableSlots(room.getCapacity() - room.getCurrentOccupancy())
                .status(room.getStatus())
                .monthlyRent(room.getMonthlyRent())
                .amenities(room.getAmenities())
                .floor(room.getFloor())
                .hostelId(room.getHostel().getId())
                .hostelName(room.getHostel().getName())
                .build();
    }
}
