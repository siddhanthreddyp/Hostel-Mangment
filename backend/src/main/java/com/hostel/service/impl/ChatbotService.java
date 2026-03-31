package com.hostel.service.impl;

import com.hostel.entity.FoodMenu;
import com.hostel.entity.Hostel;
import com.hostel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final HostelRepository hostelRepository;
    private final RoomRepository roomRepository;
    private final FoodMenuRepository foodMenuRepository;
    private final AllocationRepository allocationRepository;
    private final WaitlistRepository waitlistRepository;

    @Value("${app.openai.enabled:false}")
    private boolean openAiEnabled;

    public String processMessage(String message, Long userId) {
        String lower = message.toLowerCase().trim();

        if (lower.contains("room") && (lower.contains("available") || lower.contains("vacancy") || lower.contains("free"))) {
            return getRoomAvailabilityResponse();
        }
        if (lower.contains("food") || lower.contains("menu") || lower.contains("breakfast") || lower.contains("lunch") || lower.contains("dinner")) {
            return getFoodMenuResponse();
        }
        if (lower.contains("rule") || lower.contains("regulation") || lower.contains("policy")) {
            return getHostelRulesResponse();
        }
        if (lower.contains("hostel") && (lower.contains("list") || lower.contains("show") || lower.contains("all"))) {
            return getHostelListResponse();
        }
        if (lower.contains("apply") || lower.contains("allocation") || lower.contains("book")) {
            return getAllocationInfoResponse();
        }
        if (lower.contains("waitlist") || lower.contains("wait")) {
            return getWaitlistInfoResponse();
        }
        if (lower.contains("contact") || lower.contains("warden") || lower.contains("help")) {
            return getContactResponse();
        }
        if (lower.contains("fee") || lower.contains("rent") || lower.contains("cost") || lower.contains("price")) {
            return getFeeResponse();
        }
        if (lower.contains("hi") || lower.contains("hello") || lower.contains("hey")) {
            return "👋 Hello! I'm the Hostel Assistant. I can help you with:\n\n" +
                   "• Room availability\n• Food menu\n• Hostel rules\n• Allocation process\n• Waitlist info\n• Fees & charges\n\nWhat would you like to know?";
        }
        return "I'm not sure about that. You can ask me about:\n\n" +
               "• **Room availability** - 'Are rooms available?'\n" +
               "• **Food menu** - 'What's for lunch today?'\n" +
               "• **Hostel rules** - 'What are the hostel rules?'\n" +
               "• **Allocation** - 'How to apply for a room?'\n" +
               "• **Fees** - 'What are the hostel fees?'\n\n" +
               "Type 'help' for more options.";
    }

    private String getRoomAvailabilityResponse() {
        List<Hostel> hostelsWithRooms = hostelRepository.findHostelsWithAvailableRooms();
        if (hostelsWithRooms.isEmpty()) {
            long waitlistCount = waitlistRepository.findByStatusOrderByCreatedAtAsc(
                    com.hostel.entity.Waitlist.WaitlistStatus.WAITING).size();
            return "😔 Unfortunately, **no rooms are available** at the moment.\n\n" +
                   "Current waitlist size: **" + waitlistCount + " students**\n\n" +
                   "You can still apply and you'll be added to our priority waitlist. " +
                   "Rooms get vacated at the end of each semester. Would you like to apply?";
        }

        StringBuilder sb = new StringBuilder("✅ **Rooms are available!** Here's a summary:\n\n");
        for (Hostel h : hostelsWithRooms) {
            Long available = roomRepository.countAvailableCapacity(h.getId());
            sb.append("🏠 **").append(h.getName()).append("** (").append(h.getHostelType()).append(")\n");
            sb.append("   Available spots: ").append(available).append("\n\n");
        }
        sb.append("Go to the **Hostels** page to apply for a room!");
        return sb.toString();
    }

    private String getFoodMenuResponse() {
        String today = LocalDate.now().getDayOfWeek().name();
        FoodMenu.DayOfWeek day;
        try { day = FoodMenu.DayOfWeek.valueOf(today); }
        catch (Exception e) { day = FoodMenu.DayOfWeek.MONDAY; }

        List<Hostel> hostels = hostelRepository.findByActive(true);
        if (hostels.isEmpty()) return "No hostel information available.";

        StringBuilder sb = new StringBuilder("🍽️ **Today's Menu (" + today + "):**\n\n");
        for (Hostel h : hostels.subList(0, Math.min(2, hostels.size()))) {
            Optional<FoodMenu> menu = foodMenuRepository.findByHostelIdAndDayOfWeek(h.getId(), day);
            sb.append("**").append(h.getName()).append(":**\n");
            if (menu.isPresent()) {
                FoodMenu m = menu.get();
                sb.append("  🌅 Breakfast: ").append(m.getBreakfast() != null ? m.getBreakfast() : "N/A").append("\n");
                sb.append("  ☀️ Lunch: ").append(m.getLunch() != null ? m.getLunch() : "N/A").append("\n");
                sb.append("  🌆 Snacks: ").append(m.getSnacks() != null ? m.getSnacks() : "N/A").append("\n");
                sb.append("  🌙 Dinner: ").append(m.getDinner() != null ? m.getDinner() : "N/A").append("\n\n");
            } else {
                sb.append("  Menu not updated yet.\n\n");
            }
        }
        sb.append("Visit the **Food Menu** page for the full weekly menu.");
        return sb.toString();
    }

    private String getHostelRulesResponse() {
        return "📋 **Hostel Rules & Regulations:**\n\n" +
               "**Timings:**\n" +
               "• Entry/Exit: 6:00 AM - 10:00 PM\n" +
               "• Late night entry requires prior permission\n" +
               "• Lights out: 11:00 PM on weekdays\n\n" +
               "**General Rules:**\n" +
               "• No guests allowed in rooms\n" +
               "• Keep common areas clean\n" +
               "• No smoking/alcohol on premises\n" +
               "• No loud music after 10 PM\n" +
               "• Ragging is strictly prohibited\n\n" +
               "**Disciplinary Actions:**\n" +
               "• Violation may result in allocation cancellation\n" +
               "• Three strikes = expulsion from hostel\n\n" +
               "Contact your warden for specific queries.";
    }

    private String getHostelListResponse() {
        List<Hostel> hostels = hostelRepository.findByActive(true);
        if (hostels.isEmpty()) return "No hostels available currently.";
        StringBuilder sb = new StringBuilder("🏠 **Available Hostels:**\n\n");
        for (Hostel h : hostels) {
            sb.append("**").append(h.getName()).append("** (").append(h.getHostelType()).append(")\n");
            sb.append("📍 ").append(h.getAddress()).append("\n");
            sb.append("👤 Warden: ").append(h.getWarden() != null ? h.getWarden() : "TBA").append("\n\n");
        }
        return sb.toString();
    }

    private String getAllocationInfoResponse() {
        return "📝 **How to Apply for Room Allocation:**\n\n" +
               "1. Go to your **Student Dashboard**\n" +
               "2. Click **'Apply for Room'**\n" +
               "3. Select your preferred hostel & room type\n" +
               "4. Submit your application\n\n" +
               "**What happens next?**\n" +
               "• Application reviewed within 2-3 working days\n" +
               "• You'll receive a notification on approval\n" +
               "• If no rooms available, you're added to waitlist\n\n" +
               "**Priority factors:** Year of study, CGPA, application date";
    }

    private String getWaitlistInfoResponse() {
        long count = waitlistRepository.findByStatusOrderByCreatedAtAsc(
                com.hostel.entity.Waitlist.WaitlistStatus.WAITING).size();
        return "⏳ **Waitlist Information:**\n\n" +
               "Current students on waitlist: **" + count + "**\n\n" +
               "**How waitlist works:**\n" +
               "• Priority-based (year + CGPA + application date)\n" +
               "• Automatically allocated when rooms become available\n" +
               "• You'll be notified immediately upon allocation\n\n" +
               "Check your **Dashboard** to see your waitlist position.";
    }

    private String getContactResponse() {
        return "📞 **Contact Information:**\n\n" +
               "**Hostel Office:**\n" +
               "• Hours: Mon-Sat, 9:00 AM - 5:00 PM\n" +
               "• Email: hostel@university.edu\n" +
               "• Phone: +91-XXXX-XXXXXX\n\n" +
               "**Emergency Contact:**\n" +
               "• Security: +91-XXXX-XXXXXX (24/7)\n\n" +
               "For specific hostel wardens, check the **Hostels** page.";
    }

    private String getFeeResponse() {
        return "💰 **Hostel Fee Structure:**\n\n" +
               "| Room Type | Monthly Rent |\n" +
               "|-----------|-------------|\n" +
               "| Single    | ₹8,000      |\n" +
               "| Double    | ₹5,500      |\n" +
               "| Triple    | ₹4,000      |\n" +
               "| Dormitory | ₹2,500      |\n\n" +
               "**Includes:** Electricity, Water, WiFi, Security\n" +
               "**Excludes:** Meals (optional meal plan available)\n\n" +
               "Payment due: 1st of every month.\n" +
               "Contact the office for scholarship/concession info.";
    }
}
