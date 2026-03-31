package com.hostel.dto.request;

import com.hostel.entity.Hostel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class HostelRequest {
    @NotBlank(message = "Hostel name is required")
    private String name;

    @NotBlank(message = "Address is required")
    private String address;

    private String description;

    @NotNull(message = "Hostel type is required")
    private Hostel.HostelType hostelType;

    private Integer totalRooms;
    private String facilities;
    private String warden;
    private String wardenContact;
}
