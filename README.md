# CivicConnect – Government & Public Services Demonstration Platform

> **Demonstration Disclaimer:** CivicConnect is a software demonstration platform simulating government service applications, department workflows, and municipal grievance reporting. It is **not** an official government website and does not transmit legal requests to actual government agencies.

## Project Structure

- `backend/` — Spring Boot 3.4.3, Java 17, Spring Security JWT, Spring Data JPA, Flyway (`V1__civicconnect_gov_schema.sql`, `V2__seed_departments_and_services.sql`), Swagger/OpenAPI.
- `frontend/` — React 18, TypeScript, Vite, Tailwind CSS (`#315B43`, `#DDEBDD`, `#FFFFFF`, `#F8F8F2`, `#26352B`), Framer Motion, Recharts, Leaflet/OpenStreetMap.
- `setup.bat`, `start.bat`, `stop.bat`, `status.bat`, `.env.example`, `docker-compose.yml`.

## Database Setup (MySQL 8)

1. Copy `.env.example` to `.env` and set `DB_PASSWORD` for MySQL 8 (or start `docker compose up -d mysql`).
2. Flyway automatically creates all 20 normalized tables (`roles`, `users`, `citizen_profiles`, `departments`, `services`, `service_form_fields`, `service_applications`, `application_documents`, `application_status_history`, `civic_complaints`, `complaint_images`, `complaint_assignments`, `complaint_status_history`, `announcements`, `notifications`, `feedback`, `uploaded_files`, `contact_messages`, `admin_audit_logs`, `refresh_tokens`, `password_reset_tokens`) on first startup.
3. For zero-MySQL evaluation, set `SPRING_PROFILES_ACTIVE=local` in `.env` (file-backed H2 in MySQL mode).

## Demo Credentials (Dev/Local/Test Profiles)

- **Citizen Portal (`/login`)**: `citizen@civicconnect.demo` / `CitizenGov@2026`
- **Government Admin Portal (`/admin/login`)**: `admin@civicconnect.demo` / `AdminGov@2026` (configured via `CIVIC_ADMIN_EMAIL` / `CIVIC_ADMIN_PASSWORD`)

## Windows 11 CMD Startup

```cmd
setup.bat
start.bat
status.bat
stop.bat
```

## URLs

- Frontend: http://localhost:5173
- Backend Health: http://localhost:8080/api/v1/health
- Swagger UI: http://localhost:8080/swagger-ui/index.html
