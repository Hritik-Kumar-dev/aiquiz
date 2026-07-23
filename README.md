# Keen

Keen is an AI-assisted quiz app that creates focused practice sessions and turns the result into a short revision plan.

## Features

- Gemini-generated quizzes through the Vercel AI SDK
- Curated offline question bank when Gemini is not configured
- Email and password authentication with Better Auth
- Protected dashboard with personal quiz history and progress summaries
- Clickable session reports with charts and cached Gemini-assisted reviews
- Three subjects, adjustable difficulty, and 5–30 question sessions
- Early session completion with attempted, incorrect, and skipped breakdowns
- Accessible, one-question-at-a-time quiz flow
- Score, explanations, and revision recommendations
- Quiz-session persistence with Prisma and PostgreSQL
- Responsive interface built with Tailwind CSS and shadcn/ui

## Stack

- Next.js 16 with the App Router
- React 19 and TypeScript
- Tailwind CSS 4
- shadcn/ui with Base UI
- Vercel AI SDK and Google Gemini 3.6 Flash
- Better Auth
- Prisma ORM 7 and PostgreSQL
- pnpm

## Setup

Requirements:

- Node.js 20.19 or newer
- pnpm 10
- A PostgreSQL database
- A Gemini API key from Google AI Studio (optional; the demo bank works without it)

Install dependencies:

```bash
pnpm install
```

Copy the environment template:

```bash
cp .env.example .env
```

Update `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL`. Add
`GOOGLE_GENERATIVE_AI_API_KEY` to enable live Gemini quiz generation. Generate
the auth secret with:

```bash
openssl rand -base64 32
```

Generate the Prisma client and apply the database migration:

```bash
pnpm db:generate
pnpm db:migrate
```

Start the app:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma |
| `BETTER_AUTH_SECRET` | Yes | Secret used to sign authentication data |
| `BETTER_AUTH_URL` | Yes | Public base URL, such as `http://localhost:3000` locally |
| `GOOGLE_GENERATIVE_AI_API_KEY` | No | Enables Gemini-generated quizzes |
| `GOOGLE_GENERATIVE_AI_MODEL` | No | Overrides the default `gemini-3.6-flash` model |
| `GEMINI_API_KEY` | No | Supported fallback name for the Gemini key |

## Commands

```bash
pnpm dev          # Run the development server
pnpm build        # Create a production build
pnpm start        # Run the production server
pnpm lint         # Run ESLint
pnpm db:generate  # Generate Prisma Client
pnpm db:migrate   # Apply migrations in development
pnpm db:studio    # Open Prisma Studio
```

## How generation works

`POST /api/quiz` validates the authenticated user and the requested subject,
topic, difficulty, and question count. When a Gemini key is present, it uses
structured output from Gemini 3.6 Flash and validates the result before
returning it. If generation is unavailable, the client automatically opens the
matching curated demo quiz.

Completed sessions are associated with the signed-in user, stored in
PostgreSQL, and displayed in the dashboard and history views.
