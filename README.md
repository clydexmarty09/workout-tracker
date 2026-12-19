# Workout Tracker

A full-stack web app for building workout routines, recording training sessions, and reviewing previous lifts. Built with Next.js, TypeScript, and PostgreSQL, with a responsive interface designed for use during a workout.

## Features

- **Personal exercise library:** Create exercises to use across workout routines.
- **Workout editor:** Create routines, change names and labels, and add or remove exercises without deleting them from the library.
- **Exercise selection:** Select multiple exercises through a shared picker that highlights selections and excludes exercises already assigned to a routine.
- **Session logging:** Start or resume a workout, record sets, weights, and reps, then complete or cancel the session.
- **Workout history:** Review completed sessions and previous lifting performance.
- **User accounts:** Register and sign in to access personal exercises, routines, and workout records.

## Demo account

Sign in with either the username or email below:

| Field | Value |
| --- | --- |
| Username | `demo` |
| Email | `demo@demo.com` |
| Password | `Pass12345` |

To explore the app, open a routine, edit its exercises, log a workout session, and review it in workout history.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS |
| Framework and backend | Next.js App Router and API route handlers |
| Database | PostgreSQL, accessed through `pg` |
| Authentication | bcrypt password hashing and database-backed session cookies |

## Implementation highlights

- **Reusable components:** The create-workout and edit-workout forms share an exercise picker. Parent components manage data and selection state, while the picker handles presentation and selection events.
- **Relational data model:** Workout templates connect to exercises through a join table. Training sessions and recorded sets are stored separately from templates.
- **Server-side access checks:** API handlers use the authenticated user's ID to scope access to workout records. Database queries use parameterized SQL.
- **Session authentication:** Login creates a database session and an HTTP-only cookie. Authentication checks the session's expiry before returning the current user.

## Run locally

Requirements: Node.js 20.9 or later, npm, and PostgreSQL.

Run these commands from the application directory containing `package.json`:

```bash
npm ci
```

Create `.env.local` in that directory with your database connection:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/workout_tracker
```

**Database setup:** The repository does not currently include schema or migration scripts. A compatible database must be provisioned before using account or workout features; starting the app does not create its tables.

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000). The demo account must already exist in the connected database; it is not created automatically.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |
