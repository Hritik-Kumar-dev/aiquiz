import "server-only"

import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"

export const getCurrentSession = cache(async () =>
  auth.api.getSession({
    headers: await headers(),
  }),
)

export const requireSession = cache(async () => {
  const session = await getCurrentSession()

  if (!session) {
    redirect("/sign-in")
  }

  return session
})
