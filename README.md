# 🎓 College Placement Portal + AI Resume Tagger

> **3-Hour Technical Test — Full Stack Demo**  
> Stack: **SvelteKit + NestJS + PostgreSQL + Kotlin/Compose + Ollama (llama3.2:1b)**

---

## 📁 Project Structure

```
placement-portal/
├── docker-compose.yml          # Postgres + Backend + Frontend
├── .env.example                # All environment variables
├── backend/                    # NestJS API
│   └── src/
│       ├── auth/               # JWT login/register + RolesGuard
│       ├── users/              # UsersService
│       ├── profiles/           # CRUD + resume upload + officer search
│       ├── ai-tagger/          # 🤖 Hybrid AI tagger (Ollama + Regex)
│       ├── database/entities/  # User + Profile TypeORM entities
│       └── seed/seed.ts        # Demo data seeder
├── frontend/                   # SvelteKit UI (Tailwind CSS)
│   └── src/routes/
│       ├── +page.svelte        # Login
│       ├── register/           # Register
│       ├── student/            # Student dashboard + upload
│       └── officer/            # Officer search table
└── android/                    # Kotlin/Jetpack Compose
    └── app/src/main/kotlin/
        ├── MainActivity.kt
        ├── viewmodel/ProfileViewModel.kt
        ├── ui/screens/LoginScreen.kt
        ├── ui/screens/ProfileScreen.kt
        └── data/api/ApiService.kt
```

---

## ⚡ Quick Start (Local)

### Prerequisites
- Docker + Docker Compose
- Node.js 20+ (for seed script outside Docker)
- [Ollama](https://ollama.ai) installed and running locally

### 1. Pull the LLM model
```bash
ollama pull llama3.2:1b
ollama serve          # should already be running on localhost:11434
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env if needed (defaults work for local dev)
```

### 3. Start everything
```bash
docker compose up --build
```
Services:
| Service    | URL                    |
|------------|------------------------|
| Backend    | http://localhost:3000  |
| Frontend   | http://localhost:5173  |
| PostgreSQL | localhost:5432         |

### 4. Seed demo data
```bash
cd backend
npm install
npm run seed
```
This creates:
| Role    | Email                    | Password      |
|---------|--------------------------|---------------|
| Officer | officer@portal.com       | password123   |
| Student | aisha@student.com        | password123   |
| Student | rohan@student.com        | password123   |
| Student | priya@student.com        | password123   |
| Student | karan@student.com        | password123   |
| Student | sneha@student.com        | password123   |

---

## 🤖 AI Tagger Architecture

```
Resume Text Input
       │
       ▼
┌─────────────────────────────────┐
│   Primary: Ollama llama3.2:1b   │  ← POST /api/generate
│   Prompt → JSON array of tags   │  ← 15s timeout
│   "High" confidence             │
└──────────┬──────────────────────┘
           │ FAIL / TIMEOUT
           ▼
┌─────────────────────────────────┐
│   Fallback: Regex Keyword Bank  │  ← 50+ tech skills
│   Word-boundary matching        │
│   "Med" if ≥5 tags found        │
│   "Low" otherwise               │
└─────────────────────────────────┘
```

**Confidence levels:**
- `High` — LLM responded with ≥3 valid tags
- `Med` — Regex fallback found ≥5 tags
- `Low` — Regex fallback found <5 tags

---

## 🌐 ngrok Strategy (Android + Public Access)

### Why ngrok?
Android emulators/physical devices **cannot** reach `localhost:3000` on your machine.  
ngrok creates a public HTTPS tunnel so both the browser and Android can call the same URL.

### Step-by-step

**1. Install ngrok**
```bash
brew install ngrok         # macOS
# or download from https://ngrok.com/download
```

**2. Authenticate (one-time)**
```bash
ngrok config add-authtoken YOUR_NGROK_TOKEN
```

**3. Start the tunnel** (while backend is running on port 3000)
```bash
ngrok http 3000
```
You'll see output like:
```
Forwarding  https://abc123.ngrok-free.app -> http://localhost:3000
```

**4. Update the frontend** — edit `.env`:
```env
PUBLIC_API_URL=https://abc123.ngrok-free.app
```
Then rebuild the frontend container:
```bash
docker compose up --build frontend
```

**5. Update the Android app** — edit `app/build.gradle.kts`:
```kotlin
buildConfigField("String", "API_BASE_URL",
    "\"https://abc123.ngrok-free.app/api\"")
```
Then rebuild & run the app.

### CORS — Already handled
`main.ts` sets `origin: '*'` so ngrok domains are allowed automatically.

### ngrok browser interstitial — Already handled
`ApiService.kt` adds the header:
```kotlin
.addHeader("ngrok-skip-browser-warning", "true")
```

---

## 🗄️ Database Schema (TypeORM auto-sync)

### `users` table
| Column        | Type      | Notes                    |
|---------------|-----------|--------------------------|
| id            | uuid PK   | auto-generated           |
| email         | varchar   | unique                   |
| passwordHash  | varchar   | bcrypt hashed            |
| name          | varchar   |                          |
| role          | enum      | `student` / `officer`    |
| createdAt     | timestamp |                          |

### `profiles` table
| Column          | Type         | Notes                          |
|-----------------|--------------|--------------------------------|
| id              | uuid PK      |                                |
| userId          | uuid FK      | → users.id                     |
| branch          | varchar      | department                     |
| graduationYear  | int          |                                |
| cgpa            | varchar      |                                |
| phone           | varchar      |                                |
| resumeText      | text         | raw resume content             |
| resumeFile      | varchar      | stored filename                |
| skillTags       | simple-array | comma-separated in postgres    |
| tagConfidence   | enum         | `High` / `Med` / `Low`        |
| completionPct   | int          | 0–100, auto-calculated         |

---

## 🔌 Key API Endpoints

```
POST /api/auth/register        → { access_token, user }
POST /api/auth/login           → { access_token, user }

GET  /api/profiles/me          → Profile (student's own)
PUT  /api/profiles/me          → Update profile fields
POST /api/profiles/me/resume   → Upload file OR paste text → triggers AI tagger

GET  /api/profiles/candidates  → All profiles (officer only)
GET  /api/profiles/search?tags=python,react  → Filtered (officer only)
```

---

## 📱 Android App Flow

```
MainActivity
    │
    ├─ authState == Idle/Error → LoginScreen
    │       └─ Enter email + password → vm.login()
    │
    └─ authState == Success(user) → ProfileScreen
            ├─ Completion % progress bar (color-coded)
            ├─ Branch / CGPA / Grad Year details
            ├─ Skill tag chips (indigo pills)
            └─ Confidence badge (High/Med/Low)
```

---

## 🎬 Demo Walkthrough (for evaluators)

1. **Open** `http://localhost:5173` (or ngrok URL)
2. **Login as Student** (`aisha@student.com` / `password123`)
3. Navigate to Student Dashboard — see profile completion % and existing tags
4. **Paste a resume** in the text area and click "Extract Skill Tags"
   - Watch the AI tagger fire (Ollama → Regex fallback)
   - Tags appear instantly with confidence level
5. **Logout → Login as Officer** (`officer@portal.com` / `password123`)
6. See the full candidate table with tags, CGPA, completion %
7. Type `python` in the tag filter → table narrows to Python developers
8. **Open Android app** → login as any student → see profile card with tags + completion bar

---

## 🛠️ Development Without Docker

### Backend (dev mode with hot-reload)
```bash
cd backend
npm install
# Set env vars or create .env at backend root
npm run start:dev
```

### Frontend (dev mode)
```bash
cd frontend
npm install
PUBLIC_API_URL=http://localhost:3000 npm run dev
```

### Run seed
```bash
cd backend
npm run seed
```
