# Architecture Overview — FIFA 2026 AI Operations Platform

This document outlines the software architecture, design patterns, database models, and service communication flows for the FIFA World Cup 2026 AI Operations Platform.

---

## 1. System Architecture

The platform uses a decoupled frontend-backend architecture:

- **Client Layer**: Single Page Application (SPA) built with React 18 and Vite. It communicates asynchronously with the backend API.
- **Server Layer**: FastAPI async application handling API requests, route middleware (auth, rate limits, sanitizer), and core operations logic.
- **AI Abstraction Layer**: Pluggable adapter system to interface with different LLM APIs (OpenAI, Gemini, Anthropic, Ollama) and a mock generator for offline/CI builds.
- **Data Layer**: SQLite in local development (via SQLAlchemy async engine) and easily swappable PostgreSQL credentials for production.

```mermaid
graph TB
    subgraph "Frontend Layer (React + CSS Variables)"
        UI[React UI Components]
        Contexts[Auth, Theme, and Notifications Providers]
        APIClient[Fetch Base Client]
    end

    subgraph "Backend Core (FastAPI App)"
        API[API Routers]
        MW[Middleware Layer: Rate limit, Security, JWT]
        Services[Business Logic Services]
        Models[SQLAlchemy Models]
    end

    subgraph "AI Integration"
        Factory[AI Provider Factory]
        Mock[Mock AI Generator]
        APIs[External API Adapters: OpenAI, Gemini]
    end

    subgraph "Data Storage"
        DB[(SQLite / PostgreSQL Database)]
    end

    UI --> Contexts
    Contexts --> APIClient
    APIClient -->|JSON HTTP requests| MW
    MW --> API
    API --> Services
    Services --> Models
    Services --> Factory
    Models --> DB
    Factory --> Mock
    Factory --> APIs
```

---

## 2. Pluggable AI Provider Interface

To support multi-cloud deployments or localized Ollama servers in stadiums with poor network availability, the platform encapsulates AI operations behind a custom interface:

- `AIProvider` (Base Abstract Class): Specifies contract methods for `generate()` and `generate_stream()`.
- **Adapters**: Concrete implementations for OpenAI, Gemini, Anthropic, and Ollama.
- `MockProvider`: Default provider during local development. Evaluates prompt input tokens for keywords to return high-fidelity operations answers without network calls.
- `AIProviderFactory`: Instantiates the selected provider at runtime based on the `AI_PROVIDER` environment variable.

---

## 3. Database Schema Diagram

```mermaid
erDiagram
    STADIUM ||--o{ ZONE : "contains"
    STADIUM ||--o{ EVENT : "hosts"
    STADIUM ||--o{ INCIDENT : "records"
    STADIUM ||--o{ NOTIFICATION : "targets"
    USER ||--o{ CONVERSATION : "owns"
    CONVERSATION ||--o{ MESSAGE : "contains"

    STADIUM {
        int id PK
        string name
        string city
        string country
        float latitude
        float longitude
        int capacity
    }
    ZONE {
        int id PK
        int stadium_id FK
        string name
        string type
        int capacity
    }
    EVENT {
        int id PK
        int stadium_id FK
        string name
        string status
        datetime kickoff
    }
    INCIDENT {
        int id PK
        int stadium_id FK
        string title
        string type
        string status
        string severity
        string assigned_to
        datetime created_at
    }
    USER {
        int id PK
        string username
        string role
        string hashed_password
    }
    CONVERSATION {
        int id PK
        int user_id FK
        string assistant_type
        string title
        datetime created_at
    }
    MESSAGE {
        int id PK
        int conversation_id FK
        string role
        string content
        datetime created_at
    }
```

---

## 4. Middleware & Operations Security
- **Input Sanitization**: Reusable text sanitizers wash raw string forms before processing requests.
- **Prompt Injection Defense**: Scans client payloads for toxic/adversarial sequences to block jailbreak requests.
- **Token Bucket Rate Limiting**: Ensures client IP calls stay within limits to avoid server exhaustion.
- **JWT Authorization**: Role-based access protection (`fan`, `organizer`, `volunteer`, `security`) verified at endpoint levels.
