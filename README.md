# 🏠 Smart Hostel Room Allocation & Management System

A full-stack, production-ready hostel management system with smart auto-allocation, JWT authentication, role-based access control, AI chatbot assistant, real-time dashboards, food menus, and ratings.

---

## 🛠 Tech Stack

| Layer      | Technology                       |
|------------|----------------------------------|
| Frontend   | React 18, React Router 6, Axios  |
| Styling    | Custom CSS Design System         |
| Charts     | Recharts                         |
| Backend    | Spring Boot 3.2 (Java 17)        |
| Security   | Spring Security + JWT (jjwt)     |
| Database   | MySQL 8 (H2 for tests)           |
| Docs       | SpringDoc OpenAPI (Swagger UI)   |
| Build Tool | Maven                            |

---

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Node.js 18+ & npm
- MySQL 8+

---

### 1. Database Setup

```sql
CREATE DATABASE hostel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### 2. Backend Setup

```bash
cd backend

# Edit application.properties — set your MySQL credentials:
# spring.datasource.username=root
# spring.datasource.password=your_password

mvn clean install -DskipTests
mvn spring-boot:run
```

Backend starts on: **http://localhost:8080/api**
Swagger UI: **http://localhost:8080/api/swagger-ui.html**

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend starts on: **http://localhost:3000**

---

## 🔐 Demo Credentials

| Role      | Username   | Password    |
|-----------|------------|-------------|
| Admin     | admin      | admin123    |
| Student ♂ | john_doe   | student123  |
| Student ♀ | jane_doe   | student123  |

---

## 📁 Project Structure

```
hostel-system/
├── backend/
│   ├── src/main/java/com/hostel/
│   │   ├── config/          # Security, OpenAPI, DataInitializer
│   │   ├── controller/      # REST controllers (Auth, Hostel, Room, Allocation, ...)
│   │   ├── dto/
│   │   │   ├── request/     # Request DTOs
│   │   │   └── response/    # Response DTOs
│   │   ├── entity/          # JPA entities
│   │   ├── exception/       # Global exception handling
│   │   ├── repository/      # Spring Data JPA repos
│   │   ├── security/        # JWT utils, filter, UserDetailsService
│   │   └── service/impl/    # Business logic services
│   └── src/main/resources/
│       └── application.properties
│
└── frontend/
    └── src/
        ├── components/
        │   └── common/      # Sidebar, Chatbot
        ├── context/         # AuthContext
        ├── pages/
        │   ├── admin/       # AdminDashboard, ManageHostels, ManageRooms, ...
        │   └── student/     # StudentDashboard, HostelListing, MyAllocation, ...
        └── services/        # Axios API service
```

---

## 🌟 Core Features

### Authentication
- JWT-based login & registration
- Role-based access: ADMIN / STUDENT
- BCrypt password hashing
- Auto-redirect by role

### Smart Allocation Engine
- Auto-assigns rooms based on: availability, gender-matched hostel, priority score
- Priority formula: `(yearOfStudy × 10) + (CGPA × 5)`
- Fill-first strategy: fills partially occupied rooms before opening new ones
- FIFO + priority-based waitlist
- Scheduled hourly waitlist processor

### Admin Features
- Dashboard with live stats (occupancy rate, pie + bar charts)
- Manage Hostels (CRUD, Boys/Girls segregation)
- Manage Rooms (per hostel, capacity, rent, amenities)
- Approve / Reject applications with remarks
- Monitor waitlist with priority scores
- Update weekly food menu

### Student Features
- Apply for room (with hostel & room type preference)
- View real-time allocation status
- View waitlist position
- Browse hostels with filters (type, availability, rating, search)
- View hostel details with available rooms
- Rate & review hostels (1-5 stars, categories)
- View weekly food menu with today's highlight

### AI Chatbot
- Rule-based chatbot answering: room availability, food menu, hostel rules, allocation process, fees, waitlist info
- Floating chat UI with suggestions
- OpenAI-ready architecture (set `app.openai.enabled=true` and add API key)

---

## 🔌 API Endpoints

### Auth
```
POST /api/auth/register
POST /api/auth/login
```

### Hostels
```
GET    /api/hostels
GET    /api/hostels/{id}
POST   /api/hostels          [ADMIN]
PUT    /api/hostels/{id}     [ADMIN]
DELETE /api/hostels/{id}     [ADMIN]
```

### Rooms
```
GET  /api/rooms/hostel/{hostelId}
GET  /api/rooms/hostel/{hostelId}/available
POST /api/rooms/hostel/{hostelId}   [ADMIN]
PUT  /api/rooms/{id}                [ADMIN]
```

### Allocations
```
POST   /api/allocations/apply           [STUDENT]
GET    /api/allocations/my              [STUDENT]
GET    /api/allocations/my/history      [STUDENT]
DELETE /api/allocations/{id}/cancel     [STUDENT]
GET    /api/allocations                 [ADMIN]
PUT    /api/allocations/{id}/approve    [ADMIN]
PUT    /api/allocations/{id}/reject     [ADMIN]
```

### Waitlist
```
GET    /api/waitlist        [ADMIN]
GET    /api/waitlist/my     [STUDENT]
DELETE /api/waitlist/my     [STUDENT]
```

### Food Menu
```
GET  /api/food-menu/hostel/{hostelId}
POST /api/food-menu/hostel/{hostelId}   [ADMIN]
DELETE /api/food-menu/{id}             [ADMIN]
```

### Ratings
```
POST /api/ratings/hostel/{hostelId}          [STUDENT]
GET  /api/ratings/hostel/{hostelId}
GET  /api/ratings/hostel/{hostelId}/summary
```

### Dashboard & Chatbot
```
GET  /api/dashboard/admin/stats    [ADMIN]
POST /api/chatbot/message
```

---

## ⚙️ Configuration

### application.properties (key settings)

```properties
# MySQL
spring.datasource.url=jdbc:mysql://localhost:3306/hostel_db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD

# JWT (change secret in production!)
app.jwt.secret=hostelManagementSecretKey2024SuperSecureKeyForJWTTokenGeneration
app.jwt.expiration=86400000   # 24 hours

# OpenAI (optional)
app.openai.enabled=false
app.openai.api-key=sk-...

# CORS
app.cors.allowed-origins=http://localhost:3000
```

---

## 🐳 Docker (Optional)

```yaml
# docker-compose.yml
version: '3.8'
services:
  mysql:
    image: mysql:8
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: hostel_db
    ports: ["3306:3306"]

  backend:
    build: ./backend
    ports: ["8080:8080"]
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/hostel_db
      SPRING_DATASOURCE_PASSWORD: root
    depends_on: [mysql]

  frontend:
    build: ./frontend
    ports: ["3000:80"]
    depends_on: [backend]
```

```bash
docker-compose up --build
```

---

## 📋 Postman Collection

Import this collection to test all APIs:

```json
{
  "info": { "name": "Hostel MS API", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  "variable": [{ "key": "base", "value": "http://localhost:8080/api" }, { "key": "token", "value": "" }],
  "item": [
    { "name": "Login (Admin)", "request": { "method": "POST", "url": "{{base}}/auth/login", "body": { "mode": "raw", "raw": "{\"username\":\"admin\",\"password\":\"admin123\"}", "options": { "raw": { "language": "json" } } } } },
    { "name": "Login (Student)", "request": { "method": "POST", "url": "{{base}}/auth/login", "body": { "mode": "raw", "raw": "{\"username\":\"john_doe\",\"password\":\"student123\"}", "options": { "raw": { "language": "json" } } } } },
    { "name": "Get All Hostels", "request": { "method": "GET", "url": "{{base}}/hostels", "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }] } },
    { "name": "Admin Stats", "request": { "method": "GET", "url": "{{base}}/dashboard/admin/stats", "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }] } },
    { "name": "Apply Allocation", "request": { "method": "POST", "url": "{{base}}/allocations/apply", "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }], "body": { "mode": "raw", "raw": "{\"academicYear\":\"2024-2025\"}", "options": { "raw": { "language": "json" } } } } },
    { "name": "Chatbot Message", "request": { "method": "POST", "url": "{{base}}/chatbot/message", "body": { "mode": "raw", "raw": "{\"message\":\"Are rooms available?\"}", "options": { "raw": { "language": "json" } } } } }
  ]
}
```

---

## 🎓 Built for Resume / Portfolio

This project demonstrates:
- ✅ Full-stack architecture (React + Spring Boot)
- ✅ JWT authentication & Spring Security
- ✅ Smart allocation algorithm with priority scoring
- ✅ RESTful API design with pagination & filtering
- ✅ Global exception handling & validation
- ✅ Swagger/OpenAPI documentation
- ✅ Scheduled background tasks (@Scheduled)
- ✅ Real-time dashboard with charts (Recharts)
- ✅ Role-based UI rendering
- ✅ Responsive design system
- ✅ AI chatbot integration pattern

---

## 📄 License

MIT License — free to use for educational and commercial purposes.
# Hostel-Managment
