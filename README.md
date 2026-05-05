# MedixPro - Advanced Medical Clinic Management System

Production-style full-stack platform for clinic operations.

## Architecture
- `backend/src/MedixPro.Domain`: entities, enums
- `backend/src/MedixPro.Application`: service contracts and business services
- `backend/src/MedixPro.Infrastructure`: EF Core SQL Server persistence + JWT
- `backend/src/MedixPro.API`: controllers, middleware, Swagger
- `frontend`: React + Vite + Tailwind + Redux Toolkit

## Features Implemented
- JWT auth (access + refresh)
- RBAC (Admin, Doctor, Receptionist, Patient)
- Patient management
- Doctor listing
- Appointments with conflict detection
- Billing/invoice APIs
- Dashboard analytics with chart data
- Medical report upload/download module
- Virus scanning abstraction (ClamAV TCP or disabled mode)
- Reusable pagination/filter/sort contracts (`PagedQuery`, `PagedResult`)
- Centralized audit logging for mutating API calls
- Global exception middleware and Serilog logging

## Run Backend
```bash
cd backend/src/MedixPro.API
dotnet restore
dotnet run
```
Swagger: https://localhost:7214/swagger

## Run Frontend
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173

## Database
Use SQL Server and run scripts in `backend/database`.
Then configure `ConnectionStrings:DefaultConnection` in `backend/src/MedixPro.API/appsettings.json`.

### Upload + Scan Configuration
`backend/src/MedixPro.API/appsettings.json` includes:
- `MedicalReports`: storage root, extension allowlist, max file size
- `VirusScan`: `Mode=None` (dev) or `Mode=ClamAvTcp` for production clamd

### New APIs
- `POST /api/medicalreports/upload` (multipart/form-data)
- `GET /api/medicalreports`
- `GET /api/medicalreports/{id}/download`
- `GET /api/auditlogs` (Admin)

## Trello Workflow
Backlog -> In Progress -> Review -> Done
