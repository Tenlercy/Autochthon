# Repetive People
## Codex CLI Build Spec
Version: v0.3
Status: MVP implementation brief

---

## 1. Source Intent

This document converts the uploaded **Repetive People Product Positioning + PRD v0.2 + UI Build Spec** into a Codex CLI-friendly implementation document.

The original PRD defines Repetive People as:
- a human-centered potential amplifier for high-tech knowledge workers
- a growth operating system built around a single human node
- a product that helps users see adjacent paths, organize ideas, run sprints, and generate outputs
- a system designed to expand a user’s frontier rather than replace them

This document rewrites that vision into a buildable engineering spec.

---

## 2. Product Summary

**Repetive People** is an AI-native personal operating system for high-agency professionals.

It helps a user:
- understand their current position
- discover adjacent roles, projects, and opportunities
- convert vague ideas into structured execution sprints
- generate proof-of-work artifacts that expand career and venture possibilities

This is not:
- a generic chatbot
- an agent marketplace
- a social network
- a team collaboration suite first

This is:
- a single-user-first growth system
- a position expansion engine
- a tool for converting latent capability into visible proof-of-work

Core promise:

**Keep your role. Expand your frontier.**

---

## 3. Product Goal

Build a usable MVP that closes this loop:

**Identity -> Frontier -> Sprint -> Artifact -> Review -> Updated Frontier**

The system must help users:
1. see what they can realistically become next
2. choose one adjacent path
3. execute a short sprint
4. produce a usable artifact
5. learn from the result
6. improve future recommendations

Success is not “futuristic UI.”
Success is repeatable conversion from:
- ambiguity -> direction
- direction -> execution
- execution -> proof
- proof -> position expansion

---

## 4. Target User

### Primary User
A high-agency knowledge worker who:
- already has some work history, portfolio, or project experience
- feels under-positioned relative to their actual capability
- wants to expand into adjacent roles, projects, or founder/operator paths
- values structure, leverage, and output

### Example Archetypes
- product designer -> product strategist
- architect -> AI systems / design technologist
- PM -> founder / operator
- engineer -> advisor / builder / product lead
- researcher -> product thinker / venture builder

### MVP Exclusions
Do not optimize first for:
- students with no experience
- broad consumer social use
- enterprise IT/admin workflows
- multi-user collaboration
- recruiters or managers as primary users

This is a **single-user-first product**.

---

## 5. Product Thesis

The market has many tools for:
- chatting
- note-taking
- task management
- content generation

But very few tools help a user answer:

- What am I adjacent to?
- Why does that path fit me?
- What is the lowest-risk first move?
- What should I build next to unlock it?
- How do I convert my current role into more possible positions?

Repetive People should become the system that answers those questions.

---

## 6. MVP Scope

The MVP should focus on **3 core surfaces**.

### A. Frontier
A decision surface showing adjacent paths the user can realistically move into.

Each frontier node should answer:
- what this path is
- why it is adjacent to the user
- what transferable skills support it
- what is missing
- what the lowest-risk first move is
- what proof-of-work can unlock this path

### B. Sprint Studio
A workspace that converts an idea or frontier path into a 7-day or 14-day sprint.

Each sprint should include:
- goal
- tasks
- milestone checkpoints
- risks
- output artifact target
- status

### C. Proof / Outputs
A repository of generated or completed artifacts.

Artifacts may include:
- PRD
- memo
- pitch deck outline
- landing page brief
- portfolio case study
- strategy note
- job narrative
- founder narrative

---

## 7. Non-Goals for MVP

Do not build these first:
- multi-user collaboration
- permissions / roles / team admin
- social feed
- agent marketplace
- advanced visual polish
- enterprise auth
- heavy workflow automation
- massive opportunity aggregation
- perfect production infrastructure before validating usage

Priority is:
**working product loop over platform breadth**

---

## 8. Core Product Loop

### Step 1: Identity Intake
Capture:
- current role
- prior roles
- skills
- notable projects
- interests
- ambitions
- constraints
- preferred output types

System produces:
- capability signals
- recurring themes
- strengths
- ambition clusters
- possible adjacent paths

### Step 2: Frontier Generation
Generate ranked adjacent positions across 4 categories:
- role adjacency
- project adjacency
- venture adjacency
- influence adjacency

Each frontier node should include:
- title
- category
- rationale
- transferable skills
- missing signals
- first move
- recommended artifact
- relevance score
- confidence score

### Step 3: Sprint Creation
User selects a frontier node or idea.

System generates:
- sprint title
- sprint duration
- task list
- artifact target
- success criteria
- risks
- review date

### Step 4: Artifact Production
System helps the user produce a tangible output.

### Step 5: Review
User reviews the outcome and the system updates future recommendations.

---

## 9. Information Architecture

### MVP Navigation
Keep navigation tight. Prefer these pages:
- `/`
- `/frontier`
- `/ideas`
- `/sprints`
- `/artifacts`
- `/reviews`

Optional:
- `/profile` or `/identity`

Do not over-expand nav before the core loop works.

---

## 10. Core Data Model

Use shared TypeScript types between client and server.

### User
```ts
type User = {
  id: string;
  name: string;
  email?: string;
  currentRole: string;
  bio?: string;
  goals: string[];
  constraints: string[];
  createdAt: string;
  updatedAt: string;
};
```

### IdentityProfile
```ts
type IdentityProfile = {
  userId: string;
  skills: string[];
  priorRoles: string[];
  projects: string[];
  interests: string[];
  ambitionAreas: string[];
  proofAssets: string[];
  preferredArtifactTypes: string[];
  updatedAt: string;
};
```

### FrontierNode
```ts
type FrontierNode = {
  id: string;
  userId: string;
  title: string;
  category: "role" | "project" | "venture" | "influence";
  rationale: string;
  transferableSkills: string[];
  missingSignals: string[];
  firstMove: string;
  recommendedArtifact: string;
  relevanceScore: number;
  confidenceScore: number;
  status: "suggested" | "saved" | "active" | "archived";
  createdAt: string;
  updatedAt: string;
};
```

### Idea
```ts
type Idea = {
  id: string;
  userId: string;
  title: string;
  description: string;
  tags: string[];
  source: "manual" | "frontier" | "review";
  linkedFrontierNodeId?: string;
  status: "inbox" | "promoted" | "archived";
  createdAt: string;
  updatedAt: string;
};
```

### Sprint
```ts
type Sprint = {
  id: string;
  userId: string;
  title: string;
  goal: string;
  durationDays: 7 | 14;
  linkedIdeaId?: string;
  linkedFrontierNodeId?: string;
  artifactTarget: string;
  successCriteria: string[];
  risks: string[];
  status: "planned" | "active" | "completed" | "paused" | "archived";
  reviewDate?: string;
  createdAt: string;
  updatedAt: string;
};
```

### Task
```ts
type Task = {
  id: string;
  sprintId: string;
  title: string;
  description?: string;
  order: number;
  status: "todo" | "doing" | "done";
  createdAt: string;
  updatedAt: string;
};
```

### Artifact
```ts
type Artifact = {
  id: string;
  userId: string;
  sprintId?: string;
  type: "prd" | "memo" | "deck" | "brief" | "case_study" | "narrative";
  title: string;
  content: string;
  status: "draft" | "in_review" | "final";
  version: number;
  createdAt: string;
  updatedAt: string;
};
```

### Review
```ts
type Review = {
  id: string;
  userId: string;
  sprintId?: string;
  frontierNodeId?: string;
  outcome: "win" | "partial" | "miss";
  notes: string;
  confidenceDelta: number;
  nextMove?: string;
  createdAt: string;
};
```

---

## 11. Persistence Strategy

### MVP Persistence
For MVP, durable local persistence is acceptable.

Use:
- JSON-backed storage
- file-based persistence
- data survives refresh
- data survives server restart

### Later Architecture
Later, migrate to:
- Postgres
- Drizzle ORM / migrations

Do not block MVP on perfect production infra.

### Important Principle
Storage must be **swappable**.

Create a storage abstraction so JSON persistence can be replaced by Postgres later without rewriting route logic.

---

## 12. Required Backend Capabilities

The backend must support:
1. user profile persistence
2. identity profile persistence
3. frontier generation and storage
4. ideas CRUD
5. sprints CRUD
6. tasks CRUD
7. artifacts CRUD
8. reviews submission and retrieval
9. recommendation updates after review

---

## 13. API Design

Base path: `/api`

### User
- `GET /api/user`
- `PATCH /api/user`

### Identity
- `GET /api/identity`
- `PATCH /api/identity`

### Frontier
- `GET /api/frontier`
- `POST /api/frontier/generate`
- `PATCH /api/frontier/:nodeId`
- `POST /api/frontier/:nodeId/save`
- `POST /api/frontier/:nodeId/activate`
- `POST /api/frontier/:nodeId/archive`

### Ideas
- `GET /api/ideas`
- `POST /api/ideas`
- `PATCH /api/ideas/:ideaId`
- `POST /api/ideas/:ideaId/promote`
- `POST /api/ideas/:ideaId/archive`
- `POST /api/ideas/:ideaId/revive`

### Sprints
- `GET /api/sprints`
- `POST /api/sprints`
- `GET /api/sprints/:sprintId`
- `PATCH /api/sprints/:sprintId`
- `POST /api/sprints/:sprintId/start`
- `POST /api/sprints/:sprintId/complete`
- `POST /api/sprints/:sprintId/archive`

### Tasks
- `POST /api/sprints/:sprintId/tasks`
- `PATCH /api/tasks/:taskId`
- `POST /api/tasks/:taskId/complete`
- `POST /api/tasks/reorder`

### Artifacts
- `GET /api/artifacts`
- `POST /api/artifacts`
- `GET /api/artifacts/:artifactId`
- `PATCH /api/artifacts/:artifactId`
- `POST /api/artifacts/:artifactId/generate`
- `POST /api/artifacts/:artifactId/publish`

### Reviews
- `GET /api/reviews`
- `POST /api/reviews`

---

## 14. Frontend Requirements

### Home `/`
Must show:
- user identity summary
- active frontier paths
- active sprint
- recent artifacts
- next recommended move

### Frontier `/frontier`
Must support:
- ranked list or map of frontier nodes
- click into node details
- save / activate / archive
- create sprint from node

### Ideas `/ideas`
Must support:
- idea inbox
- create idea
- edit idea
- promote to sprint
- archive / revive

### Sprints `/sprints`
Must support:
- sprint list
- sprint detail view
- edit sprint
- task list
- artifact target
- state transitions

### Artifacts `/artifacts`
Must support:
- artifact list
- artifact detail editor
- version display
- linked sprint visibility

### Reviews `/reviews`
Must support:
- review history
- submit review
- display recommendation update summary

---

## 15. Recommendation / Intelligence Layer

Do not fake intelligence with generic labels.

Every recommendation must provide:
- a clear explanation
- a reason it fits this user
- a specific first move
- a proof-of-work suggestion

### Frontier Recommendation Inputs
Use:
- current role
- past roles
- skills
- projects
- interests
- goals
- constraints
- existing proof assets

### Frontier Recommendation Outputs
Each frontier node should contain:
- title
- category
- explanation
- transferable skills
- missing signals
- first move
- suggested artifact
- confidence score
- relevance score

### Sprint Generation Rules
Use:
- chosen frontier path or idea
- time budget
- preferred artifact type
- user constraints
- realistic scope control

### Review Update Rules
- increase weights for accepted/completed paths
- reduce weights for ignored/failed paths
- store feedback history
- explain why future ranking changed

---

## 16. UX Principles

1. clarity over spectacle
2. decision support over decoration
3. outputs over endless chat
4. structured action over vague inspiration
5. one-user mastery before multi-user complexity
6. show adjacent possibility, not abstract hype
7. keep the user moving toward a concrete artifact

The product should feel:
- calm
- directional
- credible
- structured
- ambitious but grounded

---

## 17. Technical Principles

- TypeScript end-to-end
- shared types between client and server
- schema validation for all write endpoints
- storage abstraction layer
- modular service layer
- migration-friendly architecture
- avoid hardcoded demo behavior in domain logic
- avoid route-level business logic sprawl

### Suggested Folder Structure
```txt
client/
server/
shared/
  types/
  schema/
  logic/
  prompts/
```

### Suggested Server Structure
```txt
server/
  routes/
  services/
    frontier-service.ts
    sprint-service.ts
    artifact-service.ts
    review-service.ts
    identity-service.ts
  storage/
    storage-interface.ts
    json-storage.ts
    postgres-storage.ts
```

---

## 18. MVP Acceptance Criteria

The MVP is complete when a user can:
1. create or edit their identity profile
2. receive at least 5 frontier recommendations with explanations
3. save one frontier node
4. turn a frontier node or idea into a sprint
5. edit sprint tasks
6. complete at least one task
7. generate at least one artifact
8. submit a review
9. see recommendations updated after review
10. refresh the browser and keep all state
11. restart the server and keep all state

If these conditions are not met, MVP is not complete.

---

## 19. Roadmap

### Phase 1: Make it real
Focus on:
- durable storage
- identity profile
- frontier generation
- ideas CRUD
- sprint/task CRUD
- artifact CRUD
- review loop

### Phase 2: Make it smart
Focus on:
- better ranking logic
- better rationale generation
- review-driven tuning
- stronger artifact generation templates
- clearer first-move recommendations

### Phase 3: Make it defendable
Focus on:
- long-term user memory
- stronger position graph
- benchmark patterns by user type
- artifact-to-position feedback loop
- differentiated recommendation quality

---

## 20. Priority Order for Codex

Implement in this order:
1. shared types and schema validation
2. storage interface abstraction
3. JSON-backed persistent store
4. user and identity APIs
5. ideas APIs
6. frontier generation service and APIs
7. sprint APIs
8. task APIs
9. artifact APIs
10. review APIs
11. frontend rewiring to backend data
12. cleanup of hardcoded demo logic
13. migration-ready architecture for Postgres

Do not start with visual polish.

---

## 21. Explicit Build Instructions for Codex

When implementing:
- prioritize working CRUD over placeholder UI
- prioritize persistence over styling
- prefer explainable recommendation objects over vague AI copy
- preserve swappable storage architecture
- centralize recommendation logic in service layer
- keep routes thin
- do not introduce multi-user auth yet unless explicitly requested
- do not overbuild collaboration features
- do not hide incomplete features behind fake dashboards
- keep the product grounded in real user actions and saved state

If ambiguous, prefer the option that strengthens:
- durability
- actionability
- artifact creation
- recommendation clarity
- future migration safety

---

## 22. Product Definition of Success

Success is not:
- “looks like a futuristic agent app”
- “has many pages”
- “has many agent cards”

Success is:
- the user sees meaningful adjacent possibilities
- the user commits to one path
- the user executes a sprint
- the user creates proof-of-work
- the system becomes more useful after each cycle

The product should help one person become more strategically legible:
- to themselves
- to collaborators
- to employers
- to the market

---

## 23. Short Prompt for Codex CLI

Use this as a direct Codex prompt if needed:

Build an MVP called “Repetive People.”

It is a single-user AI-native personal operating system that helps a user move through this loop:

Identity -> Frontier -> Sprint -> Artifact -> Review -> Updated Frontier

Core surfaces:
1. Frontier: ranked adjacent role/project/venture/influence paths with rationale, transferable skills, missing signals, first move, and recommended artifact.
2. Sprint Studio: create and manage 7-day or 14-day sprints from an idea or frontier node, including editable tasks, risks, success criteria, and artifact target.
3. Artifacts: store and edit outputs like PRDs, memos, decks, briefs, case studies, and narratives.
4. Reviews: allow the user to record outcomes and update future recommendations.

Use TypeScript end-to-end.
Use shared types between client and server.
Use schema validation for write endpoints.
Use durable JSON-backed storage first, but keep storage architecture swappable so it can later move to Postgres + Drizzle.

Required entities:
User, IdentityProfile, FrontierNode, Idea, Sprint, Task, Artifact, Review.

Required APIs:
- user + identity read/update
- ideas CRUD + promote/archive/revive
- frontier list + generate + save/activate/archive
- sprint CRUD + start/complete/archive
- task create/update/complete/reorder
- artifact CRUD + generate/publish
- review submit + list

MVP acceptance criteria:
- user can edit identity
- system generates at least 5 frontier recommendations
- user can save one frontier node
- user can convert a frontier node or idea into a sprint
- user can edit and complete tasks
- user can generate at least one artifact
- user can submit a review
- recommendation state updates after review
- all state survives refresh and server restart

Do not focus on styling first.
Do not build fake product theater.
Prioritize real CRUD, explainable recommendation logic, durable persistence, and migration-ready architecture.

