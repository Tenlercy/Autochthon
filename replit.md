# Repetive People

A human-centered AI potential amplifier for high-tech knowledge workers. The current implementation is a React SPA backed by an Express API that personalizes the workspace from onboarding data.

## Product Vision

"Most people only see the job they entered with, not the adjacent territory their capabilities could unlock."

Repetive People starts from the user's current role, maps adjacent frontier paths, turns those paths into ranked opportunities and sprints, and presents the system as one coordinated AI team.

## Current Architecture

- **Frontend**: React + Vite SPA with Tailwind CSS and framer-motion.
- **Backend**: Express server serving both the frontend and JSON API routes.
- **State model**: React Query on the client; in-memory `MemStorage` on the server for the demo user profile.
- **Personalization flow**: Onboarding writes user profile data to the API, and the dashboard derives opportunities, sprint plans, agent readiness, and profile signals from that stored profile.

## Implemented API Surface

- `GET /api/user`
  Returns the demo user profile without the password field.
- `POST /api/user/onboarding`
  Persists onboarding fields and marks onboarding complete.
- `POST /api/user/onboarding/reset`
  Clears onboarding fields and returns the profile to the pre-intake state.
- `GET /api/dashboard`
  Returns computed dashboard data, including opportunities, sprints, agent team, profile summary, and supporting signals.

## Product Surfaces

| Surface | App page | Current behavior |
|------|-------|-------------|
| Command Center | `home` | Personalized dashboard with opportunities, today's move, and agent status |
| Frontier Map | `frontier` | Role-adjacency graph rebuilt from onboarding role, frontier, skills, and build goal |
| My Agent Team | `agents` | Personalized agent cards with runtime focus and readiness |
| Ideas | `ideas` | Idea pipeline with user-aware suggestions |
| Projects | `projects` | Sprint tracker populated from computed sprint plans |
| Onboarding | `onboarding` | 4-step intake flow that hydrates from saved profile data |

## Important Files

- `client/src/hooks/use-user.ts`
  Loads and mutates the user profile.
- `client/src/hooks/use-dashboard.ts`
  Loads computed dashboard data.
- `client/src/components/personalization-loading.tsx`
  Shared loading state for personalized surfaces.
- `client/src/pages/onboarding.tsx`
  Intake flow, save, reset, and post-completion redirect behavior.
- `server/routes.ts`
  Onboarding normalization, safe user responses, and dashboard computation.
- `server/index.ts`
  API logging with redaction for profile-heavy responses.
- `server/storage.ts`
  Demo in-memory user storage.

## Design System

- **Palette**: Deep slate background with violet, fuchsia, cyan, emerald, and amber accents
- **Typography**: Space Grotesk / Inter
- **Effects**: Glassmorphism, ambient glows, and light 3D motion

## Agent Model

1. Chief of Staff: Orchestration and priority routing
2. Identity Agent: User model and capability map
3. Strategy Agent: Path ranking and opportunity scoring
4. Execution PM: Sprint scoping and task management
5. Opportunity Scout: Discovery and channel scanning
6. Output Agent: External-facing artifacts and draft generation

## Running

```bash
npm run dev
```

The app serves on port 5000 in development. Production build uses `npm run build`.
