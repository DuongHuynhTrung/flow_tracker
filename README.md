# ⚡ Flow-Tracker

> A gamified personal discipline management app that combines **Time-blocking** with **Gamification** to make daily high-intensity schedules addictive and sustainable.

Track your schedule, earn streaks, unlock badges, and get dopamine hits via confetti explosions and audio cues every time you complete a task.

---

## Screenshot

```
┌─────────────────────────────────────────────────────────────┐
│ ⚡ Flow-Tracker          Sunday, Mar 22       🔥 7           │
├─────────────────────────────────────────────────────────────┤
│  Today's Schedule                              [Ring: 72%]  │
│  🔥 7 Day Streak | Best: 14 days  🔥⚡🔒                    │
├──────────────┬──────────────┬──────────────────────────────┤
│  ☀ MORNING   │  🌤 AFTERNOON │  🌙 EVENING                  │
│  ████████ 80%│  ██████  60% │  ████     40%                │
│              │              │                              │
│ ✓ Wake Up    │ ✓ Coding B3  │ ○ English Study              │
│ ✓ Training   │ ✓ English    │ ○ Review & Plan              │
│ ✓ Coding B1  │ ○ Problem    │                              │
│ ✓ English    │   Solving    │                              │
│ ✓ Coding B2  │              │                              │
└──────────────┴──────────────┴──────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14+ (App Router), TypeScript |
| Styling | Tailwind CSS v4, Framer Motion |
| Charts | Recharts |
| State Management | Zustand |
| HTTP Client | Axios |
| Effects | canvas-confetti, Web Audio API |
| Backend | .NET 10 Web API (Clean Architecture) |
| ORM | Entity Framework Core + Npgsql |
| Database | PostgreSQL 16 |
| Containerization | Docker + Docker Compose |

---

## Architecture

```
┌─────────────────────┐      HTTP/REST      ┌──────────────────────┐
│                     │ ──────────────────► │                      │
│   Next.js Frontend  │                     │   .NET Core Web API  │
│   (port 3000)       │ ◄────────────────── │   (port 5000)        │
│                     │      JSON           │                      │
└─────────────────────┘                     └──────────┬───────────┘
                                                       │
                                                  EF Core / Npgsql
                                                       │
                                            ┌──────────▼───────────┐
                                            │                      │
                                            │   PostgreSQL 16      │
                                            │   (port 5432)        │
                                            │                      │
                                            └──────────────────────┘
```

### Backend Clean Architecture

```
FlowTracker.API           → Controllers, Program.cs, Middleware
FlowTracker.Application   → DTOs, Interfaces, Services (business logic)
FlowTracker.Domain        → Entities (ScheduleBlock, DailyLog, Streak, Badge)
FlowTracker.Infrastructure → EF Core DbContext, Repositories, Migrations, Seeder
```

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) (for containerized run)
- [.NET 10 SDK](https://dotnet.microsoft.com/download) (for local backend dev)
- [Node.js 20+](https://nodejs.org/) (for local frontend dev)
- [dotnet-ef tool](https://learn.microsoft.com/en-us/ef/core/cli/dotnet): `dotnet tool install --global dotnet-ef`

---

## Quick Start (Docker)

```bash
# Clone or enter the project root
cd flow-tracker

# Build and start all services
docker-compose up --build

# App is now available at:
#   Frontend: http://localhost:3000
#   Backend API: http://localhost:5000/api
#   Swagger UI: http://localhost:5000/swagger
```

The database is automatically migrated and seeded with default schedule blocks and badges on first run.

---

## Local Development

### Backend

```bash
cd backend

# Set up PostgreSQL (or use docker-compose for just the DB)
docker-compose up postgres -d

# Restore packages
dotnet restore

# Apply migrations
dotnet ef database update --project FlowTracker.Infrastructure --startup-project FlowTracker.API

# Run the API
dotnet run --project FlowTracker.API

# API available at: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

# Start dev server
npm run dev

# App available at: http://localhost:3000
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/schedule/blocks` | Get all schedule blocks |
| `POST` | `/api/schedule/blocks` | Create a new block |
| `PUT` | `/api/schedule/blocks/{id}` | Update a block |
| `DELETE` | `/api/schedule/blocks/{id}` | Delete a block |
| `GET` | `/api/daily-log?date={date}` | Get daily log (auto-creates from templates) |
| `PATCH` | `/api/daily-log/{id}/complete` | Mark block as complete |
| `PATCH` | `/api/daily-log/{id}/uncomplete` | Unmark block |
| `GET` | `/api/streak` | Get current & longest streak |
| `GET` | `/api/badges` | Get all badges with unlock status |
| `GET` | `/api/analytics/weekly` | Last 7 days completion % by period |
| `GET` | `/api/analytics/daily-summary?date={date}` | Completion summary for a specific day |

---

## Features

- **Time-blocking Dashboard**: Visual 3-column layout (Morning / Afternoon / Evening) with task cards
- **Gamification**: 🔥 Streak tracking with auto-calculation on each completion
- **Badges**: Auto-unlock at 7, 14, and 30-day streaks
- **Confetti**: Canvas-confetti fires from the clicked task position
- **Audio Cues**: Web Audio API generates an 880Hz sine wave "ting" — no external file needed
- **Badge Modal**: Animated badge unlock overlay with auto-dismiss
- **Analytics**: Weekly bar chart + period donut chart + stats cards
- **Optimistic UI**: Task completion updates instantly before API confirms
- **Clean Architecture**: Full separation of Domain / Application / Infrastructure / API layers
- **Auto-seed**: Default 10-block daily schedule seeded on first run
- **Docker-ready**: Full multi-stage Dockerfile for both services

---

## Default Schedule

| Time | Block | Category | Period |
|---|---|---|---|
| 05:30 – 06:00 | Wake Up & Morning Routine | Break | Morning |
| 06:00 – 07:00 | Physical Training | Exercise | Morning |
| 07:30 – 09:30 | Deep Work - Coding Block 1 | Code | Morning |
| 09:30 – 10:30 | English Study - Reading | Language | Morning |
| 10:30 – 12:00 | Deep Work - Coding Block 2 | Code | Morning |
| 13:30 – 15:30 | Deep Work - Coding Block 3 | Code | Afternoon |
| 15:30 – 16:30 | English Study - Listening & Speaking | Language | Afternoon |
| 16:30 – 18:00 | Problem Solving Practice | Code | Afternoon |
| 19:00 – 20:30 | English Study - Writing & Vocab | Language | Evening |
| 20:30 – 21:00 | Review & Planning Tomorrow | Break | Evening |

---

## Badges

| Emoji | Name | Unlock Condition |
|---|---|---|
| 🔥 | 7-Day Warrior | 7-day streak |
| ⚡ | 14-Day Champion | 14-day streak |
| 👑 | 30-Day Legend | 30-day streak |
