# Repetive People / Position OS
## CODEX_TASKLIST
Version: v0.1
Status: Implementation ticket list for Codex CLI

---

## Goal

Turn the PRD into a working MVP with a real product loop:

**Identity -> Frontier -> Sprint -> Artifact -> Review -> Updated Frontier**

This task list is ordered for implementation. Complete earlier phases before moving to later ones.

---

## Phase 0 — Project Setup

### Task 0.1 — Audit current repo structure
**Goal:** Understand what already exists and what is placeholder/demo-only.

**Deliverables:**
- inventory of current routes
- inventory of shared types
- inventory of current pages
- list of hardcoded demo logic
- list of localStorage usage
- list of current persistence points

**Acceptance criteria:**
- engineer can point to what is reusable vs what should be replaced
- all demo-only assumptions are documented

### Task 0.2 — Define target folder structure
**Goal:** Make the repo easier to scale.

**Suggested structure:**
```txt
client/
server/
  routes/
  services/
  storage/
shared/
  types/
  schema/
  logic/
```

**Acceptance criteria:**
- folder structure is agreed
- future work can be placed without ambiguity

---

## Phase 1 — Shared Domain Model

### Task 1.1 — Create shared TypeScript domain types
**Goal:** Define all core entities in one place.

**Entities:**
- User
- IdentityProfile
- FrontierNode
- Idea
- Sprint
- Task
- Artifact
- Review

**Acceptance criteria:**
- all entities exist in shared types
- client and server both import from shared definitions
- no duplicate domain type definitions remain

### Task 1.2 — Add schema validation for write operations
**Goal:** Ensure all create/update endpoints validate payloads.

**Deliverables:**
- Zod schemas for all write models
- request validation wrappers or middleware

**Acceptance criteria:**
- invalid payloads return structured errors
- all write endpoints validate before storage

### Task 1.3 — Add domain enums and status models
**Goal:** Keep statuses consistent across UI and backend.

**Examples:**
- frontier: suggested, saved, active, archived
- idea: inbox, promoted, archived
- sprint: planned, active, completed, paused, archived
- task: todo, doing, done
- artifact: draft, in_review, final

**Acceptance criteria:**
- status values are centralized
- UI does not hardcode string literals in multiple places

---

## Phase 2 — Storage Architecture

### Task 2.1 — Introduce storage interface
**Goal:** Decouple route logic from storage implementation.

**Deliverables:**
- storage interface for CRUD operations
- typed methods for each entity

**Acceptance criteria:**
- routes call the storage interface, not raw file logic
- interface can support JSON store now and Postgres later

### Task 2.2 — Implement JSON-backed persistent store
**Goal:** Make MVP state durable across refresh and server restart.

**Requirements:**
- file-backed JSON store
- atomic or safe writes where practical
- separate collections by entity
- stable ID generation
- timestamps on create/update

**Acceptance criteria:**
- data survives browser refresh
- data survives server restart
- corrupted writes are minimized

### Task 2.3 — Seed single-user profile safely
**Goal:** Keep MVP single-user-first without polluting domain logic.

**Requirements:**
- one seeded default user is acceptable
- avoid hardcoding `"demo"` throughout business logic
- keep single-user assumption isolated in one layer

**Acceptance criteria:**
- current user resolution is centralized
- future auth integration will not require major route rewrites

---

## Phase 3 — User + Identity

### Task 3.1 — Build user read/update endpoints
**Endpoints:**
- `GET /api/user`
- `PATCH /api/user`

**Acceptance criteria:**
- user profile can be loaded
- editable fields persist

### Task 3.2 — Build identity profile read/update endpoints
**Endpoints:**
- `GET /api/identity`
- `PATCH /api/identity`

**Fields to support:**
- skills
- priorRoles
- projects
- interests
- ambitionAreas
- proofAssets
- preferredArtifactTypes

**Acceptance criteria:**
- identity profile is editable
- values persist
- frontend can consume the profile cleanly

### Task 3.3 — Create identity summary service
**Goal:** Produce a compact identity summary for dashboard and recommendation logic.

**Output examples:**
- recurring themes
- transferable strengths
- ambition clusters

**Acceptance criteria:**
- service returns deterministic structured output
- dashboard can render summary without client-side duplication

---

## Phase 4 — Ideas Workspace

### Task 4.1 — Build ideas CRUD endpoints
**Endpoints:**
- `GET /api/ideas`
- `POST /api/ideas`
- `PATCH /api/ideas/:ideaId`

**Acceptance criteria:**
- ideas can be listed, created, and edited
- ideas persist to storage

### Task 4.2 — Build idea lifecycle actions
**Endpoints:**
- `POST /api/ideas/:ideaId/promote`
- `POST /api/ideas/:ideaId/archive`
- `POST /api/ideas/:ideaId/revive`

**Acceptance criteria:**
- idea state transitions are valid and persisted
- UI updates immediately from backend state

### Task 4.3 — Rewire frontend ideas page to backend state
**Goal:** Remove local-only behavior.

**Acceptance criteria:**
- no idea state depends on localStorage
- page works after refresh
- all idea mutations go through API

---

## Phase 5 — Frontier Engine

### Task 5.1 — Define frontier generation rules
**Goal:** Produce explainable adjacent paths.

**Inputs:**
- current role
- skills
- prior projects
- goals
- interests
- proof assets
- constraints

**Outputs per node:**
- title
- category
- rationale
- transferable skills
- missing signals
- first move
- recommended artifact
- relevance score
- confidence score

**Acceptance criteria:**
- frontier logic is documented
- outputs are structured and explainable

### Task 5.2 — Implement frontier generation service
**Goal:** Create at least 5 recommendations from user identity.

**Acceptance criteria:**
- service produces at least 5 nodes
- each node contains rationale and next move
- no placeholder lorem ipsum or fake intelligence

### Task 5.3 — Build frontier APIs
**Endpoints:**
- `GET /api/frontier`
- `POST /api/frontier/generate`
- `PATCH /api/frontier/:nodeId`
- `POST /api/frontier/:nodeId/save`
- `POST /api/frontier/:nodeId/activate`
- `POST /api/frontier/:nodeId/archive`

**Acceptance criteria:**
- generated nodes persist
- save/activate/archive actions work
- status transitions are valid

### Task 5.4 — Build frontier page
**Goal:** Turn frontier into a decision surface, not a decorative page.

**Page must show:**
- ranked node list or map
- detailed rationale panel
- transferable skills
- missing signals
- first move
- recommended artifact
- CTA to create sprint

**Acceptance criteria:**
- user can understand why a path is suggested
- user can save or activate a path
- user can start a sprint from a path

---

## Phase 6 — Sprint Studio

### Task 6.1 — Build sprint CRUD endpoints
**Endpoints:**
- `GET /api/sprints`
- `POST /api/sprints`
- `GET /api/sprints/:sprintId`
- `PATCH /api/sprints/:sprintId`
- `POST /api/sprints/:sprintId/start`
- `POST /api/sprints/:sprintId/complete`
- `POST /api/sprints/:sprintId/archive`

**Acceptance criteria:**
- sprint can be created from idea or frontier node
- sprint lifecycle persists

### Task 6.2 — Build task endpoints
**Endpoints:**
- `POST /api/sprints/:sprintId/tasks`
- `PATCH /api/tasks/:taskId`
- `POST /api/tasks/:taskId/complete`
- `POST /api/tasks/reorder`

**Acceptance criteria:**
- tasks are editable
- task completion persists
- task order can be updated

### Task 6.3 — Add sprint creation helper
**Goal:** Generate a structured sprint from a selected frontier path or idea.

**Generated fields:**
- title
- goal
- duration
- artifact target
- task list
- risks
- success criteria
- review date

**Acceptance criteria:**
- generated sprint is actionable
- task list is realistic for 7 or 14 days

### Task 6.4 — Build sprint UI
**Page must support:**
- sprint list
- sprint detail view
- editable tasks
- status controls
- linked artifact target

**Acceptance criteria:**
- sprint page is a real workspace, not a read-only dashboard

---

## Phase 7 — Artifacts / Proof of Work

### Task 7.1 — Build artifact CRUD endpoints
**Endpoints:**
- `GET /api/artifacts`
- `POST /api/artifacts`
- `GET /api/artifacts/:artifactId`
- `PATCH /api/artifacts/:artifactId`
- `POST /api/artifacts/:artifactId/generate`
- `POST /api/artifacts/:artifactId/publish`

**Acceptance criteria:**
- artifacts can be created and edited
- version and status are tracked

### Task 7.2 — Implement artifact generator scaffolds
**Goal:** Generate first-pass structure for common outputs.

**Artifact types:**
- PRD
- memo
- deck outline
- brief
- case study
- narrative

**Acceptance criteria:**
- each artifact type has a useful starter structure
- generated artifact links back to sprint or frontier path

### Task 7.3 — Build artifacts page
**Page must support:**
- artifact list
- artifact detail editor
- type and status display
- linkage to source sprint

**Acceptance criteria:**
- artifacts are searchable or filterable at basic level
- user can open and continue editing outputs

---

## Phase 8 — Review Loop

### Task 8.1 — Build review endpoints
**Endpoints:**
- `POST /api/reviews`
- `GET /api/reviews`

**Review fields:**
- linked sprint or frontier node
- outcome
- notes
- confidence delta
- next move

**Acceptance criteria:**
- review can be submitted and persisted
- review history is visible

### Task 8.2 — Implement recommendation update logic
**Goal:** Update frontier usefulness after user feedback.

**Rules:**
- boost accepted/completed paths
- reduce ignored or failed paths
- log rationale for ranking updates

**Acceptance criteria:**
- recommendation regeneration uses stored feedback
- updated frontier reflects prior reviews

### Task 8.3 — Build review page or review panel
**Acceptance criteria:**
- user can submit a review after completing a sprint
- user can see how reviews affect future suggestions

---

## Phase 9 — Dashboard Integration

### Task 9.1 — Build home dashboard
**Dashboard should show:**
- identity summary
- active frontier paths
- current sprint
- recent artifacts
- next recommended move

**Acceptance criteria:**
- dashboard reflects real backend state
- no major widget is demo-only

### Task 9.2 — Add cross-linking between surfaces
**Examples:**
- frontier node -> create sprint
- idea -> promote to sprint
- sprint -> artifact target
- review -> update frontier

**Acceptance criteria:**
- user can move through the full loop without dead ends

---

## Phase 10 — Cleanup and Hardening

### Task 10.1 — Remove demo-only logic from domain layer
**Goal:** Keep any single-user shortcuts isolated.

**Acceptance criteria:**
- no business rule depends on scattered hardcoded demo IDs
- storage and services are migration-ready

### Task 10.2 — Add error handling and empty states
**Acceptance criteria:**
- all pages handle loading, error, and empty states cleanly
- validation failures are visible and actionable

### Task 10.3 — Add migration-ready storage seams
**Goal:** Prepare for future Postgres + Drizzle move.

**Acceptance criteria:**
- JSON store can be swapped with minimal route changes
- storage interface covers current entity operations

### Task 10.4 — Add smoke tests or basic integration tests
**Focus areas:**
- persistence survives restart
- CRUD works for all core entities
- sprint/task transitions remain valid

**Acceptance criteria:**
- core loop has test coverage or scripted verification

---

## MVP Acceptance Checklist

The MVP is complete when all of the following are true:

- user can edit identity profile
- system can generate at least 5 frontier recommendations
- each frontier recommendation has a real explanation
- user can save or activate a frontier node
- user can create a sprint from an idea or frontier node
- user can edit tasks and mark at least one done
- user can create or generate an artifact
- user can submit a review
- reviews influence future recommendations
- all state survives refresh and server restart

If any item above is false, MVP is not complete.

---

## Implementation Rules for Codex

- prioritize working CRUD over styling
- avoid product theater and placeholder-only surfaces
- keep recommendation logic explainable
- keep storage swappable
- validate all write endpoints
- avoid duplicating business rules in frontend and backend
- preserve a clean path to Postgres later
- build the smallest real loop before adding breadth

---

## Suggested Immediate Execution Order

1. shared types + Zod schemas
2. storage interface
3. JSON persistent store
4. user + identity APIs
5. ideas APIs and UI rewiring
6. frontier generation service + APIs
7. sprint + task APIs and UI
8. artifact APIs + editor page
9. review APIs + feedback loop
10. dashboard integration
11. cleanup and test pass

---

## Expected Outcome

At the end of this task list, the product should no longer feel like a concept deck or static prototype.
It should function as a real single-user Position OS that helps a person:
- understand adjacent opportunities
- choose a path
- execute a sprint
- generate proof-of-work
- improve future recommendations through feedback

