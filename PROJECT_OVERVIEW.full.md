# 📚 PROJECT_OVERVIEW — Hệ thống Quản lý Ký túc xá (Microservices)

> Tài liệu được sinh tự động từ việc quét mã nguồn thực tế tại thư mục gốc. Không có file mã nguồn nào bị chỉnh sửa.

---

## ⚡ Agent Quick Context (Đọc trước khi làm việc)

### 1. Snapshot dự án

Hệ thống **Quản lý Ký túc xá** theo kiến trúc **microservices** — mục tiêu quản lý phòng/giường, sinh viên, tài sản & bảo trì, hóa đơn điện/nước. Stack: **Java 21 + Spring Boot 4.2.0 (Spring Data JPA, `ddl-auto=update`)**, MySQL 8.0 (Docker Compose) / H2 in-mem (auth, dorm), Maven wrapper, **4 service**: auth (8081), dorm (8082), utility (8083), asset (8084). Redis + RabbitMQ có container nhưng **chưa có code nào dùng**.

### 2. Đã có & Chạy được (Facts)

- **CRUD hoạt động** cho: `/api/users` (auth, 8081), `/api/rooms` + `/api/beds` (dorm, 8082), `/api/utility-bills` (utility, 8083), `/api/assets` (asset, 8084). Đều có Bean Validation + GlobalExceptionHandler (404/409/502/503).
- **Luồng giao tiếp duy nhất giữa các service:** utility-service → dorm-service qua REST (`RestClient`): `GET {dorm.service.url}/api/rooms/{id}` khi tạo bill (timeout 2s/3s). Không dùng Feign (dependency thừa), không dùng RabbitMQ/Redis.
- **DB đã tồn tại (khi chạy service):** auth_db: `users`, `refresh_tokens`, `notifications`; dorm_db: `buildings`, `rooms`, `beds`, `students`, `registrations`; asset_db: `assets`, `room_assets`, `maintenance_requests`. **utility_db: RỖNG** (xem mục 3b).
- Infra: `docker compose up -d` → 4 MySQL (3307/3308/3309/3310), Redis (6379), RabbitMQ (5672/15672).

### 3. Rào cản & Điểm chưa ổn định (Keep for Improvement)

**a) Thiếu nghiệp vụ / thiếu bảng hoặc cột DB (chi tiết ở mục 7):**
- ❌ Không thể đăng nhập: entity `User` **không có password**, chưa có login/JWT; role chỉ ADMIN/STUDENT (thiếu Ban quản lý, Bảo vệ, Kỹ thuật).
- ❌ Không có bảng: **vi phạm/kỷ luật**, **khách thăm/ra vào**, **khiếu nại**, **hợp đồng nội trú (contracts)**, **đợt đăng ký (registration periods)**.
- 🟡 Thiếu cột: `students` (ngày sinh, liên hệ khẩn cấp...), `maintenance_requests` (assignee, chi phí sửa/bồi thường); **thiếu tiền phòng (rent)** trong hóa đơn; thiếu `updated_at` + soft delete ở gần như toàn bộ bảng.
- 🟡 Entity có sẵn nhưng **chưa expose API**: `Building`, `Student`, `Registration`, `UtilityMetric`, `Bill`, `UtilityTariff`, `Payment`, `RoomAsset`, `MaintenanceRequest`, `RefreshToken`, `Notification`.

**b) Chưa ổn định / Lệch code vs DB / Nợ kỹ thuật (đã xác minh trực tiếp trên DB khi Docker bật):**
- ⚠️ **auth_db lệch schema với entity hiện tại:** DB thực tế có `users.password_hash` + `role` ENUM + cột `is_active` (code entity lại là `active`/String không password) → chạy `ddl-auto=update` sẽ tạo cột trùng/thái hỗn loạn. **Phải đối chiếu lại trước khi đụng vào auth-service.**
- ⚠️ **utility_db hoàn toàn RỖNG** (0 bảng) — service trỏ `localhost:3306` nhưng compose map MySQL utility ở **3309**; các bảng utility chỉ nằm trong code entity, chưa từng được tạo.
- ⚠️ **Hai bộ bảng hóa đơn song song** trong code utility (`utility_bills` đang dùng vs `bills`+`utility_metrics` chi tiết hơn nhưng chưa dùng) — cần gộp, không phát triển tiếp cả hai.
- 🟡 auth & dorm chạy **H2 in-mem** (mất dữ liệu khi restart), không dùng MySQL container; Room/Bed dùng String cho status thay vì enum đã định nghĩa; tests chỉ là boilerplate context-load; README rỗng; không có API Gateway/Service Discovery/Dockerfile.

**c) Rủi ro bảo mật / vận hành:**
- 🔴 **Không có auth/token trên bất kỳ endpoint nào** — mọi API đều gọi được công khai; password (nếu bổ sung) phải hash bcrypt, không lưu plain.
- 🔴 Credentials MySQL để **hard-code trong `application.properties`** (username `root`) — cần chuyển sang biến môi trường; RabbitMQ dùng guest/guest.
- 🟡 H2 console bật (`/h2-console`) ở auth/dorm — tắt ở môi trường prod; `ddl-auto=update` trên MySQL prod dễ làm lệch schema (nên chuyển Flyway); chưa thấy CORS config nào (frontend sau này sẽ bị block).

### 4. Quy tắc thao tác cho Agent tiếp theo

- **Read-only mặc định** với mọi file không thuộc task được giao; chỉ sửa trong service/module được phân công. Không bao giờ `ALTER`/`DROP` DB thủ công — schema sinh từ entity.
- **Trước khi đổi API hoặc cột DB:** kiểm tra contract — đặc biệt `GET /api/rooms/{id}` (utility-service phụ thuộc), `RoomResponse` DTO (utility), và các unique constraint (`room_code`, `bed_code`, `asset_code`, `username`, `email`, `transaction_code`).
- **Thứ tự ưu tiên cải tiến đề xuất (Top 5):**
  1. **Auth thật:** thêm `password_hash` + login/JWT + enum Role đầy đủ (khớp lại schema `auth_db` thực tế trước — đã có `password_hash` sẵn trong DB!).
  2. Sửa config DB: dorm/auth trỏ về MySQL compose (3307/3308), utility sửa 3306→3309; cân nhắc Flyway thay `ddl-auto=update`.
  3. Expose API cho các entity đã có (Student, Registration, Bill/Payment, RoomAsset, MaintenanceRequest).
  4. Bổ sung bảng `contracts` + `violations` + tiền phòng (rent) vào hóa đơn.
  5. Thêm unit/integration test cho CRUD hiện có + harden bảo mật (token trên endpoint, externalize credentials).

### 5. Bản đồ tra cứu nhanh trong file này

| Khi cần... | Đọc mục |
|---|---|
| Sửa/xem API của một service | **Mục 3** (3.1–3.4: bảng endpoints từng service) |
| Sửa DB / xem ERD / schema bảng-cột | **Mục 6** (6.1–6.5 schema chi tiết + ERD Mermaid); rà lại **Mục 7** trước khi thêm bảng |
| Debug Docker / env / port / cách chạy | **Mục 4** (4.1 container-port, 4.2 lệnh chạy, 4.3 cấu hình lệch) |
| Hiện trạng hoàn thiện / dở dang | **Mục 5** |
| Ưu tiên cải tiến nghiệp vụ DB | **Mục 7** (Gap Analysis + Top ưu tiên) |

---

## 1. Tổng quan dự án (Project Overview)

Hệ thống **Quản lý Ký túc xá** được xây dựng theo kiến trúc **microservices**, tách bạch các nghiệp vụ thành 4 service độc lập, mỗi service có database riêng:

- **auth-service** — quản lý người dùng, phân quyền (chưa có login/JWT thật).
- **dorm-service** — quản lý tòa nhà, phòng, giường, sinh viên, đăng ký ở nội trú.
- **utility-service** — quản lý chỉ số điện/nước, hóa đơn tiện ích, hóa đơn tổng hợp, thanh toán, biểu giá.
- **asset-service** — quản lý tài sản, tài sản trong phòng, yêu cầu bảo trì/sửa chữa.

### Tech stack thực tế (đọc từ `pom.xml`, `docker-compose.yml`)

| Thành phần | Công nghệ |
|---|---|
| Ngôn ngữ | Java 21 |
| Framework | Spring Boot **4.2.0** (parent) + Spring Cloud **2026.0.0** (chỉ `spring-cloud-starter-openfeign` được khai báo dependency) |
| Web | `spring-boot-starter-webmvc`, `spring-boot-starter-validation` |
| ORM / DB access | Spring Data JPA (Hibernate), `ddl-auto=update` |
| Database | MySQL 8.0 (qua Docker Compose) / H2 in-memory (auth, dorm đang dùng mặc định) |
| Cache | Redis 7 (container `dorm-redis` — **chưa thấy code nào kết nối Redis**) |
| Message broker | RabbitMQ 3 (container `dorm-rabbitmq` — **chưa thấy code nào dùng RabbitMQ**) |
| Build tool | Maven (Maven Wrapper `mvnw` cho từng service) |
| Container | Docker Compose chỉ dựng **infra** (4 MySQL, Redis, RabbitMQ) — **không có Dockerfile cho các service** |
| Lombok | Có (một số entity dùng `@Data/@Builder`, một số viết getter/setter thủ công) |

---

## 2. Cấu trúc thư mục tổng thể (Directory Tree)

```
dormitory-management-microservices/
├── docker-compose.yml          # Chỉ dựng infra: 4 MySQL + Redis + RabbitMQ
├── README.md                   # (RỖNG - chưa có nội dung)
├── .gitignore
├── .vscode/settings.json
├── .github/modernize/          # Runtime hooks tool Java-upgrade (không phải code nghiệp vụ)
│
├── auth-service/               # Service người dùng / xác thực (port 8081)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd / .mvn/wrapper/
│   └── src/main/java/com/dormitory/auth_service/
│       ├── AuthServiceApplication.java
│       ├── controller/UserController.java
│       ├── entity/{User, RefreshToken, Notification}.java
│       ├── enums/{Role, NotificationType}.java
│       ├── exception/{GlobalExceptionHandler, DuplicateUserException, UserNotFoundException}.java
│       ├── repository/{UserRepository, RefreshTokenRepository, NotificationRepository}.java
│       └── service/UserService.java
│
├── dorm-service/               # Service phòng ốc / ở nội trú (port 8082)
│   ├── pom.xml
│   └── src/main/java/com/dormitory/dorm_service/
│       ├── DormServiceApplication.java
│       ├── controller/{RoomController, BedController}.java
│       ├── entity/{Building, Room, Bed, Student, Registration}.java
│       ├── enums/{Gender, GenderType, RoomStatus, BedStatus, StayStatus, RegistrationStatus}.java
│       ├── exception/{GlobalExceptionHandler, RoomNotFoundException, BedNotFoundException,
│       │            DuplicateRoomCodeException, DuplicateBedCodeException}.java
│       ├── repository/{RoomRepository, BedRepository, BuildingRepository,
│       │            StudentRepository, RegistrationRepository}.java
│       └── service/{RoomService, BedService}.java
│
├── utility-service/            # Service điện/nước & hóa đơn (port 8083)
│   ├── pom.xml
│   └── src/main/java/com/dormitory/utility_service/
│       ├── UtilityServiceApplication.java
│       ├── client/DormServiceClient.java       # REST client gọi dorm-service
│       ├── dto/RoomResponse.java
│       ├── controller/UtilityBillController.java
│       ├── entity/{UtilityBill, Bill, UtilityMetric, UtilityTariff, Payment}.java
│       ├── enums/{BillStatus, PaymentMethod, PaymentStatus}.java
│       ├── exception/{GlobalExceptionHandler, UtilityBillNotFoundException,
│       │            ReferencedRoomNotFoundException, DormServiceBadGatewayException,
│       │            DormServiceUnavailableException}.java
│       ├── repository/{UtilityBillRepository, BillRepository, UtilityMetricRepository,
│       │            UtilityTariffRepository, PaymentRepository}.java
│       └── service/UtilityBillService.java
│
└── asset-service/              # Service tài sản & bảo trì (port 8084)
    ├── pom.xml
    └── src/main/java/com/dormitory/asset_service/
        ├── AssetServiceApplication.java
        ├── controller/AssetController.java
        ├── entity/{Asset, RoomAsset, MaintenanceRequest}.java
        ├── enums/{ConditionStatus, MaintenanceStatus}.java
        ├── exception/{GlobalExceptionHandler, AssetNotFoundException, DuplicateAssetCodeException}.java
        ├── repository/{AssetRepository, RoomAssetRepository, MaintenanceRequestRepository}.java
        └── service/AssetService.java
```

*(Đã lọc bỏ: `target/`, `.git/`, `node_modules/`, các file Maven wrapper boilerplate, `HELP.md` Spring Initializr.)*

---

## 3. Chi tiết từng Service / Module

---

### 3.1. auth-service (port 8081)

**Vai trò:** Quản lý tài khoản người dùng (CRUD `/api/users`) và chứa sẵn entity `RefreshToken`, `Notification` để mở rộng tính năng xác thực/thông báo. **Chưa có endpoint login/register/JWT.**

**Database hiện tại:** H2 in-memory (`authdb`) — *lưu ý: dữ liệu mất khi restart; docker-compose có sẵn MySQL `auth_db` ở port host 3307 nhưng chưa được trỏ tới trong `application.properties`.*

**Entities:**

| Bảng | Trường chính |
|---|---|
| `users` (class `User`) | `id`, `username` (unique, @NotBlank), `fullName`, `email` (unique, @Email), `role` (String, mặc định `"STUDENT"`), `active` (boolean, mặc định true). Viết getter/setter thủ công, **không có trường password** |
| `refresh_tokens` (class `RefreshToken`, Lombok) | `id`, `user` (FK `user_id`), `token` (unique), `expiresAt`, `revoked` (default false), `createdAt` (@CreationTimestamp) — **chưa được sử dụng bởi bất kỳ endpoint nào** |
| `notifications` (class `Notification`, Lombok) | `id`, `user` (FK), `title`, `content` (TEXT), `type` (enum `NotificationType`), `referenceId`, `isRead` (default false), `createdAt` — **chưa được sử dụng bởi bất kỳ endpoint nào** |

**Enums (đã khai báo, ít được dùng):** `Role`, `NotificationType`.

**API Endpoints (`UserController`, base `/api/users`):**

| Method | Path | Chức năng |
|---|---|---|
| GET | `/api/users` | Danh sách user, filter `?role=`, `?active=` |
| GET | `/api/users/{id}` | Lấy user theo id |
| POST | `/api/users` | Tạo user (@Valid, trả 201 + Location) |
| PUT | `/api/users/{id}` | Cập nhật user |
| DELETE | `/api/users/{id}` | Xóa user (204) |

**Giao tiếp service khác:** Không có (auth-service gọi không ai và không ai gọi nó — dorm-service chỉ lưu `userId` dạng Long mà không validate qua auth-service).

**Cấu hình chính (`application.properties`):**
- `server.port=8081`
- `spring.datasource.url=jdbc:h2:mem:authdb` (username `sa`, password rỗng)
- `spring.jpa.hibernate.ddl-auto=update`
- `spring.h2.console.enabled=true`
- Không có secret nào cần che (H2 local, password rỗng).

---

### 3.2. dorm-service (port 8082)

**Vai trò:** Quản lý tòa nhà, phòng, giường ngủ, hồ sơ sinh viên và đăng ký ở nội trú. Hiện chỉ có **Room CRUD** và **Bed CRUD** được expose; các entity `Building`, `Student`, `Registration` đã có entity/repository nhưng **chưa có controller/service expose ra API**.

**Database hiện tại:** H2 in-memory (`dormdb`) — docker-compose có MySQL `dorm_db` ở port host 3308 nhưng chưa được dùng trong config.

**Entities:**

| Bảng | Trường chính |
|---|---|
| `rooms` (class `Room`) | `id`, `roomCode` (unique), `building`, `floor` (@Min 1), `capacity` (@Min 1), `currentOccupancy` (default 0), `status` (String, default `"AVAILABLE"`) |
| `beds` (class `Bed`) | `id`, `bedCode` (unique), `roomId` (Long, FK logic), `status` (String, default `"AVAILABLE"`) |
| `buildings` (class `Building`, Lombok) | `id`, `code` (unique), `name`, `totalFloors`, `genderType` (enum `GenderType`), `description` (TEXT) — *chưa expose API* |
| `students` (class `Student`, Lombok) | `id`, `userId` (unique, liên kết với auth-service), `studentCode` (unique), `fullName`, `className`, `faculty`, `phone`, `gender` (enum `Gender`), `stayStatus` (enum `StayStatus`, default ACTIVE) — *chưa expose API* |
| `registrations` (class `Registration`, Lombok) | `id`, `student` (FK), `bed` (FK), `semester`, `status` (enum `RegistrationStatus`, default PENDING), `registeredAt`, `approvedAt`, `note` — *chưa expose API* |

**Enums:** `Gender`, `GenderType`, `RoomStatus`, `BedStatus`, `StayStatus`, `RegistrationStatus` (các entity `Room`/`Bed` dùng String thay vì enum — chưa đồng bộ).

**API Endpoints:**

| Method | Path | Chức năng | Ghi chú |
|---|---|---|---|
| GET | `/api/rooms` | Danh sách phòng, filter `?status=`, `?building=`, `?floor=` | |
| GET | `/api/rooms/{id}` | Lấy phòng theo id | Được utility-service gọi khi tạo bill |
| POST | `/api/rooms` | Tạo phòng (@Valid, 201) | Trả 409 nếu trùng roomCode |
| PUT | `/api/rooms/{id}` | Cập nhật phòng | |
| DELETE | `/api/rooms/{id}` | Xóa phòng (204) | |
| GET | `/api/beds` | Danh sách giường, filter `?roomId=`, `?status=` | |
| GET | `/api/beds/{id}` | Lấy giường theo id | |
| POST | `/api/beds` | Tạo giường (@Valid, 201) | Trả 409 nếu trùng bedCode |
| PUT | `/api/beds/{id}` | Cập nhật giường | |
| DELETE | `/api/beds/{id}` | Xóa giường (204) | |

**Giao tiếp service khác:** Chưa có outbound call. Chỉ nhận request **từ utility-service** (GET `/api/rooms/{id}`).

**Cấu hình chính:**
- `server.port=8082`
- `spring.datasource.url=jdbc:h2:mem:dormdb` (username `sa`, password rỗng)
- `spring.jpa.hibernate.ddl-auto=update`, H2 console bật.

---

### 3.3. utility-service (port 8083)

**Vai trò:** Quản lý hóa đơn tiện ích (điện/nước) theo phòng/tháng, cùng bộ entity hoàn chỉnh cho chỉ số công tơ, biểu giá, hóa đơn tổng hợp và thanh toán. Hiện chỉ có **UtilityBill CRUD** được expose.

**Database:** MySQL `utility_db` (trỏ `localhost:3306` — *lưu ý: docker-compose map MySQL utility ở port host **3309**, config hiện tại không khớp*).

**Entities:**

| Bảng | Trường chính | Trạng thái |
|---|---|---|
| `utility_bills` (`UtilityBill`) | `id`, `roomId`, `billingMonth` (String), `electricityKwh`, `waterM3`, `totalAmount` (12,2), `status` (String, default `"UNPAID"`) | Đang dùng (CRUD đầy đủ) |
| `utility_metrics` (`UtilityMetric`, Lombok) | `id`, `roomId`, `billingMonth` (length 7), `oldElectricity`, `newElectricity`, `oldWater`, `newWater`, `recordedAt` | Chưa expose API |
| `bills` (`Bill`, Lombok) | `id`, `roomId`, `utilityMetric` (FK), `billingMonth`, `electricityUsed`, `waterUsed`, `electricityAmount`, `waterAmount`, `otherFee`, `totalAmount`, `dueDate`, `status` (enum `BillStatus`, default UNPAID), `createdAt` | Chưa expose API |
| `utility_tariffs` (`UtilityTariff`, Lombok) | `id`, `electricityPrice`, `waterPrice`, `otherFee`, `effectiveFrom`, `isActive` | Chưa expose API |
| `payments` (`Payment`, Lombok) | `id`, `bill` (FK), `payerStudentId`, `amount`, `paymentMethod` (enum `PaymentMethod`), `transactionCode` (unique), `status` (enum `PaymentStatus`, default PENDING), `paidAt` | Chưa expose API |

**Enums:** `BillStatus`, `PaymentMethod`, `PaymentStatus`.

**API Endpoints (`UtilityBillController`, base `/api/utility-bills`):**

| Method | Path | Chức năng | Ghi chú |
|---|---|---|---|
| GET | `/api/utility-bills` | Danh sách bill, filter `?roomId=`, `?billingMonth=`, `?status=` | |
| GET | `/api/utility-bills/{id}` | Lấy bill theo id | 404 nếu không tồn tại |
| POST | `/api/utility-bills` | Tạo bill (@Valid, 201) | **Gọi dorm-service kiểm tra roomId tồn tại** trước khi lưu; lỗi map sang 404/502/503 |
| PUT | `/api/utility-bills/{id}` | Cập nhật bill | |
| DELETE | `/api/utility-bills/{id}` | Xóa bill (204) | |

**Giao tiếp service khác:** Gọi **dorm-service** qua REST (`RestClient` + JDK HttpClient trong `DormServiceClient`):
- `GET {dorm.service.url}/api/rooms/{id}` khi tạo bill.
- Timeout: connect 2s, read 3s. 404 từ dorm → `ReferencedRoomNotFoundException` (404); không kết nối → `DormServiceUnavailableException` (503); response lỗi khác → `DormServiceBadGatewayException` (502).
- Dependency `spring-cloud-starter-openfeign` có trong `pom.xml` nhưng **chưa được sử dụng trong code** (client tự viết bằng `RestClient`).

**Cấu hình chính:**
- `server.port=8083`
- `spring.datasource.url=jdbc:mysql://localhost:3306/utility_db?createDatabaseIfNotExist=true...` (username `root`, password rỗng trong file)
- `dorm.service.url=http://localhost:8082` (đọc qua `@Value`, có default)
- `spring.jpa.hibernate.ddl-auto=update`, `show-sql=true`, dialect MySQL.

---

### 3.4. asset-service (port 8084)

**Vai trò:** Quản lý tài sản (CRUD `/api/assets`) và có sẵn entity cho tài sản gán vào phòng (`RoomAsset`) và yêu cầu bảo trì (`MaintenanceRequest`) — hai phần này **chưa có controller expose API**.

**Database:** MySQL `asset_db` tại `localhost:3310` (khớp port host của docker-compose `asset-mysql`; username `root`, password `root` — **mật khẩu đã che trong môi trường thật**, trong file là giá trị dev mặc định).

**Entities:**

| Bảng | Trường chính | Trạng thái |
|---|---|---|
| `assets` (`Asset`) | `id`, `assetCode` (unique), `name`, `category`, `quantity` (@Min 0, default 1), `status` (String, default `"AVAILABLE"`) | Đang dùng (CRUD đầy đủ) |
| `room_assets` (`RoomAsset`, Lombok) | `id`, `roomId` (Long), `asset` (FK), `quantity`, `conditionStatus` (enum `ConditionStatus`, default GOOD), `assignedAt` | Chưa expose API |
| `maintenance_requests` (`MaintenanceRequest`, Lombok) | `id`, `roomAsset` (FK), `roomId`, `reporterStudentId`, `issueDescription` (TEXT), `imageUrl`, `status` (enum `MaintenanceStatus`, default PENDING), `technicianNote`, `createdAt`, `completedAt` | Chưa expose API |

**Enums:** `ConditionStatus`, `MaintenanceStatus`.

**API Endpoints (`AssetController`, base `/api/assets`):**

| Method | Path | Chức năng | Ghi chú |
|---|---|---|---|
| GET | `/api/assets` | Danh sách tài sản, filter `?category=`, `?status=` | |
| GET | `/api/assets/{id}` | Lấy tài sản theo id | 404 nếu không tồn tại |
| POST | `/api/assets` | Tạo tài sản (@Valid, 201) | Trả 409 nếu trùng assetCode |
| PUT | `/api/assets/{id}` | Cập nhật tài sản | |
| DELETE | `/api/assets/{id}` | Xóa tài sản (204) | |

**Giao tiếp service khác:** Không có. (`roomId`, `reporterStudentId` chỉ là Long tham chiếu logic, không validate.)

**Cấu hình chính:**
- `server.port=8084`
- `spring.datasource.url=jdbc:mysql://localhost:3310/asset_db?createDatabaseIfNotExist=true...`
- Username `root`, password `root` (dev default — nên thay bằng biến môi trường).
- `spring.jpa.hibernate.ddl-auto=update`, dialect MySQL.

---

## 4. Hướng dẫn chạy dự án (suy ra từ cấu hình hiện có)

### 4.1. Hạ tầng (Docker Compose)

File gốc `docker-compose.yml` (version 3.8) chỉ chứa **hạ tầng**, không build image service:

```powershell
docker compose up -d
```

| Container | Image | Port host | DB / Ghi chú |
|---|---|---|---|
| `dorm-auth-mysql` | mysql:8.0 | **3307** | `auth_db` |
| `dorm-dorm-mysql` | mysql:8.0 | **3308** | `dorm_db` |
| `dorm-utility-mysql` | mysql:8.0 | **3309** | `utility_db` |
| `dorm-asset-mysql` | mysql:8.0 | **3310** | `asset_db` |
| `dorm-redis` | redis:7-alpine | 6379 | Chưa dùng trong code |
| `dorm-rabbitmq` | rabbitmq:3-management-alpine | 5672 / 15672 | Chưa dùng trong code (UI: http://localhost:15672, guest/guest) |

Volumes: `auth_mysql_data`, `dorm_mysql_data`, `utility_mysql_data`, `asset_mysql_data`. Network bridge: `dorm-network`.

### 4.2. Chạy từng service (không có Dockerfile — chạy bằng Maven)

Mỗi service có Maven wrapper, ví dụ:

```powershell
cd auth-service;     .\mvnw.cmd spring-boot:run   # port 8081
cd dorm-service;     .\mvnw.cmd spring-boot:run   # port 8082
cd utility-service;  .\mvnw.cmd spring-boot:run   # port 8083
cd asset-service;    .\mvnw.cmd spring-boot:run   # port 8084
```

Build JAR: `.\mvnw.cmd clean package` (không có Dockerfile/packaging container nào trong repo).

### 4.3. ⚠️ Lưu ý cấu hình chưa khớp

- **auth-service** và **dorm-service** đang dùng **H2 in-memory** chứ không dùng các MySQL container đã dựng.
- **utility-service** trỏ MySQL `localhost:3306` trong khi docker-compose map MySQL utility ở **3309** → nếu chạy cùng compose sẽ không nối được DB (trừ khi có MySQL local ở 3306).
- **asset-service** khớp port 3310 với compose (username `root`/`root`).

---

## 5. Trạng thái hiện tại & Ghi chú

### ✅ Đã hoàn thiện (code đầy đủ, chạy được CRUD)

- CRUD cho `users` (auth-service), `rooms` + `beds` (dorm-service), `utility_bills` (utility-service), `assets` (asset-service).
- Bean Validation (`@NotBlank`, `@Min`, `@Email`, `@Valid`) trên toàn bộ controller.
- `GlobalExceptionHandler` + exception nghiệp vụ riêng cho từng service (404 / 409 trùng code / 502/503 khi dorm-service lỗi).
- REST inter-service: utility-service → dorm-service (kiểm tra phòng khi tạo bill) với timeout và mapping lỗi đầy đủ.
- Hạ tầng Docker Compose cho 4 MySQL + Redis + RabbitMQ.

### 🟡 Đang phát triển / Chưa hoàn thiện

- **README.md ở thư mục gốc là RỖNG** — chưa có tài liệu hướng dẫn chính thức.
- **auth-service:** chưa có login/register/JWT/password hashing; entity `User` không có trường `password`; `RefreshToken` và `Notification` đã có entity/repository nhưng **không có controller/service sử dụng**.
- **dorm-service:** `Building`, `Student`, `Registration` có entity + repository nhưng **chưa có controller/service/API**; `Room`/`Bed` dùng String cho status thay vì enum đã định nghĩa (`RoomStatus`, `BedStatus`).
- **utility-service:** chỉ `UtilityBill` có API; `UtilityMetric`, `Bill`, `UtilityTariff`, `Payment` có entity/repository nhưng **chưa có controller/API**; không có logic tự tính tiền theo `UtilityTariff`; có dependency `spring-cloud-starter-openfeign` nhưng code dùng `RestClient` tự viết (Feign thừa).
- **asset-service:** `RoomAsset` và `MaintenanceRequest` có entity/repository nhưng **chưa có controller/API**; không có flow nhận yêu cầu bảo trì từ sinh viên.
- Không có **API Gateway**, **Service Discovery**, **Dockerfile cho service**, cũng như chưa thấy code nào dùng **Redis** hay **RabbitMQ** dù đã dựng container.
- Không tìm thấy `TODO`/`FIXME` nào trong mã nguồn Java.
- Kiểm thử: mỗi service chỉ có file test boilerplate `*ApplicationTests` (context loads), chưa có unit/integration test nghiệp vụ.

---

## 6. Database chi tiết theo từng Service

> **Phương pháp kiểm tra:** Docker daemon **không chạy** và không có tiến trình MySQL nào lắng nghe trên port 3306/3307–3310 tại thời điểm kiểm tra (đã kiểm tra bằng `docker ps` và TCP probe) → **không thể kết nối trực tiếp DB**. Không có file `.sql`, Flyway/Liquibase migration hay `schema.prisma` nào trong repo. Do đó toàn bộ schema dưới đây được trích xuất **từ JPA Entities trong mã nguồn** — schema thực tế trong DB sẽ được Hibernate tự tạo (`ddl-auto=update`) đúng theo định nghĩa này khi service chạy.

### 6.1. auth-service — DB `auth_db` (MySQL 8.0 container `dorm-auth-mysql`, port host 3307; hiện service chạy với H2 in-mem `authdb`)

**Bảng `users`** (entity `User`, khóa chính `id`, AUTO_INCREMENT):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | ID người dùng |
| `username` | VARCHAR(255) | NOT NULL, **UNIQUE** | Tên đăng nhập |
| `full_name` | VARCHAR(255) | NOT NULL | Họ tên |
| `email` | VARCHAR(255) | NOT NULL, **UNIQUE** | Email (validate `@Email`) |
| `role` | VARCHAR(255) | NOT NULL, default `"STUDENT"` | Vai trò — **String, không phải enum, không có CHECK** |
| `active` | BOOLEAN | NOT NULL, default `true` | Kích hoạt tài khoản |

**Bảng `refresh_tokens`** (entity `RefreshToken`, chưa dùng):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `user_id` | BIGINT | **FK → users.id**, NOT NULL | Chủ token |
| `token` | VARCHAR(255) | NOT NULL, **UNIQUE** | Giá trị token |
| `expires_at` | TIMESTAMP | NOT NULL | Hạn dùng |
| `revoked` | BOOLEAN | NOT NULL, default `false` | Đã thu hồi |
| `created_at` | TIMESTAMP | NOT NULL, updatable=false | Thời điểm tạo (@CreationTimestamp) |

**Bảng `notifications`** (entity `Notification`, chưa dùng):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `user_id` | BIGINT | **FK → users.id**, NOT NULL | Người nhận |
| `title` | VARCHAR(255) | NOT NULL | Tiêu đề |
| `content` | TEXT | NOT NULL | Nội dung |
| `type` | VARCHAR(255) | NOT NULL | Enum `NotificationType`: REGISTRATION / BILL / MAINTENANCE / SYSTEM |
| `reference_id` | BIGINT | (nullable) | ID đối tượng liên quan |
| `is_read` | BOOLEAN | NOT NULL, default `false` | Đã đọc |
| `created_at` | TIMESTAMP | NOT NULL, updatable=false | |

Quan hệ: `users 1—N refresh_tokens`, `users 1—N notifications`.

### 6.2. dorm-service — DB `dorm_db` (MySQL 8.0 container `dorm-dorm-mysql`, port host 3308; hiện service chạy với H2 in-mem `dormdb`)

**Bảng `rooms`** (entity `Room`):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `room_code` | VARCHAR(255) | NOT NULL, **UNIQUE** | Mã phòng |
| `building` | VARCHAR(255) | NOT NULL | **Tên tòa (String), KHÔNG phải FK → buildings** |
| `floor` | INT | NOT NULL, `@Min(1)` | Tầng |
| `capacity` | INT | NOT NULL, `@Min(1)` | Sức chứa |
| `current_occupancy` | INT | NOT NULL, default `0` | Số người đang ở |
| `status` | VARCHAR(255) | NOT NULL, default `"AVAILABLE"` | AVAILABLE / FULL / MAINTENANCE (String, không CHECK) |

**Bảng `beds`** (entity `Bed`):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `bed_code` | VARCHAR(255) | NOT NULL, **UNIQUE** (global) | Mã giường |
| `room_id` | BIGINT | NOT NULL | Tham chiếu logic → rooms.id (**không có FK vật lý**) |
| `status` | VARCHAR(255) | NOT NULL, default `"AVAILABLE"` | Trạng thái (String) |

**Bảng `buildings`** (entity `Building`, chưa expose API):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `code` | VARCHAR(255) | NOT NULL, **UNIQUE** | Mã tòa |
| `name` | VARCHAR(255) | NOT NULL | Tên tòa |
| `total_floors` | INT | NOT NULL | Số tầng |
| `gender_type` | VARCHAR(255) | NOT NULL | Enum `GenderType` (MALE/FEMALE, lưu STRING) |
| `description` | TEXT | (nullable) | Mô tả |

**Bảng `students`** (entity `Student`, chưa expose API):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `user_id` | BIGINT | NOT NULL, **UNIQUE** | Liên kết auth-service (**không có FK**) |
| `student_code` | VARCHAR(255) | NOT NULL, **UNIQUE** | MSSV |
| `full_name` | VARCHAR(255) | NOT NULL | Họ tên |
| `class_name` | VARCHAR(255) | (nullable) | Lớp |
| `faculty` | VARCHAR(255) | (nullable) | Khoa |
| `phone` | VARCHAR(255) | (nullable) | SĐT |
| `gender` | VARCHAR(255) | NOT NULL | Enum `Gender` (STRING) |
| `stay_status` | VARCHAR(255) | NOT NULL, default `ACTIVE` | Enum `StayStatus` (STRING) |

**Bảng `registrations`** (entity `Registration`, chưa expose API):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `student_id` | BIGINT | **FK → students.id**, NOT NULL | Sinh viên đăng ký |
| `bed_id` | BIGINT | **FK → beds.id**, NOT NULL | Giường đăng ký |
| `semester` | VARCHAR(255) | NOT NULL | Học kỳ |
| `status` | VARCHAR(255) | NOT NULL, default `PENDING` | Enum `RegistrationStatus`: PENDING/APPROVED/REJECTED/CANCELLED |
| `registered_at` | TIMESTAMP | NOT NULL, updatable=false | |
| `approved_at` | TIMESTAMP | (nullable) | Thời duyệt |
| `note` | TEXT | (nullable) | Ghi chú |

Quan hệ: `students 1—N registrations`, `beds 1—N registrations`. `rooms → buildings` chỉ là **tham chiếu logic bằng tên (String)** — thiết kế yếu.

### 6.3. utility-service — DB `utility_db` (MySQL 8.0 container `dorm-utility-mysql`, port host 3309; **config hiện trỏ localhost:3306 — chưa khớp**)

⚠️ Service này có **hai bộ bảng hóa đơn song song** chưa gộp: `utility_bills` (đang dùng) và `bills`+`utility_metrics` (thiết kế mới chi tiết hơn, chưa expose).

**Bảng `utility_bills`** (entity `UtilityBill` — đang dùng):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `room_id` | BIGINT | NOT NULL | Tham chiếu logic → dorm-service `rooms.id` (không FK, validate qua REST) |
| `billing_month` | VARCHAR(255) | NOT NULL | Kỳ hóa đơn (String "yyyy-MM") |
| `electricity_kwh` | INT | NOT NULL, `@Min(0)`, default 0 | Số điện |
| `water_m3` | INT | NOT NULL, `@Min(0)`, default 0 | Số nước |
| `total_amount` | DECIMAL(12,2) | NOT NULL, `@DecimalMin("0.0")`, default 0 | Tổng tiền |
| `status` | VARCHAR(255) | NOT NULL, default `"UNPAID"` | String, không CHECK |

**Bảng `utility_metrics`** (entity `UtilityMetric`, chưa expose):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `room_id` | BIGINT | NOT NULL | Tham chiếu logic → dorm-service |
| `billing_month` | VARCHAR(7) | NOT NULL | Kỳ (độ dài giới hạn 7 — chuẩn hơn) |
| `old_electricity` | INT | NOT NULL | Chỉ số điện đầu kỳ |
| `new_electricity` | INT | NOT NULL | Chỉ số điện cuối kỳ |
| `old_water` | INT | NOT NULL | Chỉ số nước đầu kỳ |
| `new_water` | INT | NOT NULL | Chỉ số nước cuối kỳ |
| `recorded_at` | TIMESTAMP | NOT NULL, updatable=false | |

**Bảng `bills`** (entity `Bill`, chưa expose):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `room_id` | BIGINT | NOT NULL | Tham chiếu logic → dorm-service |
| `utility_metric_id` | BIGINT | **FK → utility_metrics.id**, NOT NULL | Chỉ số gốc |
| `billing_month` | VARCHAR(7) | NOT NULL | Kỳ |
| `electricity_used` | INT | NOT NULL | Điện tiêu thụ |
| `water_used` | INT | NOT NULL | Nước tiêu thụ |
| `electricity_amount` | DECIMAL(12,2) | NOT NULL | Tiền điện |
| `water_amount` | DECIMAL(12,2) | NOT NULL | Tiền nước |
| `other_fee` | DECIMAL(12,2) | NOT NULL | Phí khác |
| `total_amount` | DECIMAL(12,2) | NOT NULL | Tổng |
| `due_date` | DATE | NOT NULL | Hạn thanh toán |
| `status` | VARCHAR(255) | NOT NULL, default `UNPAID` | Enum `BillStatus`: UNPAID/PAID/OVERDUE |
| `created_at` | TIMESTAMP | NOT NULL, updatable=false | |

**Bảng `utility_tariffs`** (entity `UtilityTariff`, chưa expose):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `electricity_price` | DECIMAL(12,2) | NOT NULL | Giá điện |
| `water_price` | DECIMAL(12,2) | NOT NULL | Giá nước |
| `other_fee` | DECIMAL(12,2) | NOT NULL | Phí khác/kỳ |
| `effective_from` | DATE | NOT NULL | Hiệu lực từ |
| `is_active` | BOOLEAN | NOT NULL, default `true` | Đang áp dụng |

**Bảng `payments`** (entity `Payment`, chưa expose):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `bill_id` | BIGINT | **FK → bills.id**, NOT NULL | Hóa đơn được trả |
| `payer_student_id` | BIGINT | NOT NULL | Tham chiếu logic → dorm-service `students.id` |
| `amount` | DECIMAL(12,2) | NOT NULL | Số tiền |
| `payment_method` | VARCHAR(255) | NOT NULL | Enum `PaymentMethod` |
| `transaction_code` | VARCHAR(255) | NOT NULL, **UNIQUE** | Mã giao dịch |
| `status` | VARCHAR(255) | NOT NULL, default `PENDING` | Enum `PaymentStatus` |
| `paid_at` | TIMESTAMP | (nullable) | Thời gian trả |

Quan hệ: `utility_metrics 1—N bills`, `bills 1—N payments`.

### 6.4. asset-service — DB `asset_db` (MySQL 8.0 container `dorm-asset-mysql`, port host 3310 — config khớp)

**Bảng `assets`** (entity `Asset` — đang dùng):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `asset_code` | VARCHAR(255) | NOT NULL, **UNIQUE** | Mã tài sản |
| `name` | VARCHAR(255) | NOT NULL | Tên tài sản |
| `category` | VARCHAR(255) | NOT NULL | Nhóm (String, không có bảng danh mục) |
| `quantity` | INT | NOT NULL, `@Min(0)`, default 1 | Số lượng (tổng kho) |
| `status` | VARCHAR(255) | NOT NULL, default `"AVAILABLE"` | String, không CHECK |

**Bảng `room_assets`** (entity `RoomAsset`, chưa expose):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `room_id` | BIGINT | NOT NULL | Tham chiếu logic → dorm-service `rooms.id` (không FK) |
| `asset_id` | BIGINT | **FK → assets.id**, NOT NULL | Tài sản |
| `quantity` | INT | NOT NULL | Số lượng gán vào phòng |
| `condition_status` | VARCHAR(255) | NOT NULL, default `GOOD` | Enum `ConditionStatus` |
| `assigned_at` | TIMESTAMP | NOT NULL, updatable=false | Ngày gán |

**Bảng `maintenance_requests`** (entity `MaintenanceRequest`, chưa expose):

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT | PK | |
| `room_asset_id` | BIGINT | **FK → room_assets.id**, NOT NULL | Tài sản trong phòng bị hỏng |
| `room_id` | BIGINT | NOT NULL | Tham chiếu logic → dorm-service |
| `reporter_student_id` | BIGINT | NOT NULL | Tham chiếu logic → dorm-service `students.id` |
| `issue_description` | TEXT | NOT NULL | Mô tả sự cố |
| `image_url` | VARCHAR(255) | (nullable) | Ảnh minh chứng |
| `status` | VARCHAR(255) | NOT NULL, default `PENDING` | Enum `MaintenanceStatus`: PENDING/IN_PROGRESS/COMPLETED/REJECTED |
| `technician_note` | TEXT | (nullable) | Ghi chú xử lý |
| `created_at` | TIMESTAMP | NOT NULL, updatable=false | |
| `completed_at` | TIMESTAMP | (nullable) | Thời gian xong |

Quan hệ: `assets 1—N room_assets`, `room_assets 1—N maintenance_requests`.

### 6.5. Sơ đồ quan hệ dữ liệu (ERD — Mermaid)

Tham chiếu chéo giữa các service (`roomId`, `userId`, `studentId`) chỉ là **Long logic, không có FK vật lý** — thể hiện bằng dòng đứt nét `..>`:

```mermaid
erDiagram
    %% auth-service
    users ||--o{ refresh_tokens : "user_id"
    users ||--o{ notifications : "user_id"

    %% dorm-service
    buildings ||..o{ rooms : "building (String - KHONG FK)"
    rooms ||--o{ beds : "room_id (logic)"
    students ||--o{ registrations : "student_id"
    beds ||--o{ registrations : "bed_id"

    %% utility-service
    utility_metrics ||--o{ bills : "utility_metric_id"
    bills ||--o{ payments : "bill_id"

    %% asset-service
    assets ||--o{ room_assets : "asset_id"
    room_assets ||--o{ maintenance_requests : "room_asset_id"

    %% tham chieu cheo logic giua service
    students ||..o{ utility-service-payments : "payer_student_id"
    students ||..o{ asset-service-maintenance_requests : "reporter_student_id"
    rooms ||..o{ utility_bills : "room_id"
    rooms ||..o{ room_assets : "room_id"
```

### 6.6. Đồng bộ code ↔ database thực tế

- **Không kiểm tra được DB thực tế** (Docker daemon off, không port nào lắng nghe) → bảng so sánh trực tiếp không thực hiện được.
- Không tồn tại file migration trong repo, nên **không có nguồn schema thứ hai** → với `ddl-auto=update`, khi service chạy DB sẽ khớp 1-1 với các entity ở trên.
- Sai lệch đáng chú ý là **giữa schema trong code và hạ tầng docker-compose** (xem mục 4.3): auth & dorm dùng H2 (container MySQL 3307/3308 sẽ **trống rỗng** — Hibernate không tạo bảng nào trong đó), utility trỏ sai port 3306 vs 3309. Chỉ **asset_db (3310)** có config khớp compose.

---

## 7. Đánh giá Thiết kế Database (Gap Analysis)

> Đánh giá dựa trên 14 bảng thực tế trong code. Thang: ✅ đủ cơ bản / 🟡 có nhưng còn thiếu / ❌ chưa có.

| Nhóm nghiệp vụ | Đánh giá | Phân tích |
|---|---|---|
| **Tài khoản & Phân quyền** | ❌ Thiếu nhiều | `users` không có **password** (không thể đăng nhập), `role` là String tự do (enum `Role` chỉ có ADMIN/STUDENT — **thiếu Ban quản lý, Bảo vệ, Kỹ thuật**), không có bảng `permissions`, không có audit đăng nhập. `refresh_tokens` có sẵn nhưng chưa dùng |
| **Quản lý Sinh viên** | 🟡 Có khung, thiếu chi tiết | `students` có MSSV/lớp/khoa/SĐT/giới tính nhưng **thiếu**: ngày sinh, CCCD, địa chỉ quê, email phụ huynh, **người liên hệ khẩn cấp**, ảnh, lịch sử lưu trú (chỉ có trạng thái `stay_status` hiện tại, không có bảng lưu trú theo thời gian) |
| **Cơ sở vật chất** | 🟡 Cấu trúc ổn nhưng liên kết yếu | Có buildings/rooms/beds. Nhưng: `rooms.building` là **String không FK → buildings** (dữ liệu có thể không nhất quán); không có **loại phòng/room type & giá phòng theo loại**; `current_occupancy` là số liệu denormalized tự quản lý (dễ lệch — không có trigger/transaction đồng bộ); tài sản có `assets` + `room_assets` tạm ổn |
| **Đăng ký & Hợp đồng nội trú** | 🟡 | `registrations` có duyệt/từ chối/học kỳ nhưng **thiếu bảng `contracts` (hợp đồng)**: ngày vào/ngày hết hạn, gia hạn, **trả phòng/check-out**, giá thuê chốt. Không có **đợt đăng ký (registration campaign)** — chỉ có `semester` text tự do. Thiếu ràng buộc **một giường chỉ 1 sinh viên active** (trùng giường hiện chỉ chặn bởi logic code, không có unique constraint) |
| **Tài chính & Hóa đơn** | 🟡 | Chỉ `utility_bills` hoạt động — **thiếu tiền phòng (rent)** hoàn toàn; `bills` thiết kế đẹp (điện/nước old→new, due_date) nhưng chưa dùng; **2 bộ bảng song song gây trùng lặp** cần gộp; `payments` chưa dùng, chưa có **hồ sơ hoàn tiền/giảm trừ**, chưa có số tiền đã trả còn lại; `billing_month` là String — cần CHECK format `yyyy-MM` hoặc unique(room_id, billing_month) |
| **Sự cố & Sửa chữa** | 🟡 | `maintenance_requests` khá tốt (mô tả, ảnh, trạng thái, ghi chú kỹ thuật, thời điểm) nhưng **thiếu**: người được phân công xử lý (`assignee_id`), chi phí sửa/bồi thường, lịch sử chuyển trạng thái |
| **Nội quy, Vi phạm & Kỷ luật** | ❌ Chưa có gì | Không có bảng nào cho vi phạm, hình phạt, điểm rèn luyện |
| **Thông báo & An ninh** | 🟡 | `notifications` có entity nhưng chưa dùng và **thiếu targeting** (thông báo cho phòng/tòa/all) — chỉ có `user_id`; **hoàn toàn không có**: khách thăm, vào/ra, camera, khiếu nại/phản ánh |

### Kết luận: **Cần bổ sung nhiều** (chưa đủ cho MVP nghiệp vụ đầy đủ)

Trạng thái database hiện tại ≈ **khung xương**: phòng/giường/tài sản/điện-nước cơ bản đã có, nhưng **đăng nhập còn không thể chạy** (`users` thiếu password) và thiếu nguyên 2 nhóm nghiệp vụ lớn (kỷ luật, an ninh).

**Top ưu tiên cần bổ sung:**
1. `users.password_hash` (+ salt/bcrypt), `role` đổi sang enum đầy đủ (ADMIN, MANAGER, STAFF, GUARD, STUDENT) — **bắt buộc trước tiên**.
2. Bảng `contracts` (hợp đồng nội trú): `student_id`, `bed_id`, `start_date`, `end_date`, `monthly_rent`, `status`, gia hạn/trả phòng; unique constraint `(bed_id)` trên hợp đồng đang active.
3. Bảng `registration_periods` (đợt đăng ký) thay `semester` String tự do.
4. `rooms.building_id` FK → `buildings.id` (thay String); thêm **room type/giá phòng**.
5. Gộp 2 bộ bảng hóa đơn (`utility_bills` vs `bills`+`utility_metrics`): giữ một, thêm tiền phòng/rent + phí khác vào bill duy nhất; unique `(room_id, billing_month)`.
6. Bảng `violations` (vi phạm & kỷ luật): sinh viên, nội quy, mức phạt, điểm rèn luyện.
7. Bảng `visitors` / `access_logs` (khách & ra vào) và bảng `complaints` (khiếu nại).
8. Toàn hệ thống: bổ sung **audit `updated_at` + soft delete (`deleted_at`)** — hiện hầu hết bảng chỉ có `created_at`, và `DELETE` là xóa cứng; `maintenance_requests` thêm `assignee_id`, `repair_cost`, `compensation`; `students` thêm liên hệ khẩn cấp.

---

*Tài liệu này phản ánh đúng trạng thái mã nguồn tại thời điểm 2026-12-19.*
