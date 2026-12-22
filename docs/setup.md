# Nyay Saarthi — Complete Setup Guide

This guide covers running NyaySetu locally with a single-file SQLite database and local Ollama AI.

<hr/>

## Table of Contents
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Google OAuth Setup](#google-oauth-setup)
- [Option A: Docker Deployment (Recommended)](#option-a-docker-deployment-recommended)
- [Option B: Manual Local Setup](#option-b-manual-local-setup)
- [Database Structure](#database-structure)
- [Troubleshooting](#troubleshooting)

<hr/>

## Prerequisites

Ensure you have the following installed before proceeding:
- **Node.js** `>= 20.x`
- **Java** `17`
- **Maven** `3.9+`
- **Ollama** (only needed for local AI chat)
- **Python** `3.12+` and Docker are optional for additional NLP services and containerized setup.

No PostgreSQL server or cloud API key is needed for signup, login, or the Ollama chatbot.

<hr/>

## Environment Variables

Copy the provided `.env.example` file to create your own `.env` file at the root of the project:

```bash
cp .env.example .env
```

### Required Configuration (`.env`)

The root `.env.example` file is the source of truth for local configuration. It includes safe sample values for the backend, frontend, NLP orchestrator, LawGPT service, Docker Compose, and optional integrations such as Gemini, Indian Kanoon, Azure, Bhashini, and Hugging Face.

For local signup, login, and chat, the defaults work. Install Ollama, start its service, and download the configured model:

```powershell
ollama pull gemma3:1b
```

The backend creates `%USERPROFILE%\nyaysetu.db` on first startup. Set `NYAYSETU_DB_URL` only if you want to store it elsewhere (for example, `jdbc:sqlite:C:/nyaysetu/nyaysetu.db`). Back up this file to preserve local accounts and application data. `GROQ_API_KEY` is optional and is not used by the default local chat path.

> **Production requirement:** When running with `SPRING_PROFILES_ACTIVE=prod`, you **must** set `JWT_SECRET` as an environment variable. The backend now fails fast at startup in production if `JWT_SECRET` is missing or falls back to the default development secret.

<hr/>

## Google OAuth Setup

1. Open Google Cloud Console

2. Create OAuth Client ID

3. Add Redirect URI

```
http://localhost:8080/login/oauth2/code/google
```

4. Add Frontend Origin

```
http://localhost:5173
```

5. Add credentials in `.env`

```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
VITE_GOOGLE_CLIENT_ID=
```


## Option A: Run locally (recommended for development)

1. Start Ollama (if using AI chat) and make sure `gemma3:1b` is installed.
2. In one terminal, start the backend:

   ```powershell
   cd backend/nyaysetu-backend
   $env:SPRING_PROFILES_ACTIVE = "dev"
   mvn spring-boot:run
   ```

   It runs on `http://localhost:8080` and initializes the SQLite schema automatically. No separate database setup is required.
3. In another terminal, start the frontend:

   ```powershell
   cd frontend/nyaysetu-frontend
   npm install
   npm run dev
   ```

   Open `http://localhost:5173`.

OAuth, email, external provider integrations, Redis caching, and the optional Python NLP service are not required for local signup/login and the Ollama chatbot. To enable Google OAuth, set `GOOGLE_OAUTH_ENABLED=true` and configure both Google client credentials.

## Option B: Docker Compose

Docker Compose runs the backend, frontend, and optional Python service. SQLite data is persisted in `./data/nyaysetu.db`; Ollama must be running on the host and reachable at `http://host.docker.internal:11434`.

```powershell
docker compose up --build
```

The frontend is at `http://localhost`, backend at `http://localhost:8080`, and optional NLP service at `http://localhost:8001`.

<hr/>

## Database Structure

When the backend starts successfully, it creates the database file and tables. Key tables include:
- `users`: Core user accounts and roles.
- `cases`: Case details, status, and assignments.
- `evidence`: Hashed evidence metadata.
- `firs`: Police first information reports.
- `court_hearings`: Scheduled virtual hearings.

<hr/>

## Troubleshooting

| Issue | Solution |
|---|---|
| **Database error** | Ensure the backend can write to the directory containing `nyaysetu.db`; no database server is needed. |
| **AI features not responding** | Start Ollama, install the configured model with `ollama pull gemma3:1b`, and confirm `OLLAMA_BASE_URL` is reachable. |
| **JWT Secret startup error** | For local development, set `SPRING_PROFILES_ACTIVE=dev`; non-development profiles require a `JWT_SECRET` of at least 256 bits. |
| **CORS Errors on Login** | Ensure `CORS_ALLOWED_ORIGINS` in your `.env` matches your exact frontend URL (including the port). |

SQLite is a single-machine/local-disk setup. Do not deploy this configuration to an ephemeral cloud filesystem or use it for concurrent multi-instance hosting; use persistent storage and backups.
