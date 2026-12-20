<img width="1817" height="897" alt="Screenshot 2026-12-20 113607" src="https://github.com/user-attachments/assets/bb1ab713-ea0a-45d3-9a9d-d9e3d2711eec" />
<img width="1833" height="973" alt="Screenshot 2026-12-20 113459" src="https://github.com/user-attachments/assets/c2e59bb6-cb2f-442f-bb61-60a7b0a77084" />
<img width="1835" height="993" alt="Screenshot 2026-12-20 113430" src="https://github.com/user-attachments/assets/2443bba9-8638-4131-a2c1-0235fb1dade9" />
<img width="1842" height="883" alt="Screenshot 2026-12-20 113422" src="https://github.com/user-attachments/assets/a85be587-8450-4adb-a93e-78a14df332b6" />
# CampusConnect — College Management Portal

CampusConnect is a MERN college management application that brings campus events, notices, activities, and student registrations into one place. Students can browse and register for events; administrators can manage campus content and review students and registrations.

## Features

- Student registration and login with JWT authentication and hashed passwords.
- Role-aware student and admin dashboards and protected routes.
- Event browsing, registration, cancellation, and capacity enforcement.
- Admin CRUD for events, notices, and activities.
- Admin views for registered students and event attendees.
- MongoDB-backed persistence, request validation, and centralized API errors.
- Health endpoint reports the actual Mongoose connection state.

## Technologies

- MongoDB Community Server and Mongoose
- Node.js (ES modules) and Express 5
- React and Vite
- JWT (`jsonwebtoken`), `bcryptjs`, and `dotenv`
- Axios, React Router, and Lucide React
- PowerShell API smoke-test script

## Architecture

```text
CampusConnect/
├── client/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx                 # Student/admin views and route composition
│       ├── App.css
│       ├── index.css
│       ├── main.jsx
│       ├── assets/
│       ├── components/
│       │   └── ProtectedRoute.jsx
│       ├── context/                # AuthContext and auth hooks
│       └── lib/
│           └── api.js              # Axios API client and JWT handling
└── server/
    ├── .env.example
    ├── package.json
    ├── scripts/
    │   └── smoke-test.ps1
    ├── src/
    │   ├── config/db.js
    │   ├── controllers/
    │   ├── middleware/
    │   ├── models/                 # User, Event, Registration, Notice, Activity
    │   ├── routes/
    │   └── server.js
    └── utils/
        └── seedAdmin.js
```

MongoDB is the source of truth; the application does not replace persistence with mock data. Public registration always creates a student account. The initial administrator is created with the seed script.

## Setup

Requirements: Node.js 20.19+ (or 22.12+) and a running MongoDB Community Server accessible at `127.0.0.1:27017`. This project does not require MongoDB Atlas or another paid service.

Clone the public repository after it has been created:

```powershell
git clone https://github.com/T2Barve/CampusConnect.git
cd CampusConnect
```

Create the backend environment file without overwriting an existing one:

```powershell
cd C:\Users\ASUS\Desktop\CampusConnect\server
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

Set `MONGODB_URI=mongodb://127.0.0.1:27017/campusconnect`, a unique random `JWT_SECRET` of at least 32 characters, `PORT=5000`, `CLIENT_URL=http://localhost:5173`, and private admin seed values. Generate a JWT secret locally with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep `server/.env` private and out of Git. `.env.example` contains placeholders only.

## Run the application

Start MongoDB Community Server first. In one PowerShell terminal:

```powershell
cd C:\Users\ASUS\Desktop\CampusConnect\server
npm install
npm run dev
```

In a second server terminal, create the initial admin account once after configuring its values in `server/.env`:

```powershell
cd C:\Users\ASUS\Desktop\CampusConnect\server
npm run seed:admin
```

Start the frontend in another terminal:

```powershell
cd C:\Users\ASUS\Desktop\CampusConnect\client
npm install
npm run dev
```

Open `http://localhost:5173`. The client defaults to `http://localhost:5000/api`; the server allows the configured `CLIENT_URL`.

## API summary

Protected endpoints require `Authorization: Bearer <token>`; admin-only operations require the `admin` role.

| Route | Access | Purpose |
| --- | --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Public / authenticated | Student registration, login, and current user |
| `GET /api/events`, `GET /api/events/:id` | Public | Browse events |
| `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id` | Admin | Manage events |
| `POST /api/registrations`, `GET /api/registrations/my`, `PATCH /api/registrations/:id/cancel` | Student | Register, list own registrations, and cancel |
| `GET /api/registrations/event/:eventId`, `GET /api/registrations/students` | Admin | View event attendees and students |
| `GET /api/notices`, `POST /api/notices`, `PUT /api/notices/:id`, `DELETE /api/notices/:id` | Public read / admin write | Read and manage notices |
| `GET /api/activities`, `POST /api/activities`, `PUT /api/activities/:id`, `DELETE /api/activities/:id` | Public read / admin write | Read and manage activities |
| `GET /api/health` | Public | API health and Mongoose `readyState` |

## Testing

Frontend checks:

```powershell
cd C:\Users\ASUS\Desktop\CampusConnect\client
npm run lint
npm run build
```

With MongoDB and the API running, provide the admin credentials to the smoke test through the current PowerShell session, then run it from the repository root:

```powershell
$env:SMOKE_ADMIN_EMAIL = Read-Host "Admin email"
$securePassword = Read-Host "Admin password" -AsSecureString
$env:SMOKE_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password
cd C:\Users\ASUS\Desktop\CampusConnect
try {
    .\server\scripts\smoke-test.ps1
} finally {
    Remove-Item Env:SMOKE_ADMIN_EMAIL, Env:SMOKE_ADMIN_PASSWORD -ErrorAction SilentlyContinue
}
```

The script covers authentication, role checks, capacity, duplicate registration, and event/notice/activity operations. It leaves two uniquely named smoke-test student accounts in MongoDB.

## Screenshots and demonstration

Real screenshots or a demonstration recording have not been added yet. Add them only after manually verifying the running application; do not treat these placeholders as evidence.

- Login and registration: **TODO — add verified screenshot**
- Student dashboard and event registration: **TODO — add verified screenshot**
- Admin content management: **TODO — add verified screenshot**
- Demonstration link: **TODO — add after recording and publishing**

## AI development experience — Code0

The developer reports using the Code0 VS Code Extension for the four activities below. The independent checks listed here describe what was verified in the repository; they are not claims that database-dependent workflows passed. Code0 transcripts or screenshots are not included yet.

1. **Architecture & Schema Review**
   - **How Code0 helped:** Reviewed the client/server separation, API organization, and MongoDB domain model structure.
   - **Independently verified:** Inspected the actual `client/src/` and `server/src/` structure, Mongoose model files, and the unique `{ event, student }` registration index.
   - **Outcome:** The documented architecture matches the implemented MERN layout and core entities.

2. **Auth & Role Middleware**
   - **How Code0 helped:** Assisted with reviewing the student registration, JWT authentication, and role-based route protection flow.
   - **Independently verified:** Checked that public registration sets `role: 'student'`, bearer tokens are verified in auth middleware, and registration routes apply student/admin role guards.
   - **Outcome:** The source enforces the intended public-student and role-protected API behavior; live database-backed auth testing remains pending.

3. **DB & Admin Seeding**
   - **How Code0 helped:** Assisted with reviewing MongoDB connection configuration and the initial admin seed workflow.
   - **Independently verified:** Confirmed `strictQuery` is enabled, the DB helper requires `MONGODB_URI`, the seed script validates its inputs and rejects an existing non-admin account using the same email, and `.env.example` contains placeholders.
   - **Outcome:** Source-level setup checks are consistent. A live MongoDB connection and seed execution have not been verified on this machine.

4. **Debugging Auth / `smoke-test.ps1` Assertion**
   - **How Code0 helped:** Assisted in tracing the smoke-test status assertion around authentication.
   - **Independently verified:** `Assert-Status` infers successful POST responses as HTTP 201, but `POST /api/auth/login` returns HTTP 200 and the test expects 200.
   - **Outcome:** The assertion mismatch is documented below; the database-dependent smoke test has not been run successfully.

## Known limitations

- **Smoke-test assertion quirk:** `Assert-Status` assumes a successful POST returns 201, while `POST /api/auth/login` returns 200. This can make the smoke test fail at login; the helper should preserve the actual response status.
- Event search/filtering, pagination, password reset, email verification, refresh tokens, and multi-factor authentication are not included.
- Event capacity uses an atomic counter; multi-document transactions are not implemented.
- The smoke test leaves its two student test accounts in the database.
- On the machine used for this README update, MongoDB is not installed/running, so the API health check, admin seed, and database-backed smoke test have not been verified. The frontend lint/build and backend JavaScript syntax checks passed.
