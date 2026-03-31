package com.hostel.dto.response;

import com.hostel.entity.Hostel;
import lombok.*;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class HostelResponse {
    private Long id;
    private String name;
    private String address;
    private String description;
    private Hostel.HostelType hostelType;
    private Integer totalRooms;
    private Integer availableRooms;
    private String facilities;
    private String warden;
    private String wardenContact;
    private Boolean active;
    private Double averageRating;
    private Long ratingCount;
}
