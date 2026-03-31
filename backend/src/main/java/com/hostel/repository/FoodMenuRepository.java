package com.hostel.repository;

import com.hostel.entity.FoodMenu;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FoodMenuRepository extends JpaRepository<FoodMenu, Long> {
    List<FoodMenu> findByHostelId(Long hostelId);
    List<FoodMenu> findByHostelIdAndWeekNumber(Long hostelId, String weekNumber);
    Optional<FoodMenu> findByHostelIdAndDayOfWeek(Long hostelId, FoodMenu.DayOfWeek dayOfWeek);
    void deleteByHostelId(Long hostelId);
}
