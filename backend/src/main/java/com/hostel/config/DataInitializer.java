package com.hostel.config;

import com.hostel.entity.*;
import com.hostel.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final HostelRepository hostelRepository;
    private final RoomRepository roomRepository;
    private final FoodMenuRepository foodMenuRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Data already initialized, skipping.");
            return;
        }

        log.info("Initializing sample data...");

        // Create Admin
        User admin = User.builder()
                .username("admin")
                .email("admin@hostel.com")
                .password(passwordEncoder.encode("admin123"))
                .fullName("System Administrator")
                .role(User.Role.ADMIN)
                .gender(User.Gender.MALE)
                .phone("9999999999")
                .active(true)
                .build();
        userRepository.save(admin);

        // Create Students
        User student1 = User.builder()
                .username("john_doe")
                .email("john@student.com")
                .password(passwordEncoder.encode("student123"))
                .fullName("John Doe")
                .role(User.Role.STUDENT)
                .gender(User.Gender.MALE)
                .phone("8888888881")
                .department("Computer Science")
                .yearOfStudy(2)
                .cgpa(8.5)
                .active(true)
                .build();

        User student2 = User.builder()
                .username("jane_doe")
                .email("jane@student.com")
                .password(passwordEncoder.encode("student123"))
                .fullName("Jane Doe")
                .role(User.Role.STUDENT)
                .gender(User.Gender.FEMALE)
                .phone("8888888882")
                .department("Electronics")
                .yearOfStudy(3)
                .cgpa(9.1)
                .active(true)
                .build();

        userRepository.saveAll(List.of(student1, student2));

        // Create Hostels
        Hostel boysHostel = Hostel.builder()
                .name("Sunrise Boys Hostel")
                .address("North Campus, University Road")
                .description("Modern boys hostel with all facilities including WiFi, laundry, and gym.")
                .hostelType(Hostel.HostelType.BOYS)
                .totalRooms(50)
                .facilities("WiFi, Gym, Laundry, 24/7 Security, Hot Water, Canteen")
                .warden("Mr. Sharma")
                .wardenContact("9111111111")
                .active(true)
                .build();

        Hostel girlsHostel = Hostel.builder()
                .name("Moonlight Girls Hostel")
                .address("South Campus, University Road")
                .description("Safe and comfortable girls hostel with round-the-clock security and modern amenities.")
                .hostelType(Hostel.HostelType.GIRLS)
                .totalRooms(40)
                .facilities("WiFi, Common Room, Laundry, 24/7 Security, Hot Water, Indoor Games")
                .warden("Mrs. Patel")
                .wardenContact("9222222222")
                .active(true)
                .build();

        hostelRepository.saveAll(List.of(boysHostel, girlsHostel));

        // Create Rooms for Boys Hostel
        for (int i = 1; i <= 10; i++) {
            Room room = Room.builder()
                    .roomNumber("B-" + String.format("%03d", i))
                    .roomType(i <= 4 ? Room.RoomType.SINGLE : i <= 7 ? Room.RoomType.DOUBLE : Room.RoomType.TRIPLE)
                    .capacity(i <= 4 ? 1 : i <= 7 ? 2 : 3)
                    .currentOccupancy(0)
                    .status(Room.RoomStatus.AVAILABLE)
                    .monthlyRent(i <= 4 ? 8000.0 : i <= 7 ? 5500.0 : 4000.0)
                    .amenities("AC, Attached Bathroom, Study Table, Wardrobe")
                    .floor("Floor " + ((i - 1) / 4 + 1))
                    .hostel(boysHostel)
                    .build();
            roomRepository.save(room);
        }

        // Create Rooms for Girls Hostel
        for (int i = 1; i <= 8; i++) {
            Room room = Room.builder()
                    .roomNumber("G-" + String.format("%03d", i))
                    .roomType(i <= 3 ? Room.RoomType.SINGLE : i <= 6 ? Room.RoomType.DOUBLE : Room.RoomType.TRIPLE)
                    .capacity(i <= 3 ? 1 : i <= 6 ? 2 : 3)
                    .currentOccupancy(0)
                    .status(Room.RoomStatus.AVAILABLE)
                    .monthlyRent(i <= 3 ? 8000.0 : i <= 6 ? 5500.0 : 4000.0)
                    .amenities("AC, Attached Bathroom, Study Table, Wardrobe, Mirror")
                    .floor("Floor " + ((i - 1) / 3 + 1))
                    .hostel(girlsHostel)
                    .build();
            roomRepository.save(room);
        }

        // Create Food Menu for Boys Hostel
        String[][] boysMenu = {
            {"Poha + Tea", "Dal Rice + Sabzi", "Samosa + Tea", "Roti + Paneer + Dal"},
            {"Idli + Sambar", "Rajma Chawal", "Biscuits + Tea", "Roti + Mix Veg + Curd"},
            {"Paratha + Curd", "Chole Bhature", "Pakoda + Tea", "Roti + Dal Makhani + Rice"},
            {"Upma + Tea", "Fried Rice + Manchurian", "Bread Pakoda", "Roti + Aloo Matar + Dal"},
            {"Puri Bhaji", "Pulao + Raita", "Maggi + Tea", "Roti + Kadhi + Rice"},
            {"Dosa + Chutney", "Veg Biryani", "Vada Pav + Tea", "Roti + Dal Fry + Papad"},
            {"Chole + Bhature", "Special Rice + Sweet", "Fruit Bowl", "Special Dinner + Ice Cream"}
        };
        FoodMenu.DayOfWeek[] days = FoodMenu.DayOfWeek.values();
        for (int i = 0; i < 7; i++) {
            FoodMenu menu = FoodMenu.builder()
                    .hostel(boysHostel)
                    .dayOfWeek(days[i])
                    .breakfast(boysMenu[i][0])
                    .lunch(boysMenu[i][1])
                    .snacks(boysMenu[i][2])
                    .dinner(boysMenu[i][3])
                    .weekNumber("W1")
                    .month("Current")
                    .build();
            foodMenuRepository.save(menu);
        }

        log.info("✅ Sample data initialized successfully!");
        log.info("Admin login: admin / admin123");
        log.info("Student login: john_doe / student123 (Male)");
        log.info("Student login: jane_doe / student123 (Female)");
    }
}
