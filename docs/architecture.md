# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Implement route components in `octofit-tracker/frontend/src/components` and use `src/api/client.ts` for all API URL construction and fetch behavior. Reuse accessible loading, empty, success, and error states across the four capabilities.
- Logic tier decision: Keep Express routes thin and put validation, aggregation, and recommendation behavior in explicit service functions under `octofit-tracker/backend/src/services`.
- Data tier decision: Define required Mongoose validation in the User, Team, Activity, and Workout models before seeding or API work. Use stable demo upserts and preserve unrelated data.
- Activity tracking approach: Implement and validate user/team references, create activities with computed positive points and `occurredAt`, and expose list and create behavior through `/api/activities`.
- Team management approach: Validate team names and mascots, default members to an empty array, and expose team creation/listing through `/api/teams`.
- Leaderboard approach: Aggregate activity points by team, sort totals descending, and assign 1-based ranks.
- Workout suggestions approach: Match a user by email, derive a pattern or goal from their recent activity, and return workouts ordered by that matching focus with a reason.

## Current implementation baseline

- Data contracts: 4 of 5 tests fail. User, Team, Activity, and Workout validation is incomplete; the idempotent seed test passes.
- API contracts: 4 of 4 tests fail. Activity and team creation return `501`, leaderboard is empty, and workout suggestions use the wrong recommendation.
- Presentation contracts: 15 of 15 tests fail. Capability pages remain placeholders and do not render data or accessible loading, empty, and error states.

## Smallest safe implementation order

1. Complete Mongoose validation and relationships for User, Team, Activity, and Workout.
2. Complete stable, idempotent seed data that preserves unrelated records.
3. Implement backend services and `/api` routes for activities, teams, leaderboard, and workout suggestions.
4. Run data and API contract tests, resolving failures capability by capability.
5. Implement shared frontend fetch behavior and the accessible states and data views for all routes.
6. Run frontend contract tests, then backend and frontend builds.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
