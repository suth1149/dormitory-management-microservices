# Dormitory Management Microservices

Backend hệ thống quản lý ký túc xá theo kiến trúc Microservices (Spring Boot + Spring Data JPA + MySQL + Docker Compose).

## 1. Tổng quan các service

| Service | Port | MySQL Host Port | Database | Soft Delete | Tích hợp liên dịch vụ |
| :--- | :---: | :---: | :--- | :---: | :--- |
| **`auth-service`** | `8081` | `3307` | `auth_db` | `User` (`deleted`, `deletedAt`) | Spring Security + JWT (`register`/`login`/`refresh`/`logout`) |
| **`dorm-service`** | `8082` | `3308` | `dorm_db` | `Room`, `Bed` (`deleted`, `deletedAt`) | Provider `GET /api/rooms/{id}` |
| **`utility-service`** | `8083` | `3309` | `utility_db` | `UtilityBill` (`deleted`, `deletedAt`) | Gọi `dorm-service` qua `RestClient` khi `create`/`update` hóa đơn |
| **`asset-service`** | `8084` | `3310` | `asset_db` | `Asset` (`deleted`, `deletedAt`) | Có sẵn `DormServiceClient` (`dorm.service.url=http://localhost:8082`) |

> **Lưu ý hạ tầng:** `docker-compose.yml` cung cấp thêm **Redis** (`6379`) và **RabbitMQ** (`5672` / UI `15672`).  
> **Eureka Server/Client:** Hạng mục **tùy chọn / giai đoạn cuối** theo rubric Lab, chưa bật trong cấu hình hiện tại.

## 2. Hướng dẫn chạy local

### Bước 1: Khởi động hạ tầng Docker
```powershell
docker compose up -d
```

### Bước 2: Chạy từng service
```powershell
.\auth-service\mvnw.cmd -f auth-service\pom.xml spring-boot:run
.\dorm-service\mvnw.cmd -f dorm-service\pom.xml spring-boot:run
.\utility-service\mvnw.cmd -f utility-service\pom.xml spring-boot:run
.\asset-service\mvnw.cmd -f asset-service\pom.xml spring-boot:run
```

Tất cả container MySQL dùng tài khoản mặc định: `root` / `root`.

## 3. Các API chính

### `auth-service` (`http://localhost:8081`)
- `POST /api/auth/register` — Đăng ký tài khoản (mã hóa BCrypt, mặc định `STUDENT` nếu không truyền `role`).
- `POST /api/auth/login` — Đăng nhập, trả `accessToken` + `refreshToken`.
- `POST /api/auth/refresh` — Cấp lại `accessToken` từ `refreshToken` hợp lệ.
- `POST /api/auth/logout` — Thu hồi `refreshToken`.
- `GET/POST/PUT/DELETE /api/users` & `PATCH /api/users/{id}/restore` — Yêu cầu Bearer token (`ADMIN` cho `DELETE` và `restore`).

### `dorm-service` (`http://localhost:8082`)
- `GET/POST/PUT/DELETE /api/rooms` & `PATCH /api/rooms/{id}/restore`
- `GET/POST/PUT/DELETE /api/beds` & `PATCH /api/beds/{id}/restore`

### `utility-service` (`http://localhost:8083`)
- `GET/POST/PUT/DELETE /api/utility-bills` & `PATCH /api/utility-bills/{id}/restore`
  - Tự động gọi `GET /api/rooms/{roomId}` bên `dorm-service` khi tạo mới hoặc đổi `roomId` lúc cập nhật (`404` nếu phòng không tồn tại/đã xóa mềm, `503` nếu `dorm-service` ngừng hoạt động, `502` nếu lỗi upstream).

### `asset-service` (`http://localhost:8084`)
- `GET/POST/PUT/DELETE /api/assets` & `PATCH /api/assets/{id}/restore`
