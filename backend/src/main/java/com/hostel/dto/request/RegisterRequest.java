package com.hostel.dto.request;

import com.hostel.entity.User;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 50)
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 100, message = "Password must be 6-100 characters")
    private String password;

    @NotBlank(message = "Full name is required")
    private String fullName;

    private User.Role role = User.Role.STUDENT;

    private User.Gender gender;
    private String phone;
    private String department;
    private Integer yearOfStudy;
    private Double cgpa;
}
