package com.hostel.dto.request;

import com.hostel.entity.FoodMenu;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FoodMenuRequest {
    @NotNull
    private FoodMenu.DayOfWeek dayOfWeek;
    private String breakfast;
    private String lunch;
    private String snacks;
    private String dinner;
    private String weekNumber;
    private String month;
}
