# Nyay Saarthi — Architecture Overview

> A contributor-focused guide to how the three services fit together.

---

## Table of Contents

- [System Overview](#system-overview)
- [Architecture Diagram](#architecture-diagram)
- [Service Breakdown](#service-breakdown)
  - [Frontend](#1-frontend-react--vite)
  - [Backend](#2-backend-spring-boot)
  - [NLP Orchestrator](#3-nlp-orchestrator-python--fastapi)
- [Data Flow Walkthrough](#data-flow-walkthrough)
- [Authentication Flow](#authentication-flow)
- [Key Files for New Contributors](#key-files-for-new-contributors)

---

## System Overview

Nyay Saarthi is composed of **three independently runnable services** that communicate over HTTP/REST and WebRTC:

| Service | Language / Runtime | Role |
|---|---|---|
| **Frontend** | React 18 + Vite + Tailwind | User-facing UI for all roles (Litigant, Lawyer, Judge, Police, Admin) |
| **Backend** | Java 17 + Spring Boot | Business logic, REST API, JWT auth, SQLite file persistence |
| **NLP Orchestrator** | Python 3.12 + FastAPI | Optional AI routing layer for advanced external integrations |

A browser client talks to the Frontend and Backend. The default chatbot path calls local Ollama from the backend; the optional NLP Orchestrator supports additional integrations.

---

## Architecture Diagram

```mermaid
flowchart TD
    subgraph Client["🖥️  Browser / Client"]
        UI["React Frontend\n(Vite + Tailwind + Zustand)"]
    end

    subgraph Backend["☕  Backend  (Spring Boot · Java 17)"]
        direction TB
        SEC["Spring Security\n(JWT Filter)"]
        API["REST Controllers\n(/api/v1/**)"]
        SVC["Service Layer\n(Case · FIR · Evidence · User)"]
        REPO["Spring Data JPA\nRepositories"]
        WS["WebRTC Signalling\n(WebSocket)"]
        SEC --> API --> SVC --> REPO
    end

    subgraph NLP["🐍  NLP Orchestrator  (FastAPI · Python 3.12)"]
        direction TB
        ROUTER["AI Router"]
        OLLAMA["Local Ollama\n(default chatbot model)"]
        GROQ["Groq Cloud\n(optional provider)"]
    end

    subgraph DB["🗄️  SQLite local file"]
        CASES["cases"]
        USERS["users"]
        DOCS["documents\n(+ SHA-256 hash)"]
        FIRS["firs"]
    end

    UI -- "HTTPS REST\n(Bearer JWT)" --> SEC
    UI -- "WebSocket" --> WS
    SVC -- "Local HTTP" --> OLLAMA
    REPO -- "SQLite JDBC" --> DB
```

---

## Service Breakdown

### 1. Frontend (React + Vite)

**Directory:** `frontend/nyaysetu-frontend/`

The frontend is a single-page application. Global client state is managed by **Zustand**; all server state is fetched via plain `fetch` / Axios calls to the Spring Boot API.

**Role-based routing** is the core structural concept: after login the JWT payload contains the user's role, and the router renders a different dashboard shell (`/litigant`, `/lawyer`, `/judge`, `/police`, `/admin`).

Key responsibilities:
- Renders role-specific dashboards and workflows.
- Hosts the **Vakil Friend** chat widget (sends messages to `/api/v1/ai/chat` on the backend, which uses local Ollama by default).
- Manages the **Virtual Courtroom** UI over a native WebRTC peer connection (signalling via the backend WebSocket endpoint).
- Uploads evidence files directly to the backend; displays the SHA-256 hash returned for tamper verification.

---

### 2. Backend (Spring Boot)

**Directory:** `backend/nyaysetu-backend/`

The backend is the authoritative source of truth for all business data. It exposes a RESTful API and owns the database.

**Authentication:** Every request passes through a `JwtAuthenticationFilter`. The filter validates the token, extracts the role, and populates the Spring Security context. Controllers then use `@PreAuthorize` annotations to enforce role-level access.

Key responsibilities:
- Exposes all `/api/v1/**` endpoints consumed by the frontend.
- Persists cases, hearings, FIRs, documents, and users in the local `nyaysetu.db` SQLite file via Spring Data JPA.
- Computes and stores SHA-256 hashes for every uploaded evidence file.
- Acts as an internal proxy to the NLP Orchestrator — the frontend never calls the AI service directly.
- Manages WebSocket sessions for WebRTC signalling between hearing participants.

---

### 3. NLP Orchestrator (Python + FastAPI)

**Directory:** `nlp-orchestrator/`

This is a lightweight Python microservice whose only job is AI request routing and prompt engineering. It is called exclusively by the Spring Boot backend.

This optional service supports advanced AI workflows. It is not needed for signup, login, or the default local chatbot.

Key responsibilities:
- Accepts a structured JSON payload from the backend (`{ "role": "...", "context": "...", "query": "..." }`).
- Applies the correct system prompt for the use case (Vakil Friend chat, FIR summarisation, charge-sheet drafting).
- Returns a plain-text or structured JSON response back to the backend.

---

## Data Flow Walkthrough

The following describes a complete round-trip for the most common user action — a litigant asking **Vakil Friend** a legal question:

```
1. User types a question in the Vakil Friend chat widget (Frontend).

2. Frontend POST /api/v1/ai/chat  { "message": "..." }
   → Attaches Bearer JWT in the Authorization header.

3. Spring Security JwtAuthenticationFilter validates the token.

4. AiController receives the request and calls AiService.

5. NyaySetuBrainService sends the prompt to local Ollama
   (default `http://localhost:11434`, model `gemma3:1b`).

6. Ollama runs the model locally and returns a completion.

7. The backend returns the response to the frontend.

8. Chat history is persisted in the local SQLite database.

9. AiController returns HTTP 200  { "reply": "..." }  to the frontend.

10. Frontend renders the AI reply in the chat widget.
```

---

## Authentication Flow

```mermaid
sequenceDiagram
    participant Browser
    participant SpringSecurity as Spring Security
    participant DB as SQLite local file

    Browser->>SpringSecurity: POST /api/v1/auth/login { email, password }
    SpringSecurity->>DB: Load UserDetails by email
    DB-->>SpringSecurity: User record + role
    SpringSecurity-->>Browser: 200 OK { token: "eyJ..." }

    Note over Browser: Stores JWT in memory (Zustand)

    Browser->>SpringSecurity: GET /api/v1/cases  (Authorization: Bearer eyJ...)
    SpringSecurity->>SpringSecurity: JwtAuthenticationFilter validates token, sets SecurityContext
    SpringSecurity-->>Browser: 200 OK { cases: [...] }
```

---

## Key Files for New Contributors

Use this as a map when you pick up your first issue.

### Frontend

| File / Directory | What it does |
|---|---|
| `src/router/AppRouter.jsx` | Top-level route definitions and role-based redirects |
| `src/store/authStore.js` | Zustand store — JWT token, current user, role |
| `src/features/vakil/VakilChat.jsx` | Vakil Friend chat widget component |
| `src/features/courtroom/Courtroom.jsx` | WebRTC session setup and UI |
| `src/api/client.js` | Axios instance with the JWT interceptor |

### Backend

| File / Directory | What it does |
|---|---|
| `src/main/java/.../security/JwtAuthenticationFilter.java` | JWT validation on every request |
| `src/main/java/.../controller/` | All REST endpoint handlers |
| `src/main/java/.../service/CaseService.java` | Core case lifecycle business logic |
| `src/main/java/.../service/AiService.java` | Proxy to the NLP Orchestrator |
| `src/main/java/.../entity/` | JPA entities (Case, User, FIR, Document, …) |
| `src/main/resources/application.yml` | Service configuration and env variable references |

### NLP Orchestrator

| File / Directory | What it does |
|---|---|
| `main.py` | FastAPI app entry point and route definitions |
| `router.py` | Groq / Ollama routing and fallback logic |
| `prompts/` | System prompt templates for each use case |

---

> **Questions?** Open a [Discussion](https://github.com/viru0909-dev/nyay-setu-working/discussions) or drop a comment on the relevant issue.
>
> _न्याय हर किसी का अधिकार है — Justice is everyone's right._
