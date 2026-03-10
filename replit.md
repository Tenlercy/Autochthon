# Repetive People

A human-centered AI potential amplifier for high-tech knowledge workers. Built as a rich 3D-styled frontend application.

## Product Vision

"Most people only see the job they entered with — not the vast territory their capabilities could unlock."

Repetive People helps users start from their familiar role, then lights up adjacent paths (frontier map), organizes ideas into sprints, and surrounds the user with a coordinated AI team.

## Architecture

- **Frontend-only**: Pure React + framer-motion SPA. All state is local (no database required for MVP).
- **Backend**: Express server serves the Vite frontend. No API routes required currently.
- **Styling**: Tailwind CSS + framer-motion for 3D effects, glassmorphism, gradient animations.

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Command Center | `/` (home) | Dashboard: opportunities, agent team snapshot, today's move |
| Frontier Map | `frontier` | 3D node graph of role adjacency and expansion paths |
| My Agent Team | `agents` | 6 agent cards with expandable responsibilities |
| Ideas | `ideas` | Idea inbox with scoring, promoting, archiving |
| Projects | `projects` | Sprint tracker with task lists and progress bars |
| Onboarding | `onboarding` | 4-step strategic intake questionnaire |

## Key Components

- `client/src/components/layout.tsx` — Sidebar + ambient 3D background
- `client/src/pages/home.tsx` — Command center
- `client/src/pages/frontier.tsx` — Interactive frontier map
- `client/src/pages/agents.tsx` — Agent cards
- `client/src/pages/ideas.tsx` — Idea pipeline
- `client/src/pages/projects.tsx` — Sprint tracker
- `client/src/pages/onboarding.tsx` — Onboarding flow

## Design System

- **Color palette**: Deep dark slate (#020510 background), violet/fuchsia/cyan gradients
- **Font**: Space Grotesk / Inter
- **3D Effects**: CSS perspective, framer-motion rotateY/scale on hover, ambient glow blobs
- **Glassmorphism**: `bg-white/[0.02-0.06]` + `backdrop-blur` throughout

## Agents

1. Chief of Staff — Orchestration and priority routing
2. Identity Agent — User model and capability map
3. Strategy Agent — Path ranking and opportunity scoring
4. Execution PM — Sprint scoping and task management
5. Opportunity Scout — Discovery and feed curation
6. Output Agent — Document and artifact generation

## Running

```bash
npm run dev
```

Serves on port 5000. Frontend built by Vite, served by Express.
