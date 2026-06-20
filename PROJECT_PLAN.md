# DASH Diet AI Assistant — Comprehensive Project Plan

## Overview

A personalized DASH diet tracker and nutrition assistant powered by Claude AI. The frontend is a static React SPA hosted on GitHub Pages. All dynamic logic runs on AWS (API Gateway + Lambda + DynamoDB). The app supports freeform meal logging, photo-based food recognition, weight tracking, DASH compliance scoring, visualizations, educational content, and daily AI-generated personalized advice.

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│  GitHub Pages (Static React SPA)                     │
│  - React + TypeScript                                │
│  - Recharts (visualizations)                         │
│  - TailwindCSS (glass/metal aesthetic)               │
└─────────────────────┬────────────────────────────────┘
                      │ HTTPS (API Gateway)
┌─────────────────────▼────────────────────────────────┐
│  AWS (us-east-1) — CDK Stack                         │
│                                                      │
│  API Gateway REST API                                │
│       │                                              │
│       ├── Lambda: auth (login/register)              │
│       ├── Lambda: meals (log, list, detail)          │
│       ├── Lambda: analyze-meal (Claude vision/text)  │
│       ├── Lambda: weight (log, list)                 │
│       ├── Lambda: dashboard (compliance, advice)     │
│       └── Lambda: advice (daily AI summary)          │
│                                                      │
│  DynamoDB Tables                                     │
│       ├── Users                                      │
│       ├── Meals                                      │
│       ├── Weight                                     │
│       └── DailyAdvice (cached per day)               │
│                                                      │
│  S3 Bucket (meal photo uploads)                      │
│  SSM Parameter Store (Claude API key, JWT secret)    │
└──────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript |
| Styling | TailwindCSS + custom glass/metal theme |
| Charts | Recharts |
| Frontend Hosting | GitHub Pages |
| Frontend CI/CD | GitHub Actions |
| Backend | AWS Lambda (Node.js 20) |
| API | AWS API Gateway (REST) |
| Database | AWS DynamoDB |
| File Storage | AWS S3 |
| Infrastructure | AWS CDK (TypeScript) |
| AI | Claude claude-sonnet-4-6 (Anthropic API) |
| Auth | JWT (username + bcrypt password, stored in DynamoDB) |
| Secrets | AWS SSM Parameter Store |

---

## Project Structure

```
dash-diet/
├── cdk/                        # AWS CDK infrastructure
│   ├── bin/
│   │   └── app.ts
│   ├── lib/
│   │   └── dash-diet-stack.ts
│   ├── lambda/                 # Lambda function handlers
│   │   ├── auth/
│   │   ├── meals/
│   │   ├── analyze-meal/
│   │   ├── weight/
│   │   ├── dashboard/
│   │   └── advice/
│   ├── package.json
│   └── tsconfig.json
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── types/
│   ├── public/
│   ├── package.json
│   └── tsconfig.json
├── .github/
│   └── workflows/
│       └── deploy-frontend.yml
└── PROJECT_PLAN.md
```

---

## DynamoDB Schema

### Users Table
- PK: `userId` (uuid)
- Attributes: `email`, `passwordHash`, `targetWeight`, `createdAt`
- GSI: `email-index` on `email` (for login lookup)

### Meals Table
- PK: `userId`
- SK: `date#mealId` (e.g., `2026-06-13#uuid`)
- Attributes: `description`, `photoS3Key`, `calories`, `protein_g`, `carbs_g`, `fat_g`, `sodium_mg`, `potassium_mg`, `calcium_mg`, `magnesium_mg`, `fiber_g`, `loggedAt`
- GSI: `date-index` on `userId` + `date` prefix for range queries

### Weight Table
- PK: `userId`
- SK: `date` (ISO date string)
- Attributes: `weightLbs`, `loggedAt`

### DailyAdvice Table
- PK: `userId`
- SK: `date`
- Attributes: `advice`, `encouragement`, `generatedAt`

---

## DASH Diet Compliance Scoring

DASH daily targets (used for scoring):
| Nutrient | Target |
|---|---|
| Sodium | ≤ 2300 mg (standard) or ≤ 1500 mg (strict) |
| Potassium | ≥ 4700 mg |
| Calcium | ≥ 1250 mg |
| Magnesium | ≥ 500 mg |
| Fiber | ≥ 30 g |
| Total Fat | ≤ 27% of calories |
| Saturated Fat | ≤ 6% of calories |

Compliance score = weighted average of how close each nutrient is to its target (0–100). Shown as a daily score and trended over time.

---

## Phase 1: Infrastructure (CDK Stack)

**Goal:** Deploy the AWS backend so API endpoints are available for the frontend to call.

### Steps

1. **Initialize CDK project**
   ```bash
   mkdir cdk && cd cdk
   npx cdk init app --language typescript
   npm install @aws-cdk/aws-dynamodb @aws-cdk/aws-lambda @aws-cdk/aws-apigateway @aws-cdk/aws-s3 @aws-cdk/aws-ssm
   ```

2. **Create DynamoDB tables** in `dash-diet-stack.ts`:
   - `DashDietUsers`
   - `DashDietMeals`
   - `DashDietWeight`
   - `DashDietDailyAdvice`

3. **Create S3 bucket** for meal photos with CORS configured for GitHub Pages origin.

4. **Store secrets in SSM Parameter Store** (manual, one-time):
   ```bash
   aws ssm put-parameter --name /dash-diet/claude-api-key --value "YOUR_KEY" --type SecureString
   aws ssm put-parameter --name /dash-diet/jwt-secret --value "YOUR_SECRET" --type SecureString
   ```

5. **Create Lambda functions** (Node.js 20, bundled with esbuild):
   - `auth-handler`: POST /auth/register, POST /auth/login → returns JWT
   - `meals-handler`: GET/POST /meals, GET /meals/{date}
   - `analyze-meal-handler`: POST /meals/analyze (text or photo → Claude → nutrients)
   - `weight-handler`: GET/POST /weight
   - `dashboard-handler`: GET /dashboard/{date} → compliance score + day summary
   - `advice-handler`: GET /advice/daily → returns cached or freshly generated advice

6. **Create API Gateway** REST API:
   - All routes require `Authorization: Bearer <jwt>` header except `/auth/*`
   - Lambda authorizer validates JWT
   - CORS enabled for GitHub Pages domain

7. **Bootstrap and deploy CDK**:
   ```bash
   npx cdk bootstrap aws://ACCOUNT_ID/us-east-1
   npx cdk deploy
   ```

---

## Phase 2: Lambda Business Logic

### `auth-handler`
- `POST /auth/register`: hash password with bcrypt, store in Users table, return JWT
- `POST /auth/login`: look up by email, verify password, return JWT
- `POST /auth/profile`: update targetWeight

### `analyze-meal-handler`
- Accepts either `{ description: string }` or `{ photoBase64: string, mimeType: string }`
- If photo: upload to S3, call Claude with vision (claude-sonnet-4-6) to identify food and estimate nutrients
- If text: call Claude to parse description and estimate nutrients
- Claude prompt instructs it to return structured JSON: `{ items[], calories, protein_g, carbs_g, fat_g, sodium_mg, potassium_mg, calcium_mg, magnesium_mg, fiber_g }`
- Returns structured meal data for user review before saving

### `meals-handler`
- `POST /meals`: save a confirmed meal (after user reviews AI analysis)
- `GET /meals?date=2026-06-13`: list all meals for a date
- `GET /meals/range?start=...&end=...`: aggregate data for charts

### `weight-handler`
- `POST /weight`: log a weight entry for today
- `GET /weight?start=...&end=...`: return weight entries for date range

### `dashboard-handler`
- `GET /dashboard?date=2026-06-13`: aggregate all meals for that date, compute DASH compliance score per nutrient, return day summary

### `advice-handler`
- `GET /advice/daily`: check DailyAdvice table for today's entry
  - If exists and fresh (generated today): return it
  - If not: query last 30 days of meals + weight, call Claude with full history, generate personalized advice + encouragement, cache in DailyAdvice table, return
- Claude prompt includes: historical trends, target weight, recent compliance scores, notable nutrient deficiencies, weight trajectory

---

## Phase 3: React Frontend

### Setup
```bash
npx create-react-app frontend --template typescript
cd frontend
npm install tailwindcss recharts react-router-dom axios react-dropzone date-fns
```

### Pages & Components

#### `/login` — Auth Page
- Clean glassmorphism card with email/password fields
- Register toggle
- On success: store JWT in localStorage, redirect to dashboard

#### `/` — Dashboard (Today)
- **Header**: date, greeting
- **Daily Advice Card**: AI-generated personalized tip for today (glass card, loads on open)
- **Encouragement Banner**: brief motivational message from AI
- **DASH Compliance Gauge**: circular progress gauge showing today's score (0–100)
- **Nutrient Breakdown**: horizontal progress bars for each DASH nutrient vs. target
- **Today's Meals**: list of logged meals with calories/macros
- **Log Meal Button**: opens meal logging modal
- **Log Weight Button**: opens weight entry modal

#### Meal Logging Modal
- Tab 1: **Describe** — freeform text input ("I had a bowl of oatmeal with berries and a cup of coffee")
- Tab 2: **Photo** — drag-and-drop or camera capture, uploads to API
- On submit: calls `/meals/analyze`, shows AI-estimated nutrients in an editable review card
- User can adjust values, then confirms to save

#### `/calendar` — Calendar View
- Month calendar grid
- Each day shows: compliance score color (red/yellow/green), calorie total
- Click a day → Day Detail view showing meals + nutrient breakdown for that day

#### `/progress` — Visualizations
- Time range selector: 7 / 14 / 30 / 90 days / custom
- Charts (Recharts):
  1. **Weight Trend** — line chart with target weight line
  2. **Daily DASH Compliance Score** — bar chart
  3. **Sodium Intake** — line chart with 2300mg and 1500mg reference lines
  4. **Key Nutrients Over Time** — multi-line: potassium, calcium, magnesium, fiber

#### `/learn` — DASH Diet Education
- Topic index sidebar with sections:
  1. What is the DASH Diet?
  2. Foods to Eat
  3. Foods to Limit
  4. Understanding Sodium
  5. Potassium & Blood Pressure
  6. Meal Planning Tips
  7. Reading Nutrition Labels
  8. Dining Out on DASH
  9. DASH Diet & Weight Loss
  10. Long-Term Success Strategies
- Static content, well-formatted with callout boxes and tips
- Glass-panel design matching the rest of the app

#### `/settings` — User Profile
- Update target weight
- Toggle between standard DASH (2300mg sodium) and strict DASH (1500mg sodium)
- Change password

### Design System (Glass/Metal Aesthetic)
- **Background**: deep slate gradient (`#0f172a` → `#1e293b`)
- **Cards**: `bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl`
- **Accents**: electric blue (`#3b82f6`) and cyan (`#06b6d4`)
- **Text**: white primary, `text-slate-300` secondary
- **Inputs**: dark glass with light border, subtle inner shadow
- **Buttons**: gradient blue-to-cyan with hover glow effect
- **Charts**: dark theme with cyan/blue data series

---

## Phase 4: GitHub Actions CI/CD

### `.github/workflows/deploy-frontend.yml`

```yaml
name: Deploy Frontend to GitHub Pages

on:
  push:
    branches: [main]
    paths: ['frontend/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install & Build
        working-directory: frontend
        env:
          REACT_APP_API_URL: ${{ secrets.API_GATEWAY_URL }}
        run: |
          npm ci
          npm run build
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: frontend/build
```

GitHub repo secret needed: `API_GATEWAY_URL` (the API Gateway base URL from CDK output).

---

## Phase 5: Educational Content

Write static content for all 10 DASH education topics. Each topic includes:
- Overview paragraph
- Key facts / bullet points
- Practical tips
- Foods to include / avoid (where relevant)
- "Did you know?" callout box

Content will be stored as structured TypeScript constants in `frontend/src/data/education.ts`.

---

## Step-by-Step Build Order

| Step | Task | Phase |
|---|---|---|
| 1 | Initialize CDK project, define all DynamoDB tables and S3 bucket | 1 |
| 2 | Write and deploy all Lambda handlers (auth, meals, analyze, weight, dashboard, advice) | 2 |
| 3 | Configure API Gateway with JWT authorizer, CORS, deploy stage | 1 |
| 4 | Store Claude API key and JWT secret in SSM | 1 |
| 5 | Bootstrap and `cdk deploy` — note API Gateway URL from output | 1 |
| 6 | Scaffold React app, configure Tailwind, set up routing | 3 |
| 7 | Build auth pages (login/register) | 3 |
| 8 | Build Dashboard page with compliance gauge and nutrient bars | 3 |
| 9 | Build Meal Logging modal (text + photo tabs, AI review card) | 3 |
| 10 | Build Weight logging modal | 3 |
| 11 | Build Calendar view with day detail | 3 |
| 12 | Build Progress visualizations page | 3 |
| 13 | Build Education section with all 10 topics | 3+5 |
| 14 | Build Settings page | 3 |
| 15 | Wire up GitHub Actions deploy workflow | 4 |
| 16 | End-to-end testing and polish | — |
| 17 | Mobile-responsive redesign | 6 |

---

## Phase 6: Mobile-Responsive Redesign

**Goal:** Make the app fully usable on phone screens without a separate codebase. All changes are CSS/layout — no backend work needed.

### Key changes
- **Navigation**: Sidebar replaced with a bottom tab bar on mobile (≤768px)
- **Layout**: All 2-column grids collapse to single column on mobile
- **Modals**: Full-screen on mobile (MealLogModal, WeightModal)
- **Calendar**: Stacked layout — calendar above, day detail below
- **Learn page**: Topic list becomes a horizontal scrolling pill selector on mobile
- **Touch targets**: All buttons ≥ 44px tall
- **Typography**: Slightly reduced heading sizes on mobile
- **Charts**: Full-width with reduced height on mobile

### Implementation approach
- `useMediaQuery` hook returns `isMobile` boolean at 768px breakpoint
- Conditional inline styles driven by `isMobile` throughout components
- Bottom nav uses `position: fixed; bottom: 0` with safe-area padding for iPhone notch

---

## Environment Variables & Secrets

| Variable | Where | How |
|---|---|---|
| `ANTHROPIC_API_KEY` | Lambda (via SSM) | `aws ssm put-parameter` |
| `JWT_SECRET` | Lambda (via SSM) | `aws ssm put-parameter` |
| `REACT_APP_API_URL` | GitHub Actions secret | Repo Settings → Secrets |
| `USERS_TABLE` | Lambda env (CDK sets automatically) | CDK stack output |
| `MEALS_TABLE` | Lambda env (CDK sets automatically) | CDK stack output |
| `WEIGHT_TABLE` | Lambda env (CDK sets automatically) | CDK stack output |
| `ADVICE_TABLE` | Lambda env (CDK sets automatically) | CDK stack output |
| `PHOTOS_BUCKET` | Lambda env (CDK sets automatically) | CDK stack output |

---

## Estimated Effort

| Phase | Estimated Time |
|---|---|
| Phase 1: CDK Infrastructure | 3–4 hours |
| Phase 2: Lambda Business Logic | 6–8 hours |
| Phase 3: React Frontend | 10–14 hours |
| Phase 4: CI/CD Workflow | 1 hour |
| Phase 5: Educational Content | 2–3 hours |
| **Total** | **~22–30 hours** |

---

## Notes & Decisions

- **Single-user app with auth**: Simple JWT auth keeps the door open to sharing the app later without a full rebuild.
- **Claude for everything AI**: food analysis (text + vision), daily advice, encouragement — all via `claude-sonnet-4-6`.
- **Daily advice caching**: Advice is generated once per day and cached in DynamoDB to avoid redundant API calls and ensure the same advice is shown throughout the day.
- **Photo flow**: Photos are base64-encoded in the browser, sent to the analyze Lambda, which uploads to S3 and passes the S3 URL to Claude vision. The S3 key is stored with the meal record for future reference.
- **DASH scoring**: Computed server-side in the dashboard Lambda so the formula is consistent across all views.
- **GitHub Pages SPA routing**: The `404.html` redirect trick will be used to handle React Router client-side routing on GitHub Pages.
