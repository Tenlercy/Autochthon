# User Guideline Report

## Product

**Autochthon V1.0** is a single-user growth operating system.

It is designed to move a user through this loop:

**Identity -> Frontier -> Sprint -> Output -> Review**

In the current MVP, the product is strongest at:

- capturing identity and ambition signals
- turning those signals into a personalized workspace
- launching an autopilot-generated sprint from a frontier path
- tracking sprint tasks and progress persistently

---

## Where To Start

Run the app locally and open:

`http://localhost:5000`

If this is your first session, the product will route you into onboarding automatically.

---

## Core Surfaces

### 1. Onboarding

Use the **Onboarding** page to enter:

- your current role
- years of experience
- domain
- self-description
- what you want to become
- what you want to build
- the frontier that interests you
- past projects
- core skills
- weekly constraints and working style

This step unlocks personalization across the rest of the app.

### 2. Identity

After onboarding, open the **Identity** page.

This is the editable system-of-record for:

- transferable strengths
- prior roles
- projects
- interests
- ambition areas
- proof assets
- preferred artifact types

The system also produces an identity summary showing:

- recurring themes
- transferable strengths
- ambition clusters

Use this page whenever the recommendations feel too generic or incomplete.

### 3. Frontier Map

Open **Frontier Map** to review adjacent paths.

Each node represents a plausible next move connected to your current role.

Use the map to:

- understand which path is closest to your current position
- compare adjacent directions
- choose a path worth testing now

If a node is unlocked, you can use it immediately.

### 4. Autopilot Launch

Unlocked frontier nodes now support **Launch autopilot sprint**.

When you launch autopilot, the system:

- creates a new active sprint
- names the sprint around the selected path
- generates a first task set
- moves existing active seeded sprints back to upcoming
- saves the sprint so it survives refresh and restart

Use autopilot when you want the product to stop recommending and start structuring execution.

### 5. Projects

Open **Projects** to manage active and upcoming sprints.

This page shows:

- sprint status
- sprint output target
- task ownership
- progress
- autopilot-created sprint badges

Each task can be advanced directly in the UI.

Current task flow is:

- `pending -> active -> done -> blocked -> pending`

### 6. Ideas

Use **Ideas** for a lighter-weight holding area before you commit to a sprint.

This is useful when:

- the direction is still fuzzy
- you want to save multiple options
- you are not ready to activate autopilot yet

---

## Recommended First Session

1. Complete onboarding fully instead of filling only the minimum.
2. Open Identity and improve the profile lists.
3. Open Frontier Map and compare the unlocked nodes.
4. Pick one path and launch autopilot.
5. Open Projects and work the active sprint tasks.
6. Use Ideas for overflow options that are not worth activating yet.

---

## Best Practices

- Be specific in onboarding. Vague inputs produce generic frontier paths.
- Keep Identity current. This is the main correction surface for personalization.
- Use one active path at a time. The MVP is optimized for focused motion, not parallel exploration.
- Treat autopilot as a structuring system, not a decision-maker. You still choose the path.
- Use the generated sprint as a draft. Adjust task states as reality changes.

---

## Current MVP Limits

The current product is not fully autonomous yet.

What it does well now:

- personalized onboarding
- persistent identity profile
- persistent ideas
- persistent sprints and task progress
- autopilot sprint creation from frontier choices

What still needs manual or future work:

- artifact generation and storage
- formal review records
- recommendation updates based on completed outcomes
- real auth and multi-user support
- full Postgres-backed runtime persistence

Autopilot currently creates a sprint automatically, but it does **not** yet complete artifacts or reviews end-to-end.

---

## Troubleshooting

If the app feels generic:

- revisit **Onboarding**
- add more detail on **Identity**
- make skills, projects, and ambition areas more concrete

If you do not see personalized pages:

- confirm onboarding is complete
- refresh the page
- check whether the dev server is running

If a sprint does not appear after launching autopilot:

- open **Projects**
- refresh once
- verify the selected frontier node was unlocked

---

## Short Usage Summary

Use the product like this:

1. describe who you are
2. clarify what you want
3. inspect adjacent paths
4. launch one path into an autopilot sprint
5. execute the sprint
6. return to identity and frontier as your position changes
