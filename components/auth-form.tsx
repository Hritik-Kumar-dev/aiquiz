"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircleIcon, ArrowRightIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { authClient } from "@/lib/auth-client"

type AuthMode = "sign-in" | "sign-up"

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  const isSignUp = mode === "sign-up"
  const passwordIsInvalid = password.length > 0 && password.length < 10

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (password.length < 10) {
      setError("Use at least 10 characters for your password.")
      return
    }

    if (isSignUp && name.trim().length < 2) {
      setError("Enter the name you want Keen to use.")
      return
    }

    setIsPending(true)

    const result = isSignUp
      ? await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        })
      : await authClient.signIn.email({
          email: email.trim(),
          password,
          rememberMe: true,
        })

    setIsPending(false)

    if (result.error) {
      setError(
        result.error.message ??
          "Authentication could not be completed. Check your details and try again.",
      )
      return
    }

    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div className="w-full max-w-[27rem]">
      <p className="text-sm font-medium text-muted-foreground">
        {isSignUp ? "Your learning space starts here" : "Continue your practice"}
      </p>
      <h1 className="mt-3 font-heading text-5xl leading-[0.95] font-medium tracking-[-0.045em]">
        {isSignUp ? "Create an account." : "Welcome back."}
      </h1>
      <p className="mt-5 max-w-sm text-base leading-7 text-muted-foreground">
        {isSignUp
          ? "Save your quizzes, follow your progress, and keep every revision plan close."
          : "Sign in to return to your dashboard and recent sessions."}
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-9 border-t border-foreground/15 pt-8"
      >
        <FieldGroup>
          {isSignUp && (
            <Field>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Alex Morgan"
                required
                className="h-11 rounded-lg bg-card px-3.5"
              />
            </Field>
          )}

          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              className="h-11 rounded-lg bg-card px-3.5"
            />
          </Field>

          <Field data-invalid={passwordIsInvalid}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={passwordIsInvalid}
              required
              minLength={10}
              maxLength={128}
              className="h-11 rounded-lg bg-card px-3.5"
            />
            {passwordIsInvalid ? (
              <FieldError>Use at least 10 characters.</FieldError>
            ) : (
              isSignUp && (
                <FieldDescription>
                  Use 10–128 characters. A longer unique phrase is best.
                </FieldDescription>
              )
            )}
          </Field>

          {error && (
            <Alert variant="destructive">
              <AlertCircleIcon aria-hidden="true" />
              <AlertTitle>Couldn&apos;t continue</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={isPending}
            className="mt-1 w-full"
          >
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending
              ? "Please wait"
              : isSignUp
                ? "Create account"
                : "Sign in"}
            {!isPending && <ArrowRightIcon data-icon="inline-end" />}
          </Button>
        </FieldGroup>
      </form>

      <p className="mt-7 text-sm text-muted-foreground">
        {isSignUp ? "Already have an account?" : "New to Keen?"}{" "}
        <Link
          href={isSignUp ? "/sign-in" : "/sign-up"}
          className="font-semibold text-foreground underline decoration-foreground/25 underline-offset-4 transition-[text-decoration-color] hover:decoration-foreground"
        >
          {isSignUp ? "Sign in" : "Create one"}
        </Link>
      </p>
    </div>
  )
}
