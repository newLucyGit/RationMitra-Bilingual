# Ration Mitra (रेशन मित्र)

### Bilingual AI-Assisted Ration Card Application Review and Workflow Management System

**A simple, role-based digital workspace designed to help government officers in Maharashtra manage, review and process ration card applications in English and Marathi.**

Ration Mitra is a full-stack assessment prototype that demonstrates how a structured application workflow, bilingual interface and AI-assisted review can help officers organise application processing while keeping every important decision under human control.

The application brings application management, document handling, workflow transitions, AI-generated review assistance and audit history into one central workspace.

It was developed in response to a technical assessment brief to design and build a workflow application in a local language, with particular attention to usability for government officers working at field and administrative levels.

---

## 1. The Problem

Ration card application processing involves multiple stages of review, supporting documents and different levels of administrative responsibility.

When these activities are handled without a structured digital workflow, officers may face difficulties in:

- Tracking applications and their current processing status.
- Identifying applications that require attention.
- Coordinating reviews between officers.
- Reviewing supporting documents and application information.
- Maintaining a clear record of actions and decisions.
- Communicating workflow information through an accessible interface.

A useful workflow application should do more than digitise forms. It should help officers understand what needs attention, what action is permitted at their stage and what has already happened to an application.

**Ration Mitra explores this approach through a simple, explainable and bilingual application review workspace.**

## 2. The Solution

Ration Mitra provides a central workspace where authorised officers can:

1. View applications and their current workflow status.
2. Create and review ration card applications.
3. Upload and access supporting documents.
4. Progress applications through defined review stages.
5. Receive AI-generated observations to support their review.
6. Approve, reject or return applications according to their role.
7. Review the history of workflow actions and application-related activities.

### Bilingual Interface

The application supports both English and Marathi.

- English and Marathi language switching through the interface.
- Language preference persists when navigating between pages and refreshing the application.
- Navigation, dashboard elements, application screens, workflow actions and other interface labels are translated.
- Applicant-provided information, document contents and previously recorded remarks remain in their original language.

The goal is to make the workspace more accessible to officers who are comfortable working in Marathi, without restricting other users to a single language.

## 3. Key Features

### Application Management

- Create new ration card applications.
- View applicant and application information.
- Track application status and processing progress.
- Search and filter applications.
- Access individual application details.

### Role-Based Access Control

The system supports four officer roles:

| Role | Responsibility |
|---|---|
| Scrutiny Officer | Initial application review and resubmission handling |
| Reviewing Officer | Document review and progression to final review |
| Decision Officer | Final review and approval or rejection |
| Administrator | Administrative access and application oversight |

Permissions are enforced at the backend level rather than relying only on frontend visibility.

### Multi-Stage Workflow Management

Applications follow a defined workflow:

`RECEIVED → INITIAL_REVIEW → DOCUMENT_REVIEW → FINAL_REVIEW`

Depending on the review outcome, an application can also be returned for correction, approved or rejected.

Supported statuses:

- `RECEIVED`
- `INITIAL_REVIEW`
- `DOCUMENT_REVIEW`
- `FINAL_REVIEW`
- `RETURNED`
- `APPROVED`
- `REJECTED`

Officers can:

- Move applications to permitted workflow stages.
- Return applications for corrections.
- Resubmit returned applications.
- Approve or reject applications where authorised.
- Record remarks when performing workflow actions.
- Review previous workflow events.

Workflow transitions are validated by the backend according to the user's role and the application's current status.

### Document Management

- Upload supporting documents.
- View uploaded document information.
- Download documents through authenticated access.
- Validate supported file types and file sizes.

### AI-Assisted Review

Ration Mitra integrates a Large Language Model through the Groq API.

AI assistance is available at relevant review stages and provides observations and findings based on available application information.

The AI component is intended to help officers identify information that may require attention and organise their review.

Key capabilities include:

- AI-generated application review observations.
- Findings and suggested actions.
- Persisted AI analysis results.
- Access to previous analysis results.

**AI does not make the final administrative decision.**

It does not automatically approve, reject or change an application's workflow status. The authorised officer remains responsible for reviewing the information and taking the final action.

### Workflow History and Audit Records

- Track application status changes.
- Review previous workflow actions and officer remarks.
- Maintain application-related audit records.
- Provide visibility into the application's processing history.

---

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | CSS, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT |
| Password Hashing | Argon2 |
| AI Integration | Groq API |
| LLM | `openai/gpt-oss-20b` |
| Containerisation | Docker, Docker Compose |

## 5. System Architecture

Ration Mitra follows a straightforward client-server architecture.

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

### Frontend

The Next.js application provides the officer workspace, including:

- Login and authentication interface.
- Dashboard and application overview.
- Application management and detail screens.
- Document management.
- Workflow actions and history.
- AI-assisted review interface.
- English and Marathi language switching.

### Backend

The FastAPI application handles:

- Authentication and user management.
- Application creation and retrieval.
- Backend-enforced role-based permissions.
- Workflow transition validation.
- Document operations.
- AI review requests and persisted analysis.
- Workflow history and audit records.

### Database

PostgreSQL stores application information, user records, workflow events, audit records and AI analysis results.

### AI Layer

The backend integrates with Groq to generate AI-assisted review output using the available application context.

---

## 6. Workflow: From Application to Decision

The workflow is designed around clearly separated responsibilities.

| Stage | Responsible Role | Main Activity |
|---|---|---|
| Initial Review | Scrutiny Officer | Examine initial application information |
| Document Review | Reviewing Officer | Review supporting document information |
| Final Review | Decision Officer | Evaluate the application and make the final decision |

At applicable stages, officers can return applications for correction.

Once corrections are made, returned applications can be resubmitted and continue through the workflow.

The system records workflow transitions and officer remarks so that previous actions remain traceable.

The exact actions available to an officer depend on their role and the application's current status.

---

## 7. AI Integration: Scope and Human Oversight

The AI component is designed as a review assistant rather than an automated decision-maker.

The current implementation uses available information such as:

- Application details.
- Document metadata.
- Workflow history.
- Previous AI analysis context.

It generates review assistance that officers can consider during application processing.

### Important AI Limitations

The current implementation does **not** perform OCR or extract the actual contents of uploaded PDF or image documents.

AI analysis is based on available application information and document metadata, not on reading the uploaded document contents.

Additional limitations:

- AI-generated findings may be inaccurate and require human verification.
- AI output is not a substitute for official document verification.
- AI does not independently approve or reject applications.
- AI-generated content remains in the language returned by the current backend integration; the bilingual interface does not automatically translate AI output.
- The prototype does not connect to live government databases or official ration card systems.

**Human oversight remains central to every final application decision.**

---

## 8. Security and Validation

The assessment prototype includes:

- JWT-based authentication.
- Password hashing using Argon2.
- Backend-enforced role-based access control.
- Input validation using Pydantic.
- Workflow transition validation.
- Required remarks for workflow transitions.
- Document type and file-size validation.
- Authenticated document access.

These measures demonstrate essential application security and validation practices within the assessment scope. They should not be interpreted as a complete production security review.

---

## 9. Local Setup and Installation

### Prerequisites

Install the following:

- Python 3.11 or later.
- Node.js and npm.
- Docker Desktop.
- Git.
- A Groq API key for AI functionality.

### Step 1: Clone the repository

```bash
git clone <YOUR_BILINGUAL_REPOSITORY_URL>
cd RationMitra-Bilingual
```

### Step 2: Configure environment variables

Create the root environment file using the example:

```bash
cp .env.example .env
```

Update the values according to your local environment.

Configure the database connection, authentication secrets and Groq API key using the variable names defined in `.env.example`.

Do not commit your actual `.env` file or API credentials.

### Step 3: Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

This starts the PostgreSQL database defined in `docker-compose.yml`.

### Step 4: Set up the backend

Open a terminal and navigate to the backend:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Apply database migrations:

```bash
alembic upgrade head
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### Step 5: Set up the frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend API URL in the appropriate frontend environment file:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open:

`http://localhost:3000`

---

## 10. Demo Accounts and Roles

The application supports the following roles:

- `scrutiny_officer`
- `reviewing_officer`
- `decision_officer`
- `administrator`

Create or configure local demonstration users with the appropriate roles using the project's backend setup process.

Demo credentials should be shared separately when required.

No passwords, API keys or other sensitive credentials are included in this repository.

---

## 11. Testing and Verification

The core application functionality has been tested locally.

Verification has covered the main application workflow, including:

- Authentication and role-based access.
- Application creation and retrieval.
- Permitted and restricted workflow transitions.
- Return and resubmission handling.
- Document upload and download.
- AI-assisted review.
- Workflow history and audit records.
- Frontend application navigation and review screens.

The application should be considered an assessment prototype rather than a fully validated production system.

---

## 12. Project Structure

```text
ration_mitra/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── migrations/
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   │   ├── applications/
│   │   ├── components/
│   │   ├── login/
│   │   └── lib/
│   └── package.json
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 13. Future Improvements

Potential enhancements beyond the current assessment scope include:

- OCR and actual document-content extraction.
- Multilingual AI-generated summaries and findings.
- Integration with official government systems, subject to authorisation.
- More comprehensive automated testing.
- Production-grade deployment, monitoring and security review.
- Enhanced accessibility for field-level users.
- Additional document verification and validation capabilities.

---

## 14. Project Status

Ration Mitra is a working full-stack assessment prototype demonstrating:

- Bilingual English and Marathi interface.
- Role-based authentication and access control.
- Multi-stage application review workflow.
- Application and document management.
- AI-assisted review with human-controlled decisions.
- Workflow history and audit records.
- Dashboard and application-level interfaces.

The project focuses on demonstrating a practical end-to-end workflow with a deliberately straightforward architecture.

It is not connected to live government systems and is not intended for processing real citizen data or production government deployment.

---

## About

**Ration Mitra (रेशन मित्र)**

*Making application reviews more organised, accessible and transparent — with AI assistance and human decisions at the centre.*

Built as a full-stack technical assessment project.
