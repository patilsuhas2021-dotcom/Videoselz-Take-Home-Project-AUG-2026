# AI Collaboration & Prompt Engineering Log

This file documents the real interactions and conversations with AI assistants during the development of the **Videoselz Shoppable Video Analytics Dashboard**, as required by the technical evaluation guidelines.

---

## Entry 1: Phase 1 — Project Analysis & Architecture Design

**Tool Used:**  
Gemini 3.7 Flash

**Context/Task:**  
Analyzing the Videoselz Take-Home assignment requirements, inspecting the repository, and designing the full-stack architecture and implementation plan.

**Exact Prompt Used:**  
```text
# Videoselz Full Stack Developer Take-Home Project

I need you to help me implement the attached Videoselz Take-Home Project.

The official assignment is approximately a 7–8 hour Full Stack Developer technical evaluation.

IMPORTANT:
The attached assignment document is the source of truth for the requirements.

Before writing any code:

1. Read and analyze the assignment carefully.
2. Inspect the existing repository/workspace.
3. Map every assignment requirement to an implementation task.
4. Identify any ambiguity instead of silently inventing requirements.
5. Propose the architecture and implementation plan.
6. Do NOT implement the entire project in one step.

I will review every line of AI-generated code, as required by the assignment, so the implementation must be understandable and explainable.

[... Official Assignment Requirements ...]

20. Development Phases
Implement the project in phases.
## Phase 1 — Analyze
Inspect the repository and assignment.
Do not write implementation code yet.
...
STOP after Phase 1.
Wait for my confirmation.
```

**Outcome & Adjustments:**  
- Performed thorough repository inspection (noting a clean slate workspace with Node v24.19.0 and npm 10.8.0).
- Produced a comprehensive requirement checklist mapping every requirement to technical components.
- Formulated a layered architecture (`Routes -> Controllers -> Services -> Database`) for the backend and a modular React frontend structure with CSS Modules / clean CSS (no Tailwind).
- Formulated the SQL aggregation strategy using `LEFT JOIN` and conditional `SUM(CASE WHEN ...)` to count views, clicks, and add_to_cart conversions while preserving zero-engagement videos.
- Created `implementation_plan.md` artifact and awaited user review and approval before proceeding.

---

## Entry 2: Phase 2 — SQLite Database Setup & Seeding

**Tool Used:**  
Gemini 3.7 Flash

**Context/Task:**  
Designing and implementing the normalized SQLite database schema, foreign keys, performance indexes, migration scripts, realistic seed dataset, and verification routines.

**Exact Prompt Used:**  
```text
Phase 1 analysis is approved.

Proceed to Phase 2 — SQLite Database Setup & Seeding.

Before making changes, follow the architecture and requirements you identified in Phase 1.

Implement only Phase 2 for now.

## Phase 2 Requirements

Create the SQLite database layer with:

### 1. Products table
Fields:
* id
* name
* price
* created_at

### 2. Videos table
Fields:
* id
* product_id
* video_url
* title
`product_id` must be a foreign key referencing `products.id`.

### 3. Engagement Events table
Fields:
* id
* video_id
* event_type
* timestamp
`video_id` must be a foreign key referencing `videos.id`.
Valid event types:
* view
* click
* add_to_cart
Enable:
PRAGMA foreign_keys = ON;

### 4. Indexes
Create appropriate indexes for:
* videos.product_id
* engagement_events.video_id
* engagement_events.event_type

### 5. Database initialization
Create the database initialization/migration mechanism.
It must be possible for a new developer to initialize the database from a clean checkout using a documented npm command.

### 6. Seed data
Create realistic seed data containing:
* multiple products
* multiple videos
* multiple engagement events
* different distributions of view/click/add_to_cart events
* at least one video with ZERO engagement events

The zero-event video is important because the analytics API will later need to demonstrate that a LEFT JOIN correctly includes videos with no events.

### 7. Database architecture
Follow the Phase 1 structure:
server/
├── db/
│   ├── schema.sql
│   ├── database.js
│   ├── migrate.js
│   └── seed.js

Use the existing architecture unless there is a strong technical reason to change it.

### 8. Verification
After implementation:
1. Run the database initialization/migration command.
2. Run the seed command.
3. Verify that all three tables exist.
4. Verify foreign keys are enabled.
5. Verify the indexes exist.
6. Verify the seed data exists.
7. Verify at least one video has zero engagement events.
8. Run any relevant tests.

Do not claim anything passed unless you actually executed it.

### 9. AI Prompting Log
Update AI_PROMPTING.md with this interaction.

### 10. Git
After Phase 2 is successfully implemented and verified, create a descriptive commit:
feat: add sqlite database schema and seed data

Do not proceed to Phase 3 yet.
```

**Outcome & Adjustments:**  
- Initialized SQLite schema with tables `products`, `videos`, and `engagement_events` ensuring `PRAGMA foreign_keys = ON` on all connections.
- Configured check constraint for `event_type IN ('view', 'click', 'add_to_cart')`.
- Added indexes on foreign keys (`idx_videos_product_id`, `idx_events_video_id`) and event type (`idx_events_event_type`) to optimize aggregation queries.
- Built a realistic seed dataset with 6 products, 8 shoppable videos, and 45+ engagement events across diverse realistic conversion funnels, ensuring at least one video has exactly zero events.
- Created `migrate.js` and `seed.js` executable via npm scripts `npm run db:migrate` and `npm run db:seed`.
- Verified table creations, foreign key enforcement, indexes, and zero-event video via automated database verification script.

---

## Entry 3: Phase 3 — POST /api/events Implementation & Testing

**Tool Used:**  
Gemini 3.7 Flash

**Context/Task:**  
Implementing and testing the `POST /api/events` endpoint with layered architecture (`Routes -> Controllers -> Services -> Database`), request validation, foreign-key existence checking, and automated + manual test suites.

**Exact Prompt Used:**  
```text
Phase 2 is approved.

Proceed to Phase 3 — POST /api/events Implementation & Testing.

Do NOT proceed to Phase 4 after completing this phase.

## Objective

Implement and fully test:

POST /api/events

This endpoint must ingest a new engagement event and store it in the SQLite database.

---

# 1. API Contract

Endpoint:
POST /api/events

Request body:
{
"videoId": 1,
"eventType": "view"
}

Valid event types:
* view
* click
* add_to_cart

---

# 2. Validation Requirements

The endpoint must validate:

### videoId
* Must be provided.
* Must be a valid number/integer.
* Must reference an existing video.

### eventType
* Must be provided.
* Must be one of:
  * view
  * click
  * add_to_cart

Reject invalid event types.
Do not rely only on the database CHECK constraint.
Application-level validation should provide a clear API error response.

---

# 3. Expected HTTP Responses

### Successful request
Return: HTTP 201 Created with JSON response

### Invalid request
Return: HTTP 400 Bad Request

### Video does not exist
Return: HTTP 404 Not Found

### Server/database error
Return: HTTP 500 Internal Server Error

---

# 4. Architecture
Follow the Phase 1 architecture:
Routes -> Controller -> Service -> Database

---

# 7. Testing
Create backend tests using the testing framework already selected in Phase 1.
Test at least Tests 1 through 8.

---

# 10. Manual Testing
In addition to automated tests, manually test the endpoint using curl/API client.

---

# 11. AI_PROMPTING.md
Update AI_PROMPTING.md with this exact interaction.

---

# 12. Git
After all Phase 3 tests pass, create this commit:
feat: implement engagement events API
```

**Outcome & Adjustments:**  
- Built layered architecture:
  - `server/src/middleware/validator.js`: Validates input types, integer constraints, and `['view', 'click', 'add_to_cart']` whitelist.
  - `server/src/services/eventService.js`: Checks video existence in SQLite using parameterized queries, inserts event with timestamp, and returns formatted record.
  - `server/src/controllers/eventController.js`: Handles HTTP status codes (`201`, `400`, `404`, `500`) and delegates errors to centralized error handler.
  - `server/src/middleware/errorHandler.js`: Sanitizes error responses, hiding internal stack traces from clients.
  - `server/src/routes/eventRoutes.js` and `server/src/app.js`: Clean REST routing with CORS and JSON middleware.
- Configured Node test runner with Supertest in `server/tests/events.test.js`, passing all 9 unit and integration tests.
- Executed manual HTTP requests against running server verifying 201 responses, 400 validation failures, and 404 nonexistent video handling.

