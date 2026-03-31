package com.hostel.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RatingRequest {
    @NotNull
    private Long hostelId;

    @NotNull
    @Min(1) @Max(5)
    private Integer stars;

    @Size(max = 1000)
    private String comment;

    private String category;
}
