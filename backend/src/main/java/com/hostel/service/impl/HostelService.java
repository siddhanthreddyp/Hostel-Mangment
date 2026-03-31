package com.hostel.service.impl;

import com.hostel.dto.request.HostelRequest;
import com.hostel.dto.response.ApiResponse;
import com.hostel.dto.response.HostelResponse;
import com.hostel.entity.Hostel;
import com.hostel.entity.Room;
import com.hostel.exception.BadRequestException;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.HostelRepository;
import com.hostel.repository.RatingRepository;
import com.hostel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HostelService {

    private final HostelRepository hostelRepository;
    private final RoomRepository roomRepository;
    private final RatingRepository ratingRepository;

    public List<HostelResponse> getAllHostels() {
        return hostelRepository.findByActive(true).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public Page<HostelResponse> getHostelsPaged(Hostel.HostelType type, Pageable pageable) {
        Page<Hostel> page = (type != null)
                ? hostelRepository.findByHostelTypeAndActive(type, true, pageable)
                : hostelRepository.findAll(pageable);
        return page.map(this::toResponse);
    }

    public HostelResponse getHostelById(Long id) {
        Hostel hostel = hostelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hostel not found with id: " + id));
        return toResponse(hostel);
    }

    @Transactional
    public HostelResponse createHostel(HostelRequest request) {
        Hostel hostel = Hostel.builder()
                .name(request.getName())
                .address(request.getAddress())
                .description(request.getDescription())
                .hostelType(request.getHostelType())
                .totalRooms(request.getTotalRooms())
                .facilities(request.getFacilities())
                .warden(request.getWarden())
                .wardenContact(request.getWardenContact())
                .active(true)
                .build();
        return toResponse(hostelRepository.save(hostel));
    }

    @Transactional
    public HostelResponse updateHostel(Long id, HostelRequest request) {
        Hostel hostel = hostelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hostel not found with id: " + id));
        hostel.setName(request.getName());
        hostel.setAddress(request.getAddress());
        hostel.setDescription(request.getDescription());
        hostel.setHostelType(request.getHostelType());
        hostel.setTotalRooms(request.getTotalRooms());
        hostel.setFacilities(request.getFacilities());
        hostel.setWarden(request.getWarden());
        hostel.setWardenContact(request.getWardenContact());
        return toResponse(hostelRepository.save(hostel));
    }

    @Transactional
    public void deleteHostel(Long id) {
        Hostel hostel = hostelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hostel not found with id: " + id));
        hostel.setActive(false);
        hostelRepository.save(hostel);
    }

    public HostelResponse toResponse(Hostel hostel) {
        long totalRooms = roomRepository.findByHostelId(hostel.getId()).size();
        long availableRooms = roomRepository.findAvailableRoomsByHostel(hostel.getId()).size();
        Double avgRating = ratingRepository.findAverageRatingByHostel(hostel.getId());
        Long ratingCount = ratingRepository.countByHostelId(hostel.getId());

        return HostelResponse.builder()
                .id(hostel.getId())
                .name(hostel.getName())
                .address(hostel.getAddress())
                .description(hostel.getDescription())
                .hostelType(hostel.getHostelType())
                .totalRooms((int) totalRooms)
                .availableRooms((int) availableRooms)
                .facilities(hostel.getFacilities())
                .warden(hostel.getWarden())
                .wardenContact(hostel.getWardenContact())
                .averageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0)
                .ratingCount(ratingCount)
                .active(hostel.getActive())
                .build();
    }
}
