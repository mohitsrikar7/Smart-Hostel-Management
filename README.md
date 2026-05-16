# Smart Hostel Management System

Smart Hostel Management System is a premium hostel operations platform with a polished HTML/CSS/JavaScript frontend, a C# ASP.NET Core backend, and a normalized MySQL database. The application covers authentication, student onboarding, room allocation, complaints, fees, mess attendance, warden management, and reporting.

## Tech Stack

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: C# with ASP.NET Core Web API
- Database: MySQL

## Project Structure

```text
smart-hostel-management-system/
├── frontend/
│   ├── assets/
│   ├── css/
│   ├── html/
│   └── js/
├── backend/
│   ├── SmartHostel.Api/
│   │   ├── Controllers/
│   │   ├── Contracts/
│   │   ├── Infrastructure/
│   │   ├── Models/
│   │   ├── Properties/
│   │   ├── Services/
│   │   ├── Program.cs
│   │   ├── SmartHostel.Api.csproj
│   │   ├── SmartHostel.Api.http
│   │   └── appsettings.json
│   └── legacy-c/
│       └── previous C backend implementation
├── database/
│   ├── crud_queries.sql
│   ├── sample_data.sql
│   └── schema.sql
└── README.md
```

## Frontend Highlights

- Premium glassmorphism design with gradients, floating cards, and responsive layouts
- Separate landing, admin dashboard, and student portal experiences
- Animated stats, room indicators, filters, modals, and toast notifications
- Dark and light theme switching

## Backend Architecture

The new backend is implemented as an ASP.NET Core Web API in `backend/SmartHostel.Api`.

### Main Layers

- `Controllers/`
  HTTP endpoints for auth, students, rooms, complaints, payments, wardens, mess attendance, and dashboard analytics
- `Contracts/`
  Request and response DTOs used by the API
- `Infrastructure/`
  MySQL connection factory, configuration types, middleware, and data-reader helpers
- `Models/`
  Domain models used across the service layer
- `Services/`
  Business logic and MySQL data access using `MySqlConnector`

### Implemented API Areas

- Authentication
  Admin login and student login
- Students
  Create, list, fetch by ID, update status, delete
- Rooms
  List all rooms, list available rooms, allocate room with transaction handling
- Complaints
  Create, list, update status
- Payments
  List, upsert, generate receipt data
- Mess Attendance
  Mark attendance and fetch attendance by date
- Wardens
  Create, list, deactivate
- Dashboard / Reports
  Overview counters, room utilization, complaint statistics, fee summary

## Database Design

The MySQL schema in `database/schema.sql` is unchanged and remains the source of truth for:

- `admins`
- `wardens`
- `rooms`
- `students`
- `complaints`
- `payments`
- `mess_attendance`

### Relationship Overview

```text
admins (1) -----------< complaints >----------- (1) students
wardens (1) ----------< rooms >---------------- (0..n) students
students (1) ---------< payments
students (1) ---------< mess_attendance
```

## API / Data Flow

1. The frontend captures user actions such as login, registration, complaint submission, fee updates, and room allocation.
2. The frontend can call the ASP.NET Core API through `fetch()` or another HTTP client.
3. Controllers validate incoming models and delegate to services.
4. Services execute business logic and MySQL queries through the connection factory.
5. The database enforces relationships, constraints, and consistency.
6. JSON responses are returned to the frontend for rendering.

Current note: the frontend still uses seeded client-side demo data. The C# API is ready to replace that with live HTTP requests.

## Setup Guide

### 1. Database Setup

Install MySQL Server 8.x and load the schema and sample data:

```sql
SOURCE database/schema.sql;
SOURCE database/sample_data.sql;
```

The backend expects the database name:

```text
smart_hostel_db
```

### 2. .NET SDK Requirement

Install the .NET 8 SDK, not just the runtime.

Required because this workspace currently has the runtime but no SDK:

```text
.NET SDKs installed: No SDKs were found.
```

### 3. Backend Package Requirement

The API project uses:

- `MySqlConnector`

Restore packages after installing the SDK:

```powershell
cd backend\SmartHostel.Api
dotnet restore
```

### 4. Configure the Connection String

Update [appsettings.json](</c:/Users/Forus/OneDrive/Desktop/HTML 5/smart-hostel-management-system/backend/SmartHostel.Api/appsettings.json:1>) if your MySQL host, port, username, password, or database name differ.

## How to Run the Frontend

Serve the frontend folder:

```powershell
cd frontend
python -m http.server 8080
```

Open:

```text
http://127.0.0.1:8080/html/index.html
```

## How to Run the C# Backend

```powershell
cd backend\SmartHostel.Api
dotnet restore
dotnet run
```

Default development URL from `launchSettings.json`:

```text
http://localhost:5092
```

## Example API Endpoints

- `POST /api/auth/admin/login`
- `POST /api/auth/student/login`
- `GET /api/students`
- `POST /api/students`
- `GET /api/rooms`
- `GET /api/rooms/available`
- `POST /api/rooms/allocate`
- `GET /api/complaints`
- `POST /api/complaints`
- `PATCH /api/complaints/{complaintId}/status`
- `GET /api/payments`
- `POST /api/payments`
- `GET /api/payments/{paymentId}/receipt`
- `GET /api/dashboard/overview`

You can also use [SmartHostel.Api.http](</c:/Users/Forus/OneDrive/Desktop/HTML 5/smart-hostel-management-system/backend/SmartHostel.Api/SmartHostel.Api.http:1>) for quick request testing.

## Sample Login Credentials

### Admin Accounts

- Email: `admin@smarthostel.com` | Password: `Admin@123`
- Email: `finance@smarthostel.com` | Password: `Finance@123`
- Email: `ops@smarthostel.com` | Password: `Ops@123`

### Student Account

- Enrollment No: `SHM-2026-041` | Password: `Student@123`

## Legacy Backend

The original C backend has been preserved in:

[backend/legacy-c](</c:/Users/Forus/OneDrive/Desktop/HTML 5/smart-hostel-management-system/backend/legacy-c>)

This keeps the migration reversible while making C# the primary backend going forward.

## Future Enhancements

- Connect the frontend pages to the live ASP.NET Core API
- Add JWT-based authentication and role-based authorization
- Add Swagger/OpenAPI once package restore is available
- Add PDF receipt export
- Add background jobs for reminders and notifications
- Add analytics charts backed by live API data

## Important Environment Note

The backend conversion is complete at the source-code level, but this machine cannot compile or run the new API yet because the .NET SDK is not installed in the current workspace. Install the SDK first, then run `dotnet restore` and `dotnet run`.
