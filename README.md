<div align="center">

# EduVerse AI

**University ERP and Academic Management Platform**

A centralized digital workspace for students, faculty, and academic administrators.

[Live Application](https://eduverse-frontend-production.up.railway.app)

</div>

---

## About the Project

EduVerse AI is a full-stack web application developed to simplify the academic and administrative workflows of a university. It brings attendance, coursework, academic resources, performance monitoring, and institutional communication together in a unified platform.

The system provides role-specific interfaces for students, faculty members, and academic administration, with a MySQL-backed architecture that supports structured data management and authorized access to academic information.

## Key Features

| Student Portal | Faculty Portal | Administration |
| --- | --- | --- |
| Student dashboard and profile | Faculty dashboard and profile | Academic registry management |
| Attendance and academic records | Class and attendance management | Student and faculty records |
| Coursework and assignment tracking | Coursework and grade management | Account access management |
| Study planning and progress tracking | Academic performance monitoring | Digital library administration |
| Digital library and resources | Learning resource publication | Academic notices and communication |
| Campus events and notifications | Notices and campus events | Institutional data organization |

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, JavaScript, HTTP/REST APIs |
| Database | MySQL, mysql2 |
| Authentication | Scrypt password hashing, bearer-token sessions |
| Deployment | Railway |
| Version control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    S[Student Portal] --> F[React Frontend]
    T[Faculty Portal] --> F
    A[Administration Portal] --> F
    F -->|HTTPS / JSON| B[Node.js ERP API]
    B --> C[Authentication and Access Control]
    B --> M[Academic Management Modules]
    C --> D[(MySQL Database)]
    M --> D
```

The frontend communicates with the ERP API using HTTP requests. The backend processes authentication, role-specific operations, and academic workflows, while MySQL stores relational data. The deployed frontend, ERP backend, and database run as separate services on Railway.

## Project Structure

```text
EduVerse-AI/
├── frontend/
│   ├── src/
│   └── package.json
├── backend/
│   ├── erp.cjs                 # ERP API entry point
│   ├── db.js                   # MySQL connection pool
│   ├── registry.cjs            # Academic registry
│   ├── coursework.cjs          # Coursework and assignments
│   ├── library.cjs             # Digital library
│   ├── studyPlan.cjs           # Study planning
│   ├── progress.cjs            # Academic progress
│   ├── notices.cjs             # Notifications and notices
│   ├── campusEvents.cjs        # Campus events
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 22 or a compatible newer version
- npm
- MySQL with the application's compatible database schema
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mishtigupta129-commits/-EduVerse-AI.git EduVerse-AI
cd EduVerse-AI
```

### 2. Configure the backend

Create a local `.env` file inside `backend/` and configure the database connection. Replace the example values with your own settings.

```dotenv
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=eduverse_ai
PORT=5055
FRONTEND_ORIGIN=http://localhost:5173
ERP_PUBLIC_HOST=127.0.0.1:5055
```

A compatible database schema must be provisioned separately. Contact the project maintainers for an approved schema and development-only test data. Administrative modules may require additional access configuration.

Install dependencies and start the API:

```bash
cd backend
npm install
npm start
```

### 3. Configure and start the frontend

Open another terminal in the project root, then create `frontend/.env` with:

```dotenv
VITE_ERP_API_URL=http://127.0.0.1:5055
```

Run:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Cloud Deployment

The application is deployed using Railway with the following service architecture:

- **Frontend:** React/Vite production build served over HTTPS.
- **ERP Backend:** Node.js API service.
- **Database:** MySQL service connected to the backend.

**Live application:** [eduverse-frontend-production.up.railway.app](https://eduverse-frontend-production.up.railway.app)

Production database credentials and server-side secrets are managed through service environment variables rather than client-side configuration.

## Authentication and Data Protection

The ERP backend incorporates password hashing with Scrypt, token-based sessions, role-based access checks, parameterized SQL queries, request-origin validation, and input validation. These measures support secure application workflows but do not constitute a formal security audit.

Keep `.env` files, access keys, private database dumps, and real student or faculty information out of version control. Use approved demonstration data when sharing the project publicly.

## Project Objectives

- Centralize academic information and university workflows.
- Reduce the administrative effort involved in attendance, coursework, and record management.
- Improve access to learning resources and academic progress information.
- Enable structured communication among students, faculty, and academic staff.
- Provide a foundation for extending digital university services.

## Development

Developed as a collaborative B.Tech Computer Science and Engineering academic project at **Manav Rachna University**.

The project demonstrates full-stack application development, database integration, role-based workflows, API development, and cloud deployment.

---

<div align="center">

**EduVerse AI — Simplifying Academics. Connecting Education.**

</div>
