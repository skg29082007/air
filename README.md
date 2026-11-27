# AirWise AI — Urban Air Quality Assistant

An AI-powered environmental intelligence web application built for **PromptWars Challenge 6** to help families and communities navigate severe winter smog and urban air pollution.

## Architecture Overview

- **Frontend (`client/`)**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Zustand, Lucide React.
- **Backend (`server/`)**: Node.js, Express.js, TypeScript, Zod request/response validation, Helmet, Express Rate Limit.
- **AI Engine**: OpenAI (`gpt-4o-mini`) with structured JSON outputs, Zod schema validation, and comprehensive offline/fallback intelligence when no API key is configured.
- **Air Quality Data**: Live WAQI API (when `WAQI_API_TOKEN` is set) and Open-Meteo Atmospheric Monitoring (CAMS) + Weather APIs, with clearly labeled sample demonstration fallback if live APIs are unreachable.
- **Persistence**: Supabase (schema in `supabase/schema.sql`) with automatic `localStorage` guest persistence and in-memory server fallback.

## Features & Pages

1. **Landing Page (`/`)**: Overview of capabilities and onboarding entry point.
2. **Live Air Quality Dashboard (`/dashboard`)**:
   - Real-time US AQI gauge, PM2.5, PM10, O₃, NO₂, SO₂, CO breakdown against WHO guidelines
   - Temperature, humidity, wind speed & direction
   - 24-hour particulate trend chart & 5-day AQI forecast
   - City-to-city AQI comparison & downloadable daily report
   - Personalized AI Action Plan with Save/Bookmark support
   - City/postal search + optional consent-based geolocation
3. **AI Personal Assistant (`/assistant`)**: Conversational environmental advisor with suggested prompts and saved actions sidebar.
4. **Smart Daily Routine Planner (`/routine`)**: Morning, afternoon, and evening schedules adapted to live AQI and customizable for work, school, and family needs.
5. **Indoor Air Quality (`/indoor`)**: Filterable strategies for smart ventilation, HEPA CADR sizing, source control, and HVAC upkeep.
6. **Smart Travel Advisor (`/travel`)**: Compares Public Transport, Carpooling, Walking, Cycling, and Private Vehicles across both emissions and inhalation exposure (never naively recommending exposed cycling/walking during severe smog).
7. **Sustainable Living (`/sustainable`)**: Actionable household and commute swaps with environmental reasoning and category impact chart.
8. **Community Reports (`/community`)**: Crowdsourced local smog, waste-burning, and dust observations—explicitly separated from verified sensor measurements.
9. **Settings & Preferences (`/settings`)**: Household personalization, dark/light theme toggle, onboarding wizard reset, and local data management.

## Local Development Setup

### Prerequisites
- Node.js 18+ and npm

### 1. Environment Variables
Copy `.env.example` to `.env` in the project root:
```bash
cp .env.example .env
```
Fill in optional API keys (the app runs end-to-end with graceful fallbacks even without keys):
- `OPENAI_API_KEY`: Enables live GPT-4o-mini chat, recommendations, routines, and travel analysis.
- `WAQI_API_TOKEN`: Enables World Air Quality Index station feeds (otherwise uses Open-Meteo CAMS live data or labeled sample data).
- `SUPABASE_URL` & `SUPABASE_ANON_KEY`: Enables persistent cloud storage (otherwise uses `localStorage` + server memory).

### 2. Install Dependencies
From the project root (`airwise-ai/`):
```bash
npm install
npm run install:all
```

### 3. Run Locally
Start both Express backend (`http://localhost:3001`) and Vite frontend (`http://localhost:5173`):
```bash
npm run dev
```

Or run separately:
```bash
npm run dev:server
npm run dev:client
```

### 4. Production Build Verification
```bash
npm run build:server
npm run build:client
```

## Supabase Database Setup
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run the contents of `supabase/schema.sql`.
3. Copy your Project URL and Anon Key into `.env` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).

## Deployment

### Backend (Render or Railway)
1. Deploy the `server/` directory (or use the included root `render.yaml`).
2. Build command: `npm install && npm run build`
3. Start command: `npm start`
4. Set environment variables: `OPENAI_API_KEY`, `WAQI_API_TOKEN`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `CLIENT_ORIGIN` (your Vercel URL), `PORT=3001`.

### Frontend (Vercel)
1. Import the repository into Vercel and set the **Root Directory** to `client`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Add environment variable: `VITE_API_URL=https://<your-backend-url>/api`.
4. `client/vercel.json` handles SPA client-side routing rewrites automatically.

## Safety & Accuracy Commitment
- All live vs. sample air quality data is explicitly labeled with source and timestamp.
- AI-generated guidance and user-submitted community reports are clearly distinguished from verified sensor measurements.
- AirWise AI provides informational environmental guidance only and does not diagnose medical conditions. Always follow local public health advisories and seek medical care for persistent or severe symptoms.
