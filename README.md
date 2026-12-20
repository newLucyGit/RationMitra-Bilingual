# Ration Mitra (रेशन मित्र)

### Bilingual AI-Assisted Ration Card Application Review and Workflow Management System

**A digital workspace designed to help government officers in Maharashtra manage, review and process ration card applications in English and Marathi.**

Ration Mitra is a full-stack assessment prototype developed in response to a technical assessment brief to design a workflow application in a local language for government officers.

It brings application management, document handling, role-based workflow transitions, AI-assisted review and audit history into one central workspace.

## 1. Problem Statement

Ration card application processing involves multiple review stages, supporting documents and different levels of administrative responsibility.

Officers need a structured way to:

- Track applications and their current status.
- Identify applications requiring attention.
- Coordinate reviews between officers.
- Review application information and supporting documents.
- Maintain a clear record of actions and decisions.

Ration Mitra demonstrates how these activities can be organised through a simple digital workflow.

## 2. Key Features

### Bilingual Interface

- English and Marathi language switching.
- Persistent language preference across navigation and refresh.
- Translated dashboard, navigation, application screens and workflow controls.
- Applicant-provided information and original remarks remain unchanged.

### Application Management

- Create and view ration card applications.
- View applicant and application information.
- Track application status and processing progress.
- Search and filter applications.

### Role-Based Access Control

| Role | Responsibility |
|---|---|
| Scrutiny Officer | Initial application review and resubmission handling |
| Reviewing Officer | Document review and progression to final review |
| Decision Officer | Final review and approval or rejection |
| Administrator | Administrative access and application oversight |

Permissions are enforced by the backend.

### Multi-Stage Workflow

Applications follow a defined workflow:

`RECEIVED → INITIAL_REVIEW → DOCUMENT_REVIEW → FINAL_REVIEW`

Applications can also be returned for corrections, approved or rejected at the applicable stages.

Supported statuses:

- `RECEIVED`
- `INITIAL_REVIEW`
- `DOCUMENT_REVIEW`
- `FINAL_REVIEW`
- `RETURNED`
- `APPROVED`
- `REJECTED`

Officers can progress applications, return them for corrections, resubmit returned applications and record remarks.

### Document Management

- Upload supporting documents.
- View document information.
- Download documents through authenticated access.
- Validate supported file types and file sizes.

### AI-Assisted Review

Ration Mitra integrates a Large Language Model through the Groq API.

AI assistance generates observations and findings using available application information to help officers during relevant review stages.

AI analysis results are persisted so officers can revisit previous results.

**AI does not make the final administrative decision.** The authorised officer remains responsible for approval, rejection or returning an application.

### Workflow and Audit History

- Track application status changes.
- Review previous workflow actions and officer remarks.
- Maintain application-related audit records.

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | CSS, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT |
| Password Hashing | Argon2 |
| AI Integration | Groq API |
| LLM | `openai/gpt-oss-20b` |
| Containerisation | Docker, Docker Compose |

## 4. Architecture

```text
                    RATION MITRA
                         |
              +----------+----------+
              |                     |
          Next.js                FastAPI
          Frontend               Backend
              |                     |
              |          +----------+----------+
              |          |          |          |
              |     Authentication Workflow    AI
              |          |          |          |
              +---------- REST API -------------+
                         |
                     PostgreSQL
```

- **Next.js:** Officer-facing workspace and bilingual interface.
- **FastAPI:** Authentication, permissions, application operations, workflow transitions and AI requests.
- **PostgreSQL:** Application, user, workflow, audit and AI analysis data.
- **Groq:** LLM integration for AI-assisted review.

## 5. Local Setup

### Prerequisites

- Python 3.11 or later
- Node.js and npm
- Docker Desktop
- Git
- Groq API key for AI functionality

### Clone the repository

```bash
git clone https://github.com/newLucyGit/RationMitra-Bilingual.git
cd RationMitra-Bilingual
```

### Configure environment variables

```bash
cp .env.example .env
```

Configure the database connection, authentication secrets and Groq API key using the variable names provided in `.env.example`.

Never commit actual API keys, passwords or secrets.

### Start PostgreSQL

```bash
docker compose up -d
```

### Set up the backend

```bash
cd backend

python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt

alembic upgrade head

uvicorn app.main:app --reload
```

Backend:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### Set up the frontend

Open another terminal:

```bash
cd frontend

npm install
```

Configure the frontend API URL in the appropriate environment file:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open:

`http://localhost:3000`

## 6. Demo Accounts

The application supports four roles:

- `scrutiny_officer`
- `reviewing_officer`
- `decision_officer`
- `administrator`

Create or configure local demonstration users using the backend setup process. Demo credentials should be shared separately.

## 7. AI Scope and Limitations

The current AI implementation uses available application information, document metadata, workflow history and previous AI analysis context.

**Important:** The current implementation does not perform OCR or extract the actual contents of uploaded PDF or image documents. It analyses available application and document metadata.

Other limitations:

- AI-generated findings may be inaccurate and require human verification.
- AI does not automatically approve or reject applications.
- AI-generated content remains in the language returned by the backend integration.
- The prototype does not connect to live government databases or official ration card systems.

Human oversight remains central to every final application decision.

## 8. Security and Validation

The assessment prototype includes:

- JWT-based authentication.
- Argon2 password hashing.
- Backend-enforced role-based permissions.
- Input validation.
- Workflow transition validation.
- Required remarks for workflow transitions.
- Document type and file-size validation.
- Authenticated document access.

These measures are intended for the assessment prototype and do not constitute a complete production security review.

## 9. Testing and Verification

Core functionality has been tested locally, including:

- Authentication and role-based access.
- Application creation and retrieval.
- Valid and restricted workflow transitions.
- Return and resubmission handling.
- Document upload and download.
- AI-assisted review.
- Workflow history and audit records.
- Frontend navigation and application review screens.

## 10. Future Improvements

- OCR and actual document-content extraction.
- Multilingual AI-generated summaries and findings.
- Integration with official government systems, subject to authorisation.
- More comprehensive automated testing.
- Production-grade deployment and monitoring.
- Enhanced accessibility for field-level users.
- Advanced document verification.

## 11. Project Status

Ration Mitra is a working full-stack assessment prototype demonstrating:

- Bilingual English and Marathi interface.
- Role-based authentication and access control.
- Multi-stage application review workflow.
- Application and document management.
- AI-assisted review with human-controlled decisions.
- Workflow history and audit records.
- Dashboard and application-level interfaces.

It is not connected to live government systems and is not intended for processing real citizen data or production government deployment.

---

**Ration Mitra (रेशन मित्र)**

*Making application reviews more organised, accessible and transparent — with AI assistance and human decisions at the centre.*

Built as a full-stack technical assessment project.