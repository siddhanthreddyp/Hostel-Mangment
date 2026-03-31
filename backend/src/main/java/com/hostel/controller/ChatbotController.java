package com.hostel.controller;

import com.hostel.dto.response.ApiResponse;
import com.hostel.entity.User;
import com.hostel.repository.UserRepository;
import com.hostel.service.impl.ChatbotService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/chatbot")
@RequiredArgsConstructor
@Tag(name = "Chatbot", description = "AI Chatbot assistant")
public class ChatbotController {

    private final ChatbotService chatbotService;
    private final UserRepository userRepository;

    @PostMapping("/message")
    public ResponseEntity<ApiResponse<Map<String, String>>> sendMessage(
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String message = body.get("message");
        Long userId = null;
        if (auth != null) {
            userId = userRepository.findByUsername(auth.getName()).map(User::getId).orElse(null);
        }
        String reply = chatbotService.processMessage(message, userId);
        return ResponseEntity.ok(ApiResponse.success("Reply", Map.of("reply", reply)));
    }
}
