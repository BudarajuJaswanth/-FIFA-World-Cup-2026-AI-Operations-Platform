# FIFA World Cup 2026 — AI Operations Platform

A production-grade Generative AI application built to improve stadium operations, coordinate volunteer crews, manage transport logistics, and enhance spectator experiences across all 16 host venues of the FIFA World Cup 2026.

## 🚀 Key Features
- **📊 Real-time Dashboard**: Unified view of KPIs, active incidents, crowd densities, and transit levels.
- **💬 Multi-Agent AI Assistant**: Configurable agents specialized in Navigation, Crowd management, Accessibility, Sustainability, Transportation, Volunteer shifts, Multilingual translations, and Emergency response.
- **🏟️ Interactive Venue Map**: Explorer for all 16 host stadiums, showcasing zones, capacities, amenities, and local coordinates.
- **👥 Live Crowd Monitor**: Simulated flow rates, trends, and overcrowding alerts based on historical capacities.
- **🚆 Transport Hub**: Parking lot utilization details, local transit listings, shuttle wait-times, and rideshare surge estimations.
- **🤝 Volunteer shift Workspace**: Crews checklist updates, check-in status logs, and broadcast announcement board.
- **🚨 Incident Control Center**: Triage reporting form, escalation tracking, and operational action logs.
- **📈 Historical Analytics**: Comparative charts, crowd/transit trends, and live stadium statistics.

---

## 🛠️ Technology Decisions

| Layer | Choice | Rationale |
|---|---|---|
| **Backend** | Python 3.12+ / FastAPI | High performance, async-first framework with auto OpenAPI documentation and validation. |
| **Frontend** | React 18 / Vite | Modern component rendering, hot module reloading, and lightweight assets compilation. |
| **Database** | SQLite + SQLAlchemy Async | Zero-configuration dev database mapping schemas via async SQLite driver. |
| **AI Integration** | Provider Interface | Clean abstraction supporting OpenAI, Gemini, Anthropic, Ollama, or local Mock LLM models. |
| **GIS Mapping** | Leaflet.js | Lightweight open-source map integration with OpenStreetMap; requires no API key. |
| **Charts** | Recharts | Declarative SVG charting library matching custom styling properties. |
| **Testing** | Pytest (Backend) / Vitest (Frontend) | Modern, fast-running unit and integration test frameworks. |

---

## 💻 Setup and Installation

### Option 1: Docker Compose (Recommended)
Launch the entire platform including client, server, database, and seed data with a single command:
```bash
docker-compose up --build
```
- Access **Frontend**: [http://localhost:5173](http://localhost:5173)
- Access **FastAPI Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

### Option 2: Manual Development Build

#### 1. Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows
   .venv\Scripts\activate
   # macOS/Linux
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the development server:
   ```bash
   uvicorn app.main:app --reload
   ```

#### 2. Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch Vite dev server:
   ```bash
   npm run dev
   ```

### Option 3: Vercel Deployment (Production-Ready)
The workspace is configured with a root `vercel.json` and a Python serverless adapter under `api/index.py` for seamless, single-command deployment to Vercel:

1. **Deploy via Vercel CLI**:
   Run the following command at the root of the project:
   ```bash
   vercel
   ```
2. **Database Settings on Vercel**:
   * **Development/Preview**: If no `DATABASE_URL` environment variable is specified, the application automatically redirects SQLite database files to `/tmp/fifa2026.db` (the only writable path inside Vercel Serverless Functions) and seeds data automatically on function initialization.
   * **Production**: Connect to a persistent database (e.g. Neon, Supabase, or Vercel Postgres) by adding the `DATABASE_URL` key under your Vercel Project Settings (e.g. `postgresql+asyncpg://user:password@host/db`).

---

## 📦 Project Directory Structure

```
├── backend/
│   ├── app/
│   │   ├── ai/          # Provider abstraction layers (OpenAI, Gemini, Ollama, Mock)
│   │   ├── api/         # FastAPI endpoints (auth, chat, stadiums, analytics, incidents)
│   │   ├── config/      # Settings initialization via pydantic-settings
│   │   ├── database/    # Engine initialization and database seed scripts
│   │   ├── middleware/  # Rate limiting, security sanitizers, request loggers
│   │   ├── models/      # SQLAlchemy ORM tables (user, incident, event, notifications)
│   │   ├── prompts/     # Special prompts templates for AI Operations
│   │   ├── schemas/     # Pydantic schema validation DTO models
│   │   └── services/    # Core business service logic (analytics, incident triage, chat)
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbars, Sidebars, Header, Toast elements
│   │   ├── contexts/    # Global contexts (Auth, Theme, Toast Notifications)
│   │   ├── hooks/       # Custom hooks wrapper (useApi, useTheme, etc.)
│   │   ├── pages/       # Dashboard, Chat, Incidents, Volunteers, Map Explorer
│   │   ├── services/    # API calls wrappers using fetch
│   │   └── styles/      # Design system variables (light/dark mode tokens)
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

---

## 🧪 Running Tests

### Backend Tests
Execute Python tests via Pytest:
```bash
cd backend
pytest -v
```

### Frontend Tests
Execute JavaScript tests via Vitest:
```bash
cd frontend
npm run test
```

---

## ♿ Accessibility & Localization
- **A11y**: Features keyboard navigation focus overrides, high-contrast HSL variable color ranges, and proper ARIA labels.
- **Multilingual Support**: Supports immediate translations via the `Multilingual` AI assistant.
