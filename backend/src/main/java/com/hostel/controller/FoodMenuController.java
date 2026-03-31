package com.hostel.controller;

import com.hostel.dto.request.FoodMenuRequest;
import com.hostel.dto.response.ApiResponse;
import com.hostel.entity.FoodMenu;
import com.hostel.service.impl.FoodMenuService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/food-menu")
@RequiredArgsConstructor
@Tag(name = "Food Menu", description = "Hostel food menu management")
public class FoodMenuController {

    private final FoodMenuService foodMenuService;

    @GetMapping("/hostel/{hostelId}")
    public ResponseEntity<ApiResponse<List<FoodMenu>>> getMenu(@PathVariable Long hostelId) {
        return ResponseEntity.ok(ApiResponse.success("Menu fetched", foodMenuService.getMenuByHostel(hostelId)));
    }

    @PostMapping("/hostel/{hostelId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<FoodMenu>> saveMenu(
            @PathVariable Long hostelId, @RequestBody FoodMenuRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Menu saved", foodMenuService.saveMenuEntry(hostelId, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteMenu(@PathVariable Long id) {
        foodMenuService.deleteMenuEntry(id);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
