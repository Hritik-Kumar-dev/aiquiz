import { redirect } from "next/navigation"

import { AuthPage } from "@/components/auth-page"
import { getCurrentSession } from "@/lib/session"

export default async function SignInPage() {
  const session = await getCurrentSession()

  if (session) {
    redirect("/dashboard")
  }

  return <AuthPage mode="sign-in" />
}
