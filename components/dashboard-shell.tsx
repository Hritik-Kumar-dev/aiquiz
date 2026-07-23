"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDownIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PlusIcon,
  SettingsIcon,
} from "lucide-react"

import { KeenMark } from "@/components/keen-mark"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type DashboardUser = {
  name: string
  email: string
  image?: string | null
}

const navigation = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboardIcon,
    exact: true,
  },
  {
    href: "/dashboard/quiz",
    label: "New quiz",
    icon: PlusIcon,
    exact: false,
  },
  {
    href: "/dashboard/history",
    label: "History",
    icon: HistoryIcon,
    exact: false,
  },
] as const

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  async function signOut() {
    await authClient.signOut()
    router.push("/sign-in")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-border bg-card/75 px-4 py-5 backdrop-blur-sm lg:flex">
        <Link href="/dashboard" className="px-2">
          <KeenMark />
        </Link>

        <nav className="mt-10 flex flex-col gap-1">
          {navigation.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href)
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  active && "bg-foreground text-background hover:bg-foreground hover:text-background",
                )}
              >
                <Icon aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-border bg-background/70 p-4">
          <p className="text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
            Daily nudge
          </p>
          <p className="mt-2 text-sm leading-6">
            A five-question session is enough to keep momentum today.
          </p>
          <Button
            size="sm"
            className="mt-4 w-full"
            render={<Link href="/dashboard/quiz" />}
          >
            Start a quiz
            <PlusIcon data-icon="inline-end" />
          </Button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 flex h-17 items-center justify-between border-b border-border bg-background/90 px-5 backdrop-blur-sm sm:px-8 lg:px-10">
          <div className="flex items-center gap-2 overflow-x-auto lg:hidden">
            {navigation.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href)
              return (
                <Button
                  key={item.href}
                  size="sm"
                  variant={active ? "secondary" : "ghost"}
                  render={<Link href={item.href} />}
                >
                  {item.label}
                </Button>
              )
            })}
          </div>

          <p className="hidden text-sm text-muted-foreground lg:block">
            Focused practice, clearer progress.
          </p>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" className="h-10 rounded-full px-2" />}
            >
              <Avatar size="sm">
                {user.image && <AvatarImage src={user.image} alt="" />}
                <AvatarFallback>{initials || "K"}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-32 truncate text-sm sm:inline">
                {user.name}
              </span>
              <ChevronDownIcon data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <span className="block truncate text-foreground">{user.name}</span>
                  <span className="mt-0.5 block truncate font-normal">{user.email}</span>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem disabled>
                  <SettingsIcon />
                  Account settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={signOut}>
                  <LogOutIcon />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <div className="min-h-[calc(100vh-68px)]">{children}</div>
      </div>
    </div>
  )
}
