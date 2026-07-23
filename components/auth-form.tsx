"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircleIcon, ArrowRightIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
    <Card className="paper-shadow w-full max-w-md rounded-3xl [--card-spacing:--spacing(7)]">
      <CardHeader>
        <CardTitle className="font-heading text-3xl font-semibold tracking-[-0.04em]">
          {isSignUp ? "Create your account" : "Welcome back"}
        </CardTitle>
        <CardDescription className="leading-6">
          {isSignUp
            ? "Start focused practice and keep every result in one place."
            : "Sign in to continue your learning plan."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit}>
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
                  className="h-11 rounded-xl px-3.5"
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
                className="h-11 rounded-xl px-3.5"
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
                className="h-11 rounded-xl px-3.5"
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
                <AlertTitle>Couldn’t continue</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="h-11 rounded-xl"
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
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          {isSignUp ? "Already have an account?" : "New to Keen?"}{" "}
          <Link
            href={isSignUp ? "/sign-in" : "/sign-up"}
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            {isSignUp ? "Sign in" : "Create one"}
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}
