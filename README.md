# CampusFix — Full-Stack Issue Tracker

CampusFix is a full-stack university facilities issue-and-request tracker built with **Spring Boot 3.5** (Java 21 target), **React 19 + Vite**, and a relational database (**H2 file mode** by default for zero-config startup, plus full **PostgreSQL** support and schema script).

---

## Features Implemented

### Core Requirements
- **REST API** to create, list, fetch by id, update status, and delete issues (`id`, `title`, `description`, `category`, `priority`, `status`, `createdAt`).
- **Strict server-side validation & error handling**:
  - Blank or over-length `title` (>120 chars), blank `category`, or over-length `description` return **HTTP 400** with a structured JSON error body (`timestamp`, `status`, `error`, `message`, `path`, `fieldErrors`).
  - Unknown enum values for `priority` or `status` (in request bodies or query parameters) return **HTTP 400** listing allowed values.
  - Missing `id` requests return **HTTP 404** instead of `500`.
- **React Frontend**:
  - Issue list view with status and category filters.
  - Create issue form that calls the API and refreshes the list without a full page reload.
  - Inline status updates and delete action.
  - Visible loading spinner, error alert (including server validation messages), and **submit button disabled while a request is in flight**.
  - Graceful **empty-list / zero-item state** (distinguishing between zero issues in the database vs. zero filter matches with a Clear Filters button).
- **Local Relational Persistence**:
  - Defaults to **H2 file mode** (`./backend/data/campusfixdb.mv.db`), creating tables and seeding 8 sample issues automatically on first startup.
  - Includes a **PostgreSQL profile** and [`db/schema-postgres.sql`](db/schema-postgres.sql) schema + seed script.
- **Automated Tests**:
  - Backend: service unit tests (`IssueServiceTest`), MockMvc controller tests (`IssueControllerTest`), and full Spring context integration test (`IssueIntegrationTest`) including empty-list checks.
  - Frontend: Vitest + React Testing Library tests for `IssueForm` validation/in-flight behavior and `App` empty state.

### Bonus Features
- Pagination and sorting via query parameters (`page`, `size`, `sortBy`, `sortDir`) with a `sortBy` allowlist.
- Case-insensitive keyword search (`q`) on `title` and `description`.
- OpenAPI / Swagger UI documentation (`/swagger-ui.html`).
- `Dockerfile`s (backend & frontend) and `docker-compose.yml` (PostgreSQL + backend + frontend).
- Optimistic UI status updates with rollback and toast notifications (`aria-live="polite"`).
- HTTP request logging filter (`METHOD PATH -> STATUS (DURATION ms)`).
- Accessibility basics: labelled inputs, keyboard-reachable controls, and visible `:focus-visible` states.
- CSV export of the current filtered issue list.

---

## Prerequisites

- **Java 21+** (verified on OpenJDK 25 targeting Java 21)
- **Apache Maven 3.9+**
- **Node.js 20+** and **npm 10+**
- *(Optional)* Docker & Docker Compose for running with PostgreSQL

---

## Quick Start (Local — H2 File Mode, Zero Setup)

### 1. Start the Backend

```bash
cd backend
mvn spring-boot:run
```

- API base URL: `http://localhost:8080/api/issues`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- H2 Console: `http://localhost:8080/h2-console`
  - JDBC URL: `jdbc:h2:file:./data/campusfixdb;AUTO_SERVER=TRUE`
  - Username: `sa` | Password: *(empty)*

Data persists across restarts in `backend/data/campusfixdb.mv.db`.

### 2. Start the Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:8080`.

---

## Running with PostgreSQL

### Option A: Docker Compose (Recommended)

```bash
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080/api/issues`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- PostgreSQL: `localhost:5432` (`campusfix` / `campusfix`)

### Option B: Local PostgreSQL Instance

1. Create the database and load the schema + seed data:
   ```bash
   psql -U postgres -c "CREATE DATABASE campusfix;"
   psql -U postgres -c "CREATE USER campusfix WITH PASSWORD 'campusfix';"
   psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE campusfix TO campusfix;"
   psql -U campusfix -d campusfix -f db/schema-postgres.sql
   ```
2. Run the backend with the `postgres` profile:
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=postgres
   ```

Environment variables supported by `application-postgres.properties`: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`.

---

## API Endpoints

| Method | Path | Description | Status Codes |
| ------ | ---- | ----------- | ------------ |
| `POST` | `/api/issues` | Create a new issue (defaults status to `OPEN`) | `201`, `400` |
| `GET` | `/api/issues` | List issues (`status`, `category`, `q`, `page`, `size`, `sortBy`, `sortDir`) | `200`, `400` |
| `GET` | `/api/issues/categories` | List distinct issue categories | `200` |
| `GET` | `/api/issues/{id}` | Fetch a single issue by ID | `200`, `400`, `404` |
| `PATCH` | `/api/issues/{id}/status` | Update issue status (`OPEN`, `IN_PROGRESS`, `RESOLVED`) | `200`, `400`, `404` |
| `DELETE` | `/api/issues/{id}` | Delete an issue by ID | `204`, `400`, `404` |

### Error Response Format

```json
{
  "timestamp": "2026-12-28T12:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Title is required",
  "path": "/api/issues",
  "fieldErrors": {
    "title": "Title is required"
  }
}
```

---

## Running Tests

### Backend Tests (single command)

```bash
cd backend && mvn test
```

Runs:
- `IssueServiceTest` (8 unit tests)
- `IssueControllerTest` (9 MockMvc tests)
- `IssueIntegrationTest` (full create -> fetch -> search -> empty filter -> status update -> delete flow)

### Frontend Tests & Build

```bash
cd frontend && npm test
cd frontend && npm run build
```

---

## Repository Layout

```text
campus-fix/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/campusfix/
│       │   ├── config/          # CORS, OpenAPI, DataInitializer, RequestLoggingFilter
│       │   ├── controller/      # IssueController
│       │   ├── dto/             # Request/Response/Error records
│       │   ├── exception/       # GlobalExceptionHandler, ResourceNotFoundException
│       │   ├── model/           # Issue entity, Priority & Status enums
│       │   ├── repository/      # IssueRepository (JPA + Specifications)
│       │   └── service/         # IssueService
│       ├── main/resources/      # application.properties, application-postgres.properties
│       └── test/                # Unit, MockMvc, and Integration tests
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.js
│   └── src/
│       ├── api/                 # Fetch client + ApiError parsing
│       ├── components/          # IssueForm, FilterBar, IssueCard, Toast
│       ├── utils/               # CSV export helper
│       ├── App.jsx
│       └── styles.css
├── db/
│   └── schema-postgres.sql      # PostgreSQL schema & idempotent seed script
├── docker-compose.yml
└── README.md
```

---

## Design Decisions & Known Limitations

### Design Decisions
- **H2 file mode default + PostgreSQL profile**: Reviewers can clone and run with zero external database setup while still having a production-ready PostgreSQL configuration and SQL schema script.
- **Explicit Java (no Lombok)**: Avoids annotation-processor friction across JDK versions (including JDK 25) and keeps entities/DTOs immediately readable during code walkthroughs.
- **Java records for DTOs**: Immutable request/response contracts with clear separation from the JPA entity.
- **Mockito subclass MockMaker in tests**: Configured via `src/test/resources/mockito-extensions/org.mockito.plugins.MockMaker` so `mvn test` runs cleanly on JDK 21–25 without dynamic agent attachment issues.
- **Allowlisted `sortBy` fields**: Prevents exposing arbitrary entity fields or throwing `500` on invalid sort query parameters.

### Known Limitations
- **No authentication / authorization**: Built as an open internal facilities desk prototype; production use would add Spring Security / JWT and role-based access (reporter vs. technician).
- **CSV export scope**: Exports the currently loaded/filtered page of issues rather than fetching all pages from the server.
- **Single status transition model**: Any status can transition to any other status (`OPEN` ↔ `IN_PROGRESS` ↔ `RESOLVED`) to keep triage flexible.
- **No file/photo attachments**: Issues support text details only.
# campus-fix
