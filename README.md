# Keen

Keen is an AI-assisted quiz app that creates focused practice sessions and turns the result into a short revision plan.

## Features

- Gemini-generated quizzes through the Vercel AI SDK
- Curated offline question bank when Gemini is not configured
- Three subjects and adjustable difficulty
- Accessible, one-question-at-a-time quiz flow
- Score, explanations, and revision recommendations
- Quiz-session persistence with Prisma and PostgreSQL
- Responsive interface built with Tailwind CSS and shadcn/ui

## Stack

- Next.js 16 with the App Router
- React 19 and TypeScript
- Tailwind CSS 4
- shadcn/ui with Base UI
- Vercel AI SDK and Google Gemini 2.5 Flash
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

Update `DATABASE_URL`. Add `GOOGLE_GENERATIVE_AI_API_KEY` to enable live Gemini quiz generation.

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
| `GOOGLE_GENERATIVE_AI_API_KEY` | No | Enables Gemini-generated quizzes |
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

`POST /api/quiz` validates the requested subject, topic, difficulty, and question count. When a Gemini key is present, it uses structured output from Gemini 2.5 Flash and validates the result before returning it. If generation is unavailable, the client automatically opens the matching curated demo quiz.

Completed sessions are sent to `POST /api/sessions` and stored in PostgreSQL. A database failure never blocks the on-screen result.
