package com.hostel.controller;

import com.hostel.dto.request.RoomRequest;
import com.hostel.dto.response.ApiResponse;
import com.hostel.dto.response.RoomResponse;
import com.hostel.service.impl.RoomService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@RequiredArgsConstructor
@Tag(name = "Rooms", description = "Room management APIs")
public class RoomController {

    private final RoomService roomService;

    @GetMapping("/hostel/{hostelId}")
    public ResponseEntity<ApiResponse<List<RoomResponse>>> getRoomsByHostel(@PathVariable Long hostelId) {
        return ResponseEntity.ok(ApiResponse.success("Rooms fetched", roomService.getRoomsByHostel(hostelId)));
    }

    @GetMapping("/hostel/{hostelId}/available")
    public ResponseEntity<ApiResponse<List<RoomResponse>>> getAvailableRooms(@PathVariable Long hostelId) {
        return ResponseEntity.ok(ApiResponse.success("Available rooms", roomService.getAvailableRoomsByHostel(hostelId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomResponse>> getRoom(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Room fetched", roomService.getRoomById(id)));
    }

    @PostMapping("/hostel/{hostelId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RoomResponse>> createRoom(
            @PathVariable Long hostelId, @Valid @RequestBody RoomRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Room created", roomService.createRoom(hostelId, request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RoomResponse>> updateRoom(
            @PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Room updated", roomService.updateRoom(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.ok(ApiResponse.success("Room removed", null));
    }
}
