# 📚 PROJECT_OVERVIEW — Quản lý Ký túc xá (Microservices) · [Bản đầy đủ: `PROJECT_OVERVIEW.full.md`]

## ⚡ Agent Quick Context

Hệ thống QL ký túc xá: 4 microservices Spring Boot **4.2.0** / Java 21 / Spring Data JPA (`ddl-auto=update`), Maven, MySQL 8.0 (Docker Compose) hoặc H2 in-mem. **Service:** auth `:8081` · dorm `:8082` · utility `:8083` · asset `:8084`. Infra: 4 MySQL (3307/3308/3309/3310), Redis `:6379`, RabbitMQ `:5672/15672` — **Redis & RabbitMQ chưa có code nào dùng**. Chạy: `docker compose up -d`, rồi `.\mvnw.cmd spring-boot:run` trong từng service. Luồng inter-service duy nhất: **utility → dorm** (`GET /api/rooms/{id}`, RestClient, timeout 2s/3s).

**Cảnh báo nóng:** ① `auth_db` thực tế **lệch schema với entity**: DB có `users.password_hash`, `role` ENUM, `is_active` — code lại là `active`/String/không password → đối chiếu trước khi sửa auth. ② `utility_db` **RỖNG** (config trỏ `localhost:3306` nhưng compose map ở **3309**). ③ Không endpoint nào có auth/token.

### Service | Vai trò | Endpoint chính | Ghi chú

| Service (port) | Vai trò | Endpoint chính | Ghi chú |
|---|---|---|---|
| auth (8081, DB `auth_db` H2→3307) | Người dùng, phân quyền | CRUD `/api/users` | Không login/JWT; `User` không có password trong code; `RefreshToken`, `Notification` có entity nhưng chưa dùng |
| dorm (8082, DB `dorm_db` H2→3308) | Tòa nhà, phòng, giường, SV, đăng ký | CRUD `/api/rooms`, `/api/beds` | `Building`, `Student`, `Registration` có entity/repo **chưa expose API**; status Room/Bed dùng String thay enum |
| utility (8083, DB `utility_db`→3306 ❗port lệch) | Hóa đơn điện/nước | CRUD `/api/utility-bills` | 2 bộ bảng song song; `UtilityMetric`, `Bill`, `UtilityTariff`, `Payment` chưa expose; có dep OpenFeign nhưng code dùng RestClient (thừa) |
| asset (8084, DB `asset_db`→3310 ✔ khớp) | Tài sản, bảo trì | CRUD `/api/assets` | `RoomAsset`, `MaintenanceRequest` chưa expose API |

Mọi CRUD đều có Bean Validation + GlobalExceptionHandler (404/409 trùng code/502·503 khi dorm lỗi).

### Database (bảng chính + quan hệ)

- **auth_db:** `users` · `refresh_tokens` (FK users) · `notifications` (FK users, enum type REGISTRATION/BILL/MAINTENANCE/SYSTEM). `users`: id, username(UNIQ), full_name, email(UNIQ), role, active *(DB thật: password_hash, role ENUM, is_active)*.
- **dorm_db:** `buildings`(code UNIQ, gender_type) → `rooms`(room_code UNIQ, building **String không FK**, floor, capacity, current_occupancy, status) → `beds`(bed_code UNIQ, room_id **logic**, status); `students`(user_id UNIQ↔auth, student_code UNIQ, gender, stay_status); `registrations`(FK students + beds, semester, status PENDING/APPROVED/REJECTED/CANCELLED).
- **utility_db:** `utility_bills`(room_id↔dorm logic, billing_month, electricity_kwh, water_m3, total_amount, status UNPAID) — đang dùng; song song: `utility_metrics` → `bills` → `payments` + `utility_tariffs` (chưa expose, chưa từng được tạo trong DB).
- **asset_db:** `assets`(asset_code UNIQ, category, quantity, status) → `room_assets`(room_id↔dorm logic, FK assets, condition_status) → `maintenance_requests`(FK room_assets, room_id + reporter_student_id↔dorm logic, status, technician_note).

Tham chiếu chéo giữa service (`room_id`, `user_id`, `payer_student_id`...) đều là **Long logic, không FK vật lý, không validate**.

```mermaid
erDiagram
    users ||--o{ refresh_tokens : "user_id"
    users ||--o{ notifications : "user_id"
    buildings ||..o{ rooms : "building (String, KHONG FK)"
    rooms ||--o{ beds : "room_id (logic)"
    students ||--o{ registrations : "student_id"
    beds ||--o{ registrations : "bed_id"
    utility_metrics ||--o{ bills : "utility_metric_id"
    bills ||--o{ payments : "bill_id"
    assets ||--o{ room_assets : "asset_id"
    room_assets ||--o{ maintenance_requests : "room_asset_id"
```

### Cấu trúc (tóm tắt)

`{auth,dorm,utility,asset}-service/` — mỗi service: `pom.xml`, `mvnw`, `src/main/java/com/dormitory/<svc>/` với `controller/`, `entity/`, `enums/`, `exception/`, `repository/`, `service/` (utility thêm `client/DormServiceClient.java`, `dto/RoomResponse.java`). Root: `docker-compose.yml` (chỉ infra), `README.md` (RỖNG).

### Nợ kỹ thuật & thiếu nghiệp vụ (không được xóa khi refactor)

- ❌ **Auth:** không login/JWT, không password trong code, role chỉ ADMIN/STUDENT (thiếu Ban quản lý/Bảo vệ/Kỹ thuật); thiếu bảng permissions.
- ❌ **Thiếu bảng nghiệp vụ:** hợp đồng (`contracts`), đợt đăng ký (`registration_periods`), vi phạm/kỷ luật (`violations`), khách thăm/ra vào (`visitors`/`access_logs`), khiếu nại (`complaints`); **thiếu tiền phòng (rent)** trong hóa đơn.
- 🟡 Thiếu cột: `students` (ngày sinh, liên hệ khẩn cấp, lịch sử lưu trú), `maintenance_requests` (assignee_id, chi phí sửa/bồi thường); thiếu **`updated_at` + soft delete** gần như toàn hệ thống (DELETE là xóa cứng).
- ⚠️ **Lệch code ↔ DB:** auth_db có schema khác entity (xem cảnh báo nóng); utility_db trống; `ddl-auto=update` dễ làm lệch schema prod → nên chuyển Flyway.
- ⚠️ Trùng lặp: 2 bộ bảng hóa đơn trong utility (`utility_bills` vs `bills`+`utility_metrics`) — cần gộp 1.
- 🟡 Cấu hình: auth/dorm chạy H2 in-mem (mất dữ liệu khi restart); Room/Bed status String thay enum; `billing_month` String cần unique(room_id, billing_month); không có API Gateway/Service Discovery/Dockerfile cho service; không CORS config.
- 🔴 **Bảo mật/vận hành:** không token trên endpoint nào; credentials MySQL hard-code trong `application.properties` (username `root`, password dev mặc định — cần externalize); RabbitMQ guest/guest; H2 console bật (tắt ở prod).
- 🟡 Test chỉ boilerplate context-load; README rỗng; dependency Feign thừa.

### Quy tắc cho Agent + Top 5 việc ưu tiên

Read-only mặc định với file ngoài phạm vi; không ALTER/DROP DB thủ công. Trước khi đổi API/cột: kiểm tra contract `GET /api/rooms/{id}` + DTO `RoomResponse` + các unique (`room_code`, `bed_code`, `asset_code`, `username`, `email`, `transaction_code`).

1. **Auth thật:** khớp entity với schema `auth_db` thật (đã có `password_hash`) + login/JWT + Role enum đầy đủ (ADMIN/MANAGER/STAFF/GUARD/STUDENT).
2. **Sửa config DB:** dorm/auth trỏ MySQL compose 3307/3308; utility 3306→3309; cân nhắc Flyway.
3. Expose API cho entity sẵn có: Student, Registration, Bill/Payment, RoomAsset, MaintenanceRequest.
4. Thêm bảng `contracts`, `violations`, `visitors`/`complaints` + rent vào hóa đơn.
5. Test CRUD hiện có + harden bảo mật (token, externalize credentials, tắt H2 console prod).

### Bản đồ tra cứu (bản đầy đủ `PROJECT_OVERVIEW.full.md`)

| Khi cần... | Xem |
|---|---|
| Schema chi tiết từng bảng/cột + API endpoints đầy đủ | Full: mục 3 (3.1–3.4) & 6 (6.1–6.5) |
| Gap Analysis 8 nhóm nghiệp vụ + chi tiết Docker/env/port | Full: mục 7 & 4 |
| Hiện trạng hoàn thiện/dở dang | Full: mục 5 |

---
*Tài liệu phản ánh trạng thái mã nguồn & DB tại 2026-12-19. Bản chi tiết đầy đủ: `PROJECT_OVERVIEW.full.md`.*
