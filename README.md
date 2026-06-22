# MediFlow AI

**AI-assisted clinical documentation and healthcare workflow platform**

MediFlow AI is a full-stack platform where doctors manage appointments, patient records, prescriptions, and clinical notes while patients track visits and receive plain-language explanations of doctor-entered prescriptions. AI is intentionally limited to documentation assistance and patient communication.

> MediFlow AI is not an AI diagnosis application. It does not diagnose conditions, choose treatment, or provide independent medical advice.

## Features

- JWT authentication with bcrypt password hashing
- Doctor, patient, and admin role-based access control
- Doctor-managed patient records and clinical context
- Appointment booking, confirmation, rescheduling, completion, and cancellation
- Doctor-authored clinical notes
- Gemini or OpenAI structured clinical note summaries
- Patient-friendly explanations of doctor-entered prescriptions
- Persistent AI outputs with provider/model metadata
- Audit events for authentication and important healthcare workflows
- Swagger/OpenAPI documentation and Postman collection
- Jest and Supertest API tests with mocked database and AI providers
- Docker Compose stack for frontend, backend, and PostgreSQL
- Vercel frontend and Render/Railway-ready backend configuration

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React.js, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| AI | Gemini API or OpenAI API |
| Testing | Jest, Supertest |
| API documentation | Swagger/OpenAPI, Postman |
| Deployment | Docker Compose, Vercel, Render/Railway |

## Architecture

```mermaid
flowchart LR
    U[Doctor / Patient / Admin] --> F[React + TypeScript frontend]
    F -->|JWT REST requests| E[Node.js + Express API]
    E --> R[Authentication and RBAC]
    E --> M[Healthcare workflow modules]
    M --> P[Prisma ORM]
    P --> D[(PostgreSQL)]
    M --> A[AI service boundary]
    A --> G[Gemini API]
    A --> O[OpenAI API]
    M --> L[Audit logging]
    L --> D
```

The AI service boundary accepts only doctor-entered documentation or prescription data, uses constrained prompts, validates JSON output, attaches mandatory disclaimers, and persists generated content for review.

## Database schema

```mermaid
erDiagram
    USER ||--o| DOCTOR : has
    USER ||--o| PATIENT : has
    USER ||--o{ AUDIT_LOG : creates
    DOCTOR ||--o{ APPOINTMENT : receives
    PATIENT ||--o{ APPOINTMENT : books
    DOCTOR ||--o{ CLINICAL_NOTE : authors
    PATIENT ||--o{ CLINICAL_NOTE : has
    CLINICAL_NOTE ||--o| AI_SUMMARY : generates
    DOCTOR ||--o{ PRESCRIPTION : authors
    PATIENT ||--o{ PRESCRIPTION : receives
```

Main tables: `users`, `doctors`, `patients`, `appointments`, `clinical_notes`, `prescriptions`, `ai_summaries`, and `audit_logs`.

## Role permissions

| Capability | Doctor | Patient | Admin |
| --- | :---: | :---: | :---: |
| Create and view assigned patient records | Yes | Own record only | View |
| Book appointments | Yes | Yes | — |
| Confirm/reschedule/complete appointments | Yes | — | Yes |
| Cancel own appointment | — | Yes | Yes |
| Author clinical notes and prescriptions | Yes | — | — |
| View clinical notes/prescriptions | Assigned patients | Own only | Yes |
| Generate AI documentation summary | Yes | — | Yes |
| View audit logs | — | — | Yes |

## API documentation

After starting the backend:

- Swagger UI: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)
- OpenAPI JSON: [http://localhost:4000/api/docs.json](http://localhost:4000/api/docs.json)
- Postman collection: [`docs/postman/MediFlow-AI.postman_collection.json`](docs/postman/MediFlow-AI.postman_collection.json)

Important endpoints:

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
POST   /api/patients
GET    /api/patients
GET    /api/patients/:id
PUT    /api/patients/:id
POST   /api/appointments
GET    /api/appointments
PATCH  /api/appointments/:id/status
POST   /api/clinical-notes
GET    /api/clinical-notes/patient/:patientId
POST   /api/clinical-notes/:id/generate-summary
POST   /api/prescriptions
GET    /api/prescriptions/patient/:patientId
POST   /api/prescriptions/:id/explain
GET    /api/audit-logs
```

## AI Safety Note

MediFlow AI uses AI only for documentation assistance and patient-friendly explanation of doctor-entered information. It does not provide diagnosis, treatment decisions, or independent medical advice.

Every clinical summary includes:

> AI output is for documentation support only and does not replace doctor judgment.

The clinical-note prompt forbids diagnosis, medication recommendations, and invented facts. The prescription prompt forbids changing dosage, adding medicine, or giving independent medical advice.

## Local setup

Requirements:

- Node.js 22+
- PostgreSQL 16+
- npm

### 1. Configure the backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

Update `DATABASE_URL` and `JWT_SECRET` in `backend/.env`. Keep `AI_MOCK_MODE=true` for a deterministic local demo without an external AI key. To use a provider:

```env
AI_MOCK_MODE=false
AI_PROVIDER=gemini
GEMINI_API_KEY=your-key
```

or:

```env
AI_MOCK_MODE=false
AI_PROVIDER=openai
OPENAI_API_KEY=your-key
```

### 2. Start the frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Demo accounts

After running the seed script, all demo accounts use password `Demo123!`.

| Role | Email |
| --- | --- |
| Doctor | `doctor@mediflow.dev` |
| Patient | `patient@mediflow.dev` |
| Admin | `admin@mediflow.dev` |

## Docker Compose

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: [http://localhost:4000](http://localhost:4000)
- Swagger: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

For anything beyond a local demo, replace the default JWT secret and PostgreSQL password.

## Testing

```bash
cd backend
npm test
```

The test suite covers:

- Auth registration and login
- Unauthorized route protection
- Doctor creates a patient
- Patient books an appointment
- Doctor confirms an appointment
- Doctor creates a clinical note
- Mocked AI summary endpoint
- Mocked prescription explanation endpoint

Tests do not call Gemini or OpenAI.

## Deployment

### Frontend — Vercel

Set the root directory to `frontend` and configure:

```env
VITE_API_URL=https://your-api.example.com/api
```

### Backend — Render

The included [`render.yaml`](render.yaml) provisions the Node service and PostgreSQL database. Configure `FRONTEND_URL`, the selected AI provider key, and set `AI_MOCK_MODE=false`.

Railway can use the same backend start command:

```text
npx prisma migrate deploy && npm start
```

## Screenshots

Capture-ready views are implemented for:

- Doctor dashboard
- Patient dashboard
- Appointment management
- Clinical notes and AI summary review
- Prescription explanation
- Admin audit log

Screenshot file checklist: [`docs/screenshots/README.md`](docs/screenshots/README.md)

> Deployment screenshots should be added after the target database and public URLs are configured, so the README shows the real running build rather than mock images.

## Demo video

Recommended walkthrough:

1. Sign in as a patient and book an appointment.
2. Sign in as a doctor and confirm it.
3. Create a clinical note and generate a structured summary.
4. Create a prescription and generate its patient-friendly explanation.
5. Sign in as admin and show the audit trail.

Demo video URL: _add the deployed walkthrough link here after recording._

## Project structure

```text
backend/
  prisma/
    schema.prisma
    seed.js
  src/
    app.js
    server.js
    config/
    middleware/
    modules/
      auth/
      users/
      doctors/
      patients/
      appointments/
      clinical-notes/
      prescriptions/
      ai/
      audit/
    tests/
frontend/
  src/
    components/
    context/
    lib/
    pages/
docs/
  postman/
  screenshots/
docker-compose.yml
render.yaml
```

## Resume bullets

**MediFlow AI — AI Healthcare Workflow Platform**  
React.js, Node.js, Express.js, PostgreSQL, Prisma, JWT, Gemini API, Docker

- Built a full-stack healthcare workflow platform with doctor/patient authentication, appointment scheduling, patient records, clinical notes, prescriptions, and role-based dashboards using React.js, Node.js, and PostgreSQL.
- Integrated AI-assisted clinical documentation features that convert doctor-entered notes into structured summaries, follow-up questions, and patient-friendly prescription explanations with safety disclaimers.
- Designed REST APIs, Prisma data models, JWT-based RBAC, audit logging, Swagger/Postman documentation, and Jest/Supertest API tests; containerized the backend, frontend, and PostgreSQL database with Docker Compose.

## License

[MIT](LICENSE)
