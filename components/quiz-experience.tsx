"use client"

import { useState } from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  CircleHelpIcon,
  Clock3Icon,
  RotateCcwIcon,
  SparklesIcon,
  TargetIcon,
  TrendingUpIcon,
} from "lucide-react"

import { KeenMark } from "@/components/keen-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  difficulties,
  getQuestions,
  getScore,
  subjects,
  type QuizConfig,
  type QuizQuestion,
  type Subject,
} from "@/lib/quiz"
import { quizGenerationResponseSchema } from "@/lib/quiz-schema"
import { cn } from "@/lib/utils"

type Answers = Readonly<Record<string, string>>
type QuizSource = "gemini" | "demo"

type ExperienceState =
  | { screen: "setup" }
  | { screen: "generating"; config: QuizConfig }
  | {
      screen: "quiz"
      config: QuizConfig
      questions: readonly QuizQuestion[]
      currentIndex: number
      answers: Answers
      source: QuizSource
    }
  | {
      screen: "results"
      config: QuizConfig
      questions: readonly QuizQuestion[]
      answers: Answers
      source: QuizSource
    }

const defaultConfig: QuizConfig = {
  subject: "Physics",
  topic: "Forces and motion",
  difficulty: "Balanced",
  questionCount: 5,
}

const subjectDescriptions: Record<Subject, string> = {
  Physics: "Build intuition through real-world problems.",
  Biology: "Connect systems from cells to ecosystems.",
  "Computer Science": "Strengthen logic, data, and algorithms.",
}

function AppHeader({ onLogoClick }: { onLogoClick: () => void }) {
  return (
    <header className="flex items-center justify-between border-b border-border/80 px-5 py-4 sm:px-8 lg:px-12">
      <button type="button" onClick={onLogoClick} aria-label="Return to quiz setup">
        <KeenMark />
      </button>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="hidden bg-background/70 sm:inline-flex">
          Gemini powered
        </Badge>
        <div className="grid size-9 place-items-center rounded-full border border-border bg-card text-sm font-semibold shadow-sm">
          A
        </div>
      </div>
    </header>
  )
}

function SetupScreen({
  config,
  onConfigChange,
  onStart,
}: {
  config: QuizConfig
  onConfigChange: (config: QuizConfig) => void
  onStart: () => void
}) {
  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 lg:grid-cols-[minmax(0,0.86fr)_minmax(460px,1.14fr)]">
      <section className="flex flex-col justify-between border-b border-border/80 px-5 py-10 sm:px-8 sm:py-14 lg:border-r lg:border-b-0 lg:px-12 lg:py-16">
        <div className="animate-rise max-w-xl">
          <Badge className="mb-6 bg-accent text-accent-foreground hover:bg-accent">
            <SparklesIcon data-icon="inline-start" />
            Adaptive practice
          </Badge>
          <h1 className="font-heading text-5xl leading-[0.96] font-semibold tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Learn what
            <br />
            matters <em className="font-normal text-muted-foreground">next.</em>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
            Tell Keen what you’re working on. Get a focused quiz, clear
            explanations, and a revision plan shaped around your answers.
          </p>
        </div>

        <div className="mt-12 grid max-w-lg grid-cols-3 border-y border-border py-5">
          <Stat label="Setup" value="Under 30 sec" />
          <Stat label="Session" value={`~${Math.max(3, config.questionCount)} min`} bordered />
          <Stat label="Result" value="Instant plan" padded />
        </div>
      </section>

      <section className="flex items-center px-5 py-10 sm:px-8 lg:px-14 lg:py-16">
        <div className="paper-shadow animate-rise w-full rounded-3xl border border-border bg-card p-5 sm:p-8">
          <div className="mb-8 flex items-start justify-between gap-5">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
                New session
              </p>
              <h2 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.035em]">
                Shape your quiz
              </h2>
            </div>
            <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
              <TargetIcon aria-hidden="true" />
            </span>
          </div>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="subject">Subject</FieldLabel>
              <Select
                value={config.subject}
                onValueChange={(value) => {
                  const subject = subjects.find((item) => item === value)
                  if (subject) {
                    onConfigChange({
                      ...config,
                      subject,
                      topic: subject === "Computer Science" ? "Core concepts" : `${subject} essentials`,
                    })
                  }
                }}
              >
                <SelectTrigger id="subject" className="h-11 w-full rounded-xl px-3.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {subjects.map((subject) => (
                      <SelectItem key={subject} value={subject}>
                        {subject}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>{subjectDescriptions[config.subject]}</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="topic">Topic or learning goal</FieldLabel>
              <Input
                id="topic"
                value={config.topic}
                onChange={(event) => onConfigChange({ ...config, topic: event.target.value })}
                placeholder="e.g. Forces and motion"
                className="h-11 rounded-xl px-3.5"
              />
            </Field>

            <Field>
              <FieldLabel>Difficulty</FieldLabel>
              <ToggleGroup
                value={[config.difficulty]}
                onValueChange={(value) => {
                  const difficulty = difficulties.find((item) => item === value[0])
                  if (difficulty) {
                    onConfigChange({ ...config, difficulty })
                  }
                }}
                variant="outline"
                className="grid w-full grid-cols-3"
              >
                {difficulties.map((difficulty) => (
                  <ToggleGroupItem
                    key={difficulty}
                    value={difficulty}
                    aria-label={`${difficulty} difficulty`}
                    className="h-10 rounded-xl data-pressed:border-foreground data-pressed:bg-foreground data-pressed:text-background"
                  >
                    {difficulty}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>

            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="question-count">Questions</FieldLabel>
                <span className="font-heading text-2xl font-semibold">{config.questionCount}</span>
              </div>
              <Slider
                id="question-count"
                value={[config.questionCount]}
                min={3}
                max={5}
                step={1}
                onValueChange={(value) => {
                  const questionCount = Array.isArray(value) ? value[0] : value
                  if (questionCount !== undefined) {
                    onConfigChange({ ...config, questionCount })
                  }
                }}
                aria-label="Number of questions"
                className="py-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Quick check</span>
                <span>Focused practice</span>
              </div>
            </Field>
          </FieldGroup>

          <Separator className="my-7" />
          <Button
            size="lg"
            onClick={onStart}
            disabled={config.topic.trim().length < 2}
            className="h-12 w-full rounded-xl bg-foreground text-background hover:bg-foreground/85"
          >
            Build my quiz
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Uses Gemini when configured. No sign-up needed for the demo.
          </p>
        </div>
      </section>
    </main>
  )
}

function Stat({
  label,
  value,
  bordered = false,
  padded = false,
}: {
  label: string
  value: string
  bordered?: boolean
  padded?: boolean
}) {
  return (
    <div className={cn(bordered && "border-x border-border px-4", padded && "pl-4")}>
      <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1.5 text-sm font-semibold">{value}</p>
    </div>
  )
}

function GeneratingScreen({ config }: { config: QuizConfig }) {
  return (
    <main className="grid flex-1 place-items-center px-5 py-12">
      <div className="animate-rise w-full max-w-xl text-center">
        <div className="paper-shadow relative mx-auto mb-8 grid size-24 place-items-center rounded-full border border-border bg-card">
          <span className="absolute inset-2 animate-spin rounded-full border border-dashed border-ring" />
          <SparklesIcon className="text-foreground" aria-hidden="true" />
        </div>
        <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
          Keen is thinking
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
          Finding your best starting point.
        </h1>
        <p className="mx-auto mt-5 max-w-md leading-7 text-muted-foreground">
          Gemini is building a {config.difficulty.toLowerCase()} {config.subject} session
          around “{config.topic}”.
        </p>
        <div className="mx-auto mt-10 flex max-w-sm items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-left">
          <Spinner className="text-muted-foreground" />
          <div className="flex-1">
            <div className="animate-pulse-soft h-2 w-3/4 rounded-full bg-muted" />
            <div className="animate-pulse-soft mt-2 h-2 w-1/2 rounded-full bg-muted" />
          </div>
        </div>
      </div>
    </main>
  )
}

function QuizScreen({
  state,
  onAnswer,
  onNext,
  onBack,
}: {
  state: Extract<ExperienceState, { screen: "quiz" }>
  onAnswer: (optionId: string) => void
  onNext: () => void
  onBack: () => void
}) {
  const question = state.questions[state.currentIndex]
  if (!question) return null

  const selectedAnswer = state.answers[question.id]
  const progress = ((state.currentIndex + 1) / state.questions.length) * 100
  const isLast = state.currentIndex === state.questions.length - 1

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-card/55 px-5 py-6 sm:px-8 lg:border-r lg:border-b-0 lg:px-7 lg:py-10">
        <div className="flex items-center justify-between lg:block">
          <div>
            <Badge variant="outline">{state.config.subject}</Badge>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.03em]">
              {state.config.topic}
            </h2>
          </div>
          <div className="text-right lg:mt-8 lg:text-left">
            <p className="text-xs font-bold tracking-[0.16em] text-muted-foreground uppercase">
              Progress
            </p>
            <p className="mt-1 font-heading text-3xl font-semibold">
              {state.currentIndex + 1}
              <span className="text-base text-muted-foreground">/{state.questions.length}</span>
            </p>
          </div>
        </div>
        <Separator className="my-6 hidden lg:block" />
        <div className="hidden gap-4 text-sm lg:flex lg:flex-col">
          <Meta icon={<Clock3Icon aria-hidden="true" />} text={`About ${state.questions.length} minutes`} />
          <Meta icon={<TrendingUpIcon aria-hidden="true" />} text={`${state.config.difficulty} difficulty`} />
          <Meta icon={<SparklesIcon aria-hidden="true" />} text={state.source === "gemini" ? "Generated by Gemini" : "Demo question bank"} />
        </div>
      </aside>

      <section className="flex items-center justify-center px-5 py-9 sm:px-10 lg:px-16 lg:py-14">
        <div key={question.id} className="animate-rise w-full max-w-3xl">
          <Progress value={progress}>
            <ProgressLabel>Question {state.currentIndex + 1}</ProgressLabel>
            <ProgressValue>
              {(_, value) => `${Math.round(value ?? 0)}%`}
            </ProgressValue>
          </Progress>
          <div className="mt-9">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <CircleHelpIcon aria-hidden="true" />
              <span>{question.concept}</span>
            </div>
            <h1 className="text-balance font-heading text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
              {question.prompt}
            </h1>
          </div>

          <RadioGroup
            value={selectedAnswer ?? ""}
            onValueChange={(value) => {
              if (value !== null) onAnswer(value)
            }}
            aria-label="Answer choices"
            className="mt-8 gap-3"
          >
            {question.options.map((option, index) => {
              const selected = selectedAnswer === option.id
              return (
                <label
                  key={option.id}
                  className={cn(
                    "group flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border bg-card px-4 py-3.5 transition-[border-color,background-color,transform,box-shadow] hover:-translate-y-0.5 hover:border-foreground/35 hover:shadow-sm",
                    selected && "border-foreground bg-secondary/50 ring-1 ring-foreground",
                  )}
                >
                  <span className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-background text-xs font-bold transition-colors",
                    selected && "border-foreground bg-foreground text-background",
                  )}>
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="flex-1 text-sm leading-6 font-medium sm:text-base">{option.label}</span>
                  <RadioGroupItem value={option.id} aria-label={option.label} />
                </label>
              )
            })}
          </RadioGroup>

          <div className="mt-9 flex items-center justify-between">
            <Button variant="ghost" size="lg" onClick={onBack} disabled={state.currentIndex === 0}>
              <ArrowLeftIcon data-icon="inline-start" />
              Previous
            </Button>
            <Button size="lg" onClick={onNext} disabled={!selectedAnswer} className="h-11 rounded-xl px-5">
              {isLast ? "Finish quiz" : "Next question"}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}

function Meta({ icon, text }: { icon: React.ReactNode; text: string }) {
  return <div className="flex items-center gap-3 text-muted-foreground">{icon}<span>{text}</span></div>
}

function ResultsScreen({
  state,
  onRestart,
}: {
  state: Extract<ExperienceState, { screen: "results" }>
  onRestart: () => void
}) {
  const score = getScore(state.questions, state.answers)
  const percentage = Math.round((score / state.questions.length) * 100)
  const missed = state.questions.filter(
    (question) => state.answers[question.id] !== question.correctOptionId,
  )
  const resultLabel = percentage >= 80 ? "Strong foundation" : percentage >= 60 ? "Good momentum" : "Useful starting point"

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-9 sm:px-8 sm:py-12 lg:px-12">
      <section className="paper-shadow animate-rise grid overflow-hidden rounded-3xl border border-border bg-card lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col justify-between bg-foreground p-7 text-background sm:p-10">
          <div>
            <Badge className="bg-accent text-accent-foreground hover:bg-accent">Session complete</Badge>
            <h1 className="mt-7 font-heading text-5xl leading-none font-semibold tracking-[-0.055em] sm:text-6xl">
              {score}<span className="text-2xl text-background/55">/{state.questions.length}</span>
            </h1>
            <p className="mt-4 text-lg font-semibold">{resultLabel}</p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-background/65">
              You completed your {state.config.subject} check. Keen turned your
              answers into a focused next step.
            </p>
          </div>
          <div className="mt-10">
            <div className="flex justify-between text-xs font-semibold tracking-[0.12em] uppercase">
              <span>Mastery</span><span>{percentage}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-background/15">
              <div className="h-full rounded-full bg-accent" style={{ width: `${percentage}%` }} />
            </div>
          </div>
        </div>

        <div className="p-7 sm:p-10">
          <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">Your next move</p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.035em]">A sharper revision plan</h2>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <ResultMetric icon={<TargetIcon aria-hidden="true" />} label="Focus area" value={missed[0]?.concept ?? "Raise the difficulty"} />
            <ResultMetric icon={<BookOpenIcon aria-hidden="true" />} label="Review" value={`${missed.length} concept${missed.length === 1 ? "" : "s"}`} />
            <ResultMetric icon={<Clock3Icon aria-hidden="true" />} label="Next session" value="5 minutes" highlighted />
          </div>
          <Separator className="my-7" />
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
                <CheckIcon aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold">Review the concepts below</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Read each explanation, then retry with a shorter focused quiz.
                </p>
              </div>
            </div>
            {missed.length === 0 ? (
              <Explanation text="Perfect run. Increase the difficulty next time to keep the challenge useful." />
            ) : (
              missed.map((question) => (
                <Explanation key={question.id} title={question.concept} text={question.explanation} />
              ))
            )}
          </div>
          <Button size="lg" onClick={onRestart} className="mt-8 h-11 rounded-xl">
            <RotateCcwIcon data-icon="inline-start" />
            Build another quiz
          </Button>
        </div>
      </section>
    </main>
  )
}

function ResultMetric({
  icon,
  label,
  value,
  highlighted = false,
}: {
  icon: React.ReactNode
  label: string
  value: string
  highlighted?: boolean
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-background/60 p-4", highlighted && "bg-secondary/45")}>
      <span className="text-muted-foreground">{icon}</span>
      <p className="mt-5 text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  )
}

function Explanation({ title, text }: { title?: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background/60 p-4">
      {title && <p className="text-sm font-semibold">{title}</p>}
      <p className={cn("text-sm leading-6 text-muted-foreground", title && "mt-1.5")}>{text}</p>
    </div>
  )
}

export function QuizExperience({ embedded = false }: { embedded?: boolean }) {
  const [config, setConfig] = useState<QuizConfig>(defaultConfig)
  const [state, setState] = useState<ExperienceState>({ screen: "setup" })

  function returnToSetup() {
    setState({ screen: "setup" })
  }

  async function startQuiz() {
    const normalizedConfig = { ...config, topic: config.topic.trim() }
    setConfig(normalizedConfig)
    setState({ screen: "generating", config: normalizedConfig })

    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalizedConfig),
      })
      const body: unknown = await response.json()
      const parsed = quizGenerationResponseSchema.safeParse(body)

      if (!response.ok || !parsed.success) {
        throw new Error("Gemini quiz generation was unavailable.")
      }

      setState({
        screen: "quiz",
        config: normalizedConfig,
        questions: parsed.data.questions,
        currentIndex: 0,
        answers: {},
        source: "gemini",
      })
    } catch {
      setState({
        screen: "quiz",
        config: normalizedConfig,
        questions: getQuestions(normalizedConfig),
        currentIndex: 0,
        answers: {},
        source: "demo",
      })
    }
  }

  function answerQuestion(optionId: string) {
    setState((current) => {
      if (current.screen !== "quiz") return current
      const question = current.questions[current.currentIndex]
      if (!question) return current
      return { ...current, answers: { ...current.answers, [question.id]: optionId } }
    })
  }

  function goBack() {
    setState((current) =>
      current.screen === "quiz" && current.currentIndex > 0
        ? { ...current, currentIndex: current.currentIndex - 1 }
        : current,
    )
  }

  async function saveSession(
    completed: Extract<ExperienceState, { screen: "quiz" }>,
  ) {
    await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        config: completed.config,
        questions: completed.questions,
        answers: completed.answers,
        score: getScore(completed.questions, completed.answers),
        source: completed.source,
      }),
    }).catch(() => null)
  }

  function goNext() {
    if (state.screen !== "quiz") return

    if (state.currentIndex < state.questions.length - 1) {
      setState({ ...state, currentIndex: state.currentIndex + 1 })
      return
    }

    setState({
      screen: "results",
      config: state.config,
      questions: state.questions,
      answers: state.answers,
      source: state.source,
    })
    void saveSession(state)
  }

  return (
    <div
      className={cn(
        embedded ? "min-h-[calc(100vh-68px)]" : "min-h-screen bg-background/92",
      )}
    >
      <div
        className={cn(
          "mx-auto flex flex-col bg-background/88",
          embedded
            ? "min-h-[calc(100vh-68px)]"
            : "min-h-screen max-w-[1600px] border-x border-border/70 backdrop-blur-[1px]",
        )}
      >
        {!embedded && <AppHeader onLogoClick={returnToSetup} />}
        {state.screen === "setup" && <SetupScreen config={config} onConfigChange={setConfig} onStart={startQuiz} />}
        {state.screen === "generating" && <GeneratingScreen config={state.config} />}
        {state.screen === "quiz" && <QuizScreen state={state} onAnswer={answerQuestion} onNext={goNext} onBack={goBack} />}
        {state.screen === "results" && <ResultsScreen state={state} onRestart={returnToSetup} />}
      </div>
    </div>
  )
}
