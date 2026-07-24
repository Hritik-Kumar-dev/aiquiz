"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleHelpIcon,
  RotateCcwIcon,
  MousePointerClickIcon,
  SparklesIcon,
  ArrowDownIcon,
} from "lucide-react"

import { KeenMark } from "@/components/keen-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Combobox } from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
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
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  difficulties,
  getQuestions,
  getScore,
  getTopicsForSubject,
  filterTopics,
  subjects,
  type QuizConfig,
  type QuizQuestion,
  type Subject,
} from "@/lib/quiz"
import { QuizPerformance } from "@/lib/quiz-performance"
import { quizGenerationResponseSchema } from "@/lib/quiz-schema"
import { cn } from "@/lib/utils"

type Answers = Readonly<Record<string, string>>
type Timings = Readonly<Record<string, number>>
type QuizSource = "gemini" | "demo"

type ExperienceState =
  | { screen: "setup" }
  | { screen: "generating"; config: QuizConfig }
  | { screen: "generation-error"; config: QuizConfig }
  | {
      screen: "quiz"
      config: QuizConfig
      questions: readonly QuizQuestion[]
      currentIndex: number
      answers: Answers
      timings: Timings
      source: QuizSource
    }
  | {
      screen: "results"
      config: QuizConfig
      questions: readonly QuizQuestion[]
      answers: Answers
      timings: Timings
      source: QuizSource
    }

const defaultConfig: QuizConfig = {
  subject: "Physics",
  topic: "Forces and Motion",
  difficulty: "Balanced",
  questionCount: 10,
}

const subjectDescriptions: Record<Subject, string> = {
  Physics: "Build intuition through real-world problems.",
  Chemistry: "Explore matter, reactions, and bonding.",
  Biology: "Connect systems from cells to ecosystems.",
  Mathematics: "Sharpen logic and problem-solving skills.",
  "Computer Science": "Strengthen logic, data, and algorithms.",
  English: "Master language, literature, and writing.",
  History: "Understand the forces that shaped our world.",
  Geography: "Explore physical and human landscapes.",
  Economics: "Analyse markets, policy, and decision-making.",
  "Political Science": "Study governance, power, and institutions.",
  Psychology: "Discover how the mind works.",
  Sociology: "Examine society, culture, and social change.",
}

function HintTooltip({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent-foreground/80 animate-pulse-soft">
      <MousePointerClickIcon className="size-3" aria-hidden="true" />
      {text}
    </span>
  )
}

function StepGuideIndicator({
  step,
  active,
  completed,
}: {
  step: number
  active: boolean
  completed: boolean
}) {
  return (
    <span
      className={cn(
        "inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold transition-all duration-300",
        completed && "bg-accent text-accent-foreground scale-100",
        active && "bg-foreground text-background scale-110 shadow-md",
        !completed && !active && "bg-muted text-muted-foreground",
      )}
    >
      {completed ? <CheckIcon className="size-3.5" /> : step}
    </span>
  )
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
  const [topicQuery, setTopicQuery] = useState(config.topic)
  const availableTopics = getTopicsForSubject(config.subject)
  const filteredTopics = filterTopics(availableTopics, topicQuery)
  const showCustomTopicHint = topicQuery.trim().length > 0 && filteredTopics.length === 0

  const completedSteps = useMemo(() => {
    const steps = new Set<number>()
    if (config.subject) steps.add(1)
    if (config.topic.trim().length >= 2) steps.add(2)
    if (config.difficulty) steps.add(3)
    if (config.questionCount) steps.add(4)
    return steps
  }, [config])

  const currentStep = !config.subject
    ? 1
    : config.topic.trim().length < 2
      ? 2
      : !config.difficulty
        ? 3
        : 4

  return (
    <main className="mx-auto w-full max-w-[90rem] flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <header className="grid gap-5 border-b border-foreground/15 pb-9 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            New practice session
          </p>
          <h1 className="mt-3 font-heading text-5xl font-medium tracking-[-0.045em] sm:text-6xl">
            Build a focused quiz
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
            Pick one topic and set the level. Keen will handle the questions,
            explanations, and revision plan.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">Takes about 30 seconds</p>
          <HintTooltip text="Start from step 1" />
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <section className="animate-rise">
          {/* Step Progress Indicator */}
          <div className="mb-8 flex items-center gap-2">
            {[1, 2, 3, 4].map((step) => (
              <StepGuideIndicator
                key={step}
                step={step}
                active={currentStep === step}
                completed={completedSteps.has(step)}
              />
            ))}
            <span className="ml-2 text-xs text-muted-foreground">
              Step {currentStep} of 4
            </span>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {/* Step 1: Subject */}
            <Field>
              <div className="flex items-center gap-3">
                <StepGuideIndicator
                  step={1}
                  active={currentStep === 1}
                  completed={completedSteps.has(1)}
                />
                <FieldLabel htmlFor="subject">Choose a subject</FieldLabel>
                {currentStep === 1 && <HintTooltip text="Start here" />}
              </div>
              <Select
                value={config.subject}
                onValueChange={(value) => {
                  const subject = subjects.find((item) => item === value)
                  if (subject) {
                    const newTopics = getTopicsForSubject(subject)
                    onConfigChange({
                      ...config,
                      subject,
                      topic: newTopics[0] ?? "Core concepts",
                    })
                    setTopicQuery(newTopics[0] ?? "Core concepts")
                  }
                }}
              >
                <SelectTrigger
                  id="subject"
                  className="mt-2 h-12 w-full rounded-none bg-card px-4"
                >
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
              <FieldDescription className="mt-2">
                {subjectDescriptions[config.subject]}
              </FieldDescription>
            </Field>

            {/* Step 2: Topic */}
            <Field>
              <div className="flex items-center gap-3">
                <StepGuideIndicator
                  step={2}
                  active={currentStep === 2}
                  completed={completedSteps.has(2)}
                />
                <FieldLabel htmlFor="topic">Name the topic</FieldLabel>
                {currentStep === 2 && <HintTooltip text="Pick or type your own" />}
              </div>
              <Combobox
                id="topic"
                value={topicQuery}
                onValueChange={(value) => {
                  setTopicQuery(value)
                  onConfigChange({ ...config, topic: value })
                }}
                options={availableTopics}
                placeholder="e.g. Forces and Motion"
                allowCustom
                className="mt-2"
              />
              <FieldDescription className="mt-2">
                {showCustomTopicHint ? (
                  <span className="flex items-center gap-1.5 text-accent-foreground/80">
                    <SparklesIcon className="size-3" />
                    Custom topic — Keen will generate questions for &quot;{config.topic}&quot;
                  </span>
                ) : (
                  "Select from suggestions or type your own topic."
                )}
              </FieldDescription>
              {availableTopics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {filteredTopics.slice(0, 8).map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setTopicQuery(topic)
                        onConfigChange({ ...config, topic })
                      }}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs transition-colors",
                        config.topic === topic
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                      )}
                    >
                      {topic}
                    </button>
                  ))}
                  {filteredTopics.length > 8 && (
                    <span className="flex items-center px-2 text-xs text-muted-foreground">
                      +{filteredTopics.length - 8} more
                    </span>
                  )}
                </div>
              )}
            </Field>
          </div>

          {/* Step 3: Difficulty */}
          <div className="mt-8 border-t border-foreground/15 pt-8">
            <div className="flex items-center gap-3">
              <StepGuideIndicator
                step={3}
                active={currentStep === 3}
                completed={completedSteps.has(3)}
              />
              <FieldLabel>Set the difficulty</FieldLabel>
            </div>
            <ToggleGroup
              value={[config.difficulty]}
              onValueChange={(value) => {
                const difficulty = difficulties.find(
                  (item) => item === value[0],
                )
                if (difficulty) {
                  onConfigChange({ ...config, difficulty })
                }
              }}
              variant="outline"
              spacing={0}
              className="mt-3 grid w-full grid-cols-3"
            >
              {difficulties.map((difficulty) => (
                <ToggleGroupItem
                  key={difficulty}
                  value={difficulty}
                  aria-label={`${difficulty} difficulty`}
                  className="h-12 rounded-none data-pressed:border-foreground data-pressed:bg-foreground data-pressed:text-background"
                >
                  {difficulty}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          {/* Step 4: Question Count */}
          <div className="mt-8 border-t border-foreground/15 pt-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <StepGuideIndicator
                  step={4}
                  active={currentStep === 4}
                  completed={completedSteps.has(4)}
                />
                <FieldLabel htmlFor="question-count">
                  Choose the length
                </FieldLabel>
              </div>
              <span className="font-heading text-3xl font-medium tabular-nums">
                {config.questionCount}
              </span>
            </div>
            <Slider
              id="question-count"
              value={[config.questionCount]}
              min={5}
              max={30}
              step={5}
              onValueChange={(value) => {
                const questionCount = Array.isArray(value) ? value[0] : value
                if (questionCount !== undefined) {
                  onConfigChange({ ...config, questionCount })
                }
              }}
              aria-label="Number of questions"
              className="mt-4 py-2"
            />
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>5 · Quick check</span>
              <span>30 · Deep practice</span>
            </div>
          </div>
        </section>

        <aside className="animate-rise h-fit bg-secondary p-7 sm:p-8">
          <p className="text-sm font-medium text-secondary-foreground/65">
            Session summary
          </p>
          <h2 className="mt-5 font-heading text-3xl font-medium tracking-[-0.035em]">
            {config.topic || "Your topic"}
          </h2>
          <dl className="mt-7 border-y border-secondary-foreground/20 py-2 text-sm">
            <SummaryRow label="Subject" value={config.subject} />
            <SummaryRow label="Level" value={config.difficulty} />
            <SummaryRow
              label="Length"
              value={`${config.questionCount} questions`}
            />
            <SummaryRow
              label="Time"
              value={`about ${Math.max(3, config.questionCount)} min`}
            />
          </dl>
          <Button
            size="lg"
            onClick={onStart}
            disabled={config.topic.trim().length < 2}
            className="mt-7 h-12 w-full"
          >
            Generate quiz
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          {config.topic.trim().length < 2 && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-accent-foreground/80 animate-pulse-soft">
              <ArrowDownIcon className="size-3" />
              Enter a topic above to continue
            </p>
          )}
          {config.topic.trim().length >= 2 && (
            <p className="mt-3 text-xs leading-5 text-secondary-foreground/60">
              If Gemini is unavailable, Keen uses the curated question set.
            </p>
          )}
        </aside>
      </div>
    </main>
  )
}

function SummaryRow({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-secondary-foreground/60">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

function GeneratingScreen({ config }: { config: QuizConfig }) {
  return (
    <main className="mx-auto grid w-full max-w-[90rem] flex-1 items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(24rem,0.75fr)] lg:px-12 lg:py-16">
      <section className="animate-rise">
        <p className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
          <span className="size-2 animate-pulse bg-accent" aria-hidden="true" />
          Generating your session
        </p>
        <h1 className="mt-6 max-w-[11ch] font-heading text-6xl leading-[0.88] font-medium tracking-[-0.055em] sm:text-7xl">
          Building questions worth answering.
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">
          Keen is shaping a {config.difficulty.toLowerCase()}{" "}
          {config.subject} session around &quot;{config.topic}&quot;.
        </p>

        <dl className="mt-10 grid max-w-2xl border-y border-foreground/15 sm:grid-cols-3">
          <GenerationDetail label="Topic" value={config.topic} />
          <GenerationDetail
            label="Questions"
            value={`${config.questionCount}`}
            bordered
          />
          <GenerationDetail label="Level" value={config.difficulty} />
        </dl>
      </section>

      <section className="animate-rise">
        <div className="relative overflow-hidden border-y border-foreground/15 py-8">
          <span
            className="generation-scan pointer-events-none absolute right-0 left-0 top-1/2 h-px bg-accent shadow-[0_0_16px_var(--accent)]"
            aria-hidden="true"
          />
          <p className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
            Quality check
          </p>
          <ul className="mt-6">
            <GenerationStep number="01" text="Clear wording" />
            <GenerationStep number="02" text="One defensible answer" />
            <GenerationStep number="03" text="Useful explanations" />
          </ul>
        </div>
        <p className="mt-5 max-w-md text-sm leading-6 text-muted-foreground">
          Longer sessions can take a little more time. Keep this page open while
          Gemini finishes the complete set.
        </p>
      </section>
    </main>
  )
}

function GenerationDetail({
  label,
  value,
  bordered = false,
}: {
  label: string
  value: string
  bordered?: boolean
}) {
  return (
    <div
      className={cn(
        "min-w-0 py-5 sm:px-5",
        bordered && "border-y border-foreground/15 sm:border-x sm:border-y-0",
      )}
    >
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-2 truncate text-sm font-semibold tabular-nums">
        {value}
      </dd>
    </div>
  )
}

function GenerationStep({
  number,
  text,
}: {
  number: string
  text: string
}) {
  return (
    <li className="generation-step flex items-center justify-between border-t border-foreground/15 py-4 last:border-b">
      <span className="text-sm font-medium">{text}</span>
      <span className="text-xs tabular-nums text-muted-foreground">
        {number}
      </span>
    </li>
  )
}

function GenerationErrorScreen({
  config,
  onRetry,
  onUseDemo,
}: {
  config: QuizConfig
  onRetry: () => void
  onUseDemo: () => void
}) {
  return (
    <main className="mx-auto grid w-full max-w-[90rem] flex-1 place-items-center px-5 py-12 sm:px-8 lg:px-12">
      <div className="w-full max-w-2xl border-y border-foreground/15 py-10 sm:py-14">
        <p className="text-sm font-medium text-destructive">
          Quiz generation paused
        </p>
        <h1 className="mt-3 font-heading text-5xl leading-[0.95] font-medium tracking-[-0.045em]">
          Your {config.questionCount}-question setup is still here.
        </h1>
        <p className="mt-5 max-w-xl leading-7 text-muted-foreground">
          Gemini did not return the complete quiz. Try the full session again,
          or continue with the five-question curated set instead.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={onRetry}>
            Try Gemini again
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button size="lg" variant="outline" onClick={onUseDemo}>
            Use five-question demo
          </Button>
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
  onEnd,
  questionStartRef,
}: {
  state: Extract<ExperienceState, { screen: "quiz" }>
  onAnswer: (optionId: string) => void
  onNext: () => void
  onBack: () => void
  onEnd: () => void
  questionStartRef: React.RefObject<number>
}) {
  const question = state.questions[state.currentIndex]
  if (!question) return null

  // Live elapsed time for the current question
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    // Sync with any time already accumulated for this question (e.g. after going back)
    const accumulated = state.timings[question.id] ?? 0
    setElapsed(accumulated)
    questionStartRef.current = Date.now()

    const interval = setInterval(() => {
      setElapsed(accumulated + Math.floor((Date.now() - questionStartRef.current) / 1000))
    }, 1000)

    return () => clearInterval(interval)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id])

  const selectedAnswer = state.answers[question.id]
  const progress = ((state.currentIndex + 1) / state.questions.length) * 100
  const isLast = state.currentIndex === state.questions.length - 1

  return (
    <main className="mx-auto w-full max-w-[90rem] flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      <header className="border-b border-foreground/15 pb-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-muted-foreground">
              {state.config.subject} · {state.config.difficulty}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-medium tracking-[-0.035em]">
              {state.config.topic}
            </h2>
          </div>
          <div className="flex items-end gap-5 sm:justify-end">
            <Button variant="ghost" onClick={onEnd}>
              End session
            </Button>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Time</p>
              <p className="mt-1 font-heading text-3xl font-medium tabular-nums">
                {formatElapsed(elapsed)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Question</p>
              <p className="mt-1 font-heading text-3xl font-medium tabular-nums">
                {state.currentIndex + 1}
                <span className="text-base text-muted-foreground">
                  {" "}
                  of {state.questions.length}
                </span>
              </p>
            </div>
          </div>
        </div>
        <Progress value={progress} className="mt-6">
          <ProgressLabel className="sr-only">
            Question {state.currentIndex + 1}
          </ProgressLabel>
          <ProgressValue className="sr-only">
            {(_, value) => `${Math.round(value ?? 0)}%`}
          </ProgressValue>
        </Progress>
      </header>

      <section
        key={question.id}
        className="animate-rise mx-auto w-full max-w-4xl py-10 sm:py-14"
      >
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <CircleHelpIcon className="size-4" aria-hidden="true" />
          <span>{question.concept}</span>
        </div>
        <h1 className="mt-5 max-w-[24ch] font-heading text-4xl leading-[1.08] font-medium tracking-[-0.04em] sm:text-5xl">
          {question.prompt}
        </h1>

        <RadioGroup
          value={selectedAnswer ?? ""}
          onValueChange={(value) => {
            if (value !== null) onAnswer(value)
          }}
          aria-label="Answer choices"
          className="mt-10 gap-0 border-t border-foreground/15"
        >
          {question.options.map((option, index) => {
            const selected = selectedAnswer === option.id

            return (
              <label
                key={option.id}
                className={cn(
                  "group relative flex min-h-18 cursor-pointer items-center gap-4 border-b border-foreground/15 px-4 py-4 transition-[background-color] duration-150 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-accent before:opacity-0 before:transition-opacity hover:bg-muted/55",
                  selected && "bg-secondary/55 before:opacity-100",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center border border-foreground/20 text-xs font-semibold transition-[background-color,color,border-color]",
                    selected && "border-foreground bg-foreground text-background",
                  )}
                >
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="flex-1 text-base leading-6 font-medium">
                  {option.label}
                </span>
                <RadioGroupItem value={option.id} aria-label={option.label} />
              </label>
            )
          })}
        </RadioGroup>

        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="ghost"
            size="lg"
            onClick={onBack}
            disabled={state.currentIndex === 0}
          >
            <ArrowLeftIcon data-icon="inline-start" />
            Previous
          </Button>
          <Button
            size="lg"
            onClick={onNext}
            disabled={!selectedAnswer}
            className="h-11 px-5"
          >
            {isLast ? "Finish quiz" : "Next question"}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </section>
    </main>
  )
}

function ResultsScreen({
  state,
  onRestart,
}: {
  state: Extract<ExperienceState, { screen: "results" }>
  onRestart: () => void
}) {
  const performance = QuizPerformance.from(state.questions, state.answers)
  const score = performance.correct
  const attemptedCount = performance.attempted
  const skippedCount = performance.skipped
  const accuracy = performance.accuracy
  const completion = performance.completion
  const missed = state.questions.filter(
    (question) =>
      state.answers[question.id] !== undefined &&
      state.answers[question.id] !== question.correctOptionId,
  )
  const resultLabel =
    attemptedCount === 0
      ? "Session ended before an answer"
      : accuracy >= 80
        ? "Strong foundation"
        : accuracy >= 60
          ? "Good momentum"
          : "Useful starting point"

  return (
    <main className="animate-rise mx-auto w-full max-w-[90rem] flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <header className="grid gap-10 border-b border-foreground/15 pb-12 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Session complete
          </p>
          <p className="mt-5 font-heading text-[clamp(5rem,11vw,10rem)] leading-[0.75] font-medium tracking-[-0.07em] tabular-nums">
            {score}
            <span className="text-[0.28em] text-muted-foreground">
              {attemptedCount === 0 ? " correct" : `/${attemptedCount}`}
            </span>
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">
            {state.config.subject} · {state.config.topic}
          </p>
          <h1 className="mt-3 max-w-[16ch] font-heading text-5xl leading-[0.95] font-medium tracking-[-0.045em] sm:text-6xl">
            {resultLabel}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
            {skippedCount > 0
              ? `You ended this session after ${attemptedCount} of ${state.questions.length} questions. The answers you gave still provide a useful signal.`
              : "Your answers have been turned into a focused revision list. Start with the first gap, then return for a shorter follow-up session."}
          </p>
          <div className="mt-7 flex items-center gap-4">
            <div className="h-2 flex-1 bg-muted">
              <div
                className="h-full bg-accent"
                style={{ width: `${accuracy}%` }}
              />
            </div>
            <span className="text-sm font-semibold tabular-nums">
              {accuracy}%
            </span>
          </div>
        </div>
      </header>

      <div className="grid gap-12 pt-12 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-16">
        <aside>
          <p className="text-sm font-medium text-muted-foreground">
            Session summary
          </p>
          <dl className="mt-5 border-y border-foreground/15 py-2 text-sm">
            <ResultDetail label="Difficulty" value={state.config.difficulty} />
            <ResultDetail
              label="Correct"
              value={`${score} of ${attemptedCount}`}
            />
            <ResultDetail
              label="Completion"
              value={`${completion}%`}
            />
            <ResultDetail
              label="Skipped"
              value={`${skippedCount}`}
            />
            <ResultDetail
              label="Source"
              value={state.source === "gemini" ? "Gemini" : "Curated set"}
            />
          </dl>
          <Button size="lg" onClick={onRestart} className="mt-7 w-full">
            <RotateCcwIcon data-icon="inline-start" />
            Build another quiz
          </Button>
        </aside>

        <section>
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Your next move
            </p>
            <h2 className="mt-2 font-heading text-4xl font-medium tracking-[-0.035em] sm:text-5xl">
              Review these concepts
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
              Read the explanation, restate the idea in your own words, and
              retry the topic while it is still fresh.
            </p>
          </div>

          <div className="mt-8 border-t border-foreground/15">
            {missed.length === 0 ? (
              <div className="flex items-start gap-4 border-b border-foreground/15 py-7">
                <span className="grid size-8 shrink-0 place-items-center bg-secondary text-secondary-foreground">
                  <CheckIcon aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold">
                    {skippedCount > 0
                      ? "No incorrect attempted answers"
                      : "No gaps in this session"}
                  </h3>
                  <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
                    {skippedCount > 0
                      ? `${skippedCount} question${skippedCount === 1 ? " was" : "s were"} skipped. You can review the full session later from your history.`
                      : "Increase the difficulty or move to a narrower topic next time so the practice stays useful."}
                  </p>
                </div>
              </div>
            ) : (
              missed.map((question, index) => (
                <article
                  key={question.id}
                  className="grid gap-4 border-b border-foreground/15 py-7 sm:grid-cols-[3rem_minmax(0,1fr)]"
                >
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold">
                      {question.concept}
                    </h3>
                    <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">
                      {question.explanation}
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

function ResultDetail({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0
    ? `${m}:${String(s).padStart(2, "0")}`
    : `${s}s`
}

export function QuizExperience({ embedded = false }: { embedded?: boolean }) {
  const [config, setConfig] = useState<QuizConfig>(defaultConfig)
  const [state, setState] = useState<ExperienceState>({ screen: "setup" })

  // Tracks the timestamp when the current question was first shown (or returned to)
  const questionStartRef = useRef<number>(Date.now())

  // Commit elapsed seconds for the current question into the timings map
  function commitTiming(
    current: Extract<ExperienceState, { screen: "quiz" }>,
  ): Record<string, number> {
    const question = current.questions[current.currentIndex]
    if (!question) return { ...current.timings }
    const elapsed = Math.floor((Date.now() - questionStartRef.current) / 1000)
    const previous = current.timings[question.id] ?? 0
    return { ...current.timings, [question.id]: previous + elapsed }
  }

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

      questionStartRef.current = Date.now()
      setState({
        screen: "quiz",
        config: normalizedConfig,
        questions: parsed.data.questions,
        currentIndex: 0,
        answers: {},
        timings: {},
        source: "gemini",
      })
    } catch {
      setState({ screen: "generation-error", config: normalizedConfig })
    }
  }

  function startDemoQuiz(config: QuizConfig) {
    const questions = getQuestions(config)
    const demoConfig = {
      ...config,
      questionCount: questions.length,
    }

    setConfig(demoConfig)
    questionStartRef.current = Date.now()
    setState({
      screen: "quiz",
      config: demoConfig,
      questions,
      currentIndex: 0,
      answers: {},
      timings: {},
      source: "demo",
    })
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
    setState((current) => {
      if (current.screen !== "quiz" || current.currentIndex === 0) return current
      const updatedTimings = commitTiming(current)
      questionStartRef.current = Date.now()
      return { ...current, timings: updatedTimings, currentIndex: current.currentIndex - 1 }
    })
  }

  async function saveSession(
    completed: Extract<ExperienceState, { screen: "quiz" }>,
    finalTimings: Record<string, number>,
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
        timings: finalTimings,
      }),
    }).catch(() => null)
  }

  function goNext() {
    if (state.screen !== "quiz") return

    const updatedTimings = commitTiming(state)

    if (state.currentIndex < state.questions.length - 1) {
      questionStartRef.current = Date.now()
      setState({ ...state, timings: updatedTimings, currentIndex: state.currentIndex + 1 })
      return
    }

    finishQuiz(state, updatedTimings)
  }

  function finishQuiz(
    completed: Extract<ExperienceState, { screen: "quiz" }>,
    finalTimings: Record<string, number>,
  ) {
    setState({
      screen: "results",
      config: completed.config,
      questions: completed.questions,
      answers: completed.answers,
      timings: finalTimings,
      source: completed.source,
    })
    void saveSession(completed, finalTimings)
  }

  function endQuiz() {
    if (state.screen !== "quiz") return
    const updatedTimings = commitTiming(state)
    finishQuiz(state, updatedTimings)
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
        {state.screen === "generation-error" && (
          <GenerationErrorScreen
            config={state.config}
            onRetry={startQuiz}
            onUseDemo={() => startDemoQuiz(state.config)}
          />
        )}
        {state.screen === "quiz" && (
          <QuizScreen
            state={state}
            onAnswer={answerQuestion}
            onNext={goNext}
            onBack={goBack}
            onEnd={endQuiz}
            questionStartRef={questionStartRef}
          />
        )}
        {state.screen === "results" && <ResultsScreen state={state} onRestart={returnToSetup} />}
      </div>
    </div>
  )
}
