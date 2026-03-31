package com.hostel.service.impl;

import com.hostel.dto.request.FoodMenuRequest;
import com.hostel.entity.FoodMenu;
import com.hostel.entity.Hostel;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.FoodMenuRepository;
import com.hostel.repository.HostelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodMenuService {

    private final FoodMenuRepository foodMenuRepository;
    private final HostelRepository hostelRepository;

    public List<FoodMenu> getMenuByHostel(Long hostelId) {
        return foodMenuRepository.findByHostelId(hostelId);
    }

    @Transactional
    public FoodMenu saveMenuEntry(Long hostelId, FoodMenuRequest request) {
        Hostel hostel = hostelRepository.findById(hostelId)
                .orElseThrow(() -> new ResourceNotFoundException("Hostel not found: " + hostelId));

        FoodMenu menu = foodMenuRepository
                .findByHostelIdAndDayOfWeek(hostelId, request.getDayOfWeek())
                .orElse(FoodMenu.builder().hostel(hostel).dayOfWeek(request.getDayOfWeek()).build());

        menu.setBreakfast(request.getBreakfast());
        menu.setLunch(request.getLunch());
        menu.setSnacks(request.getSnacks());
        menu.setDinner(request.getDinner());
        menu.setWeekNumber(request.getWeekNumber());
        menu.setMonth(request.getMonth());
        return foodMenuRepository.save(menu);
    }

    @Transactional
    public void deleteMenuEntry(Long id) {
        foodMenuRepository.deleteById(id);
    }
}
