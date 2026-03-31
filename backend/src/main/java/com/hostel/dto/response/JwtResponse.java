package com.hostel.dto.response;

import com.hostel.entity.User;
import lombok.*;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private User.Role role;
    private User.Gender gender;
}
