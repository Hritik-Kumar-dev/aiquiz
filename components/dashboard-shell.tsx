"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDownIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PlusIcon,
  TrophyIcon,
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
  {
    href: "/leaderboard",
    label: "Leaderboard",
    icon: TrophyIcon,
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
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-50 -translate-y-20 bg-foreground px-4 py-2 text-sm font-medium text-background transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-foreground/10 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-[90rem] items-center gap-6 px-5 sm:px-8 lg:px-12">
          <Link href="/dashboard" className="shrink-0">
            <KeenMark />
          </Link>

          <nav
            className="ml-4 hidden h-full items-center gap-7 md:flex"
            aria-label="Dashboard"
          >
            {navigation.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-full items-center text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground",
                    active &&
                      "text-foreground after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:bg-foreground",
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Button
              className="hidden sm:inline-flex"
              render={<Link href="/dashboard/quiz" />}
            >
              New quiz
              <PlusIcon data-icon="inline-end" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="outline" className="h-10 gap-2 px-2" />}
              >
                <Avatar size="sm" className="rounded-none">
                  {user.image && <AvatarImage src={user.image} alt="" />}
                  <AvatarFallback className="rounded-none bg-foreground text-background">
                    {initials || "K"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
                  Account
                </span>
                <ChevronDownIcon data-icon="inline-end" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-64 p-0"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="bg-muted/45 px-4 py-3.5">
                    <span className="text-[0.7rem] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                      Signed in as
                    </span>
                    <span className="mt-2 block truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-normal">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="m-0" />
                <DropdownMenuGroup className="p-1">
                  <DropdownMenuItem onClick={signOut}>
                    <LogOutIcon />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <nav
          className="flex gap-1 overflow-x-auto border-t border-foreground/8 px-5 py-2 md:hidden"
          aria-label="Dashboard mobile"
        >
          {navigation.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href)
            const Icon = item.icon

            return (
              <Button
                key={item.href}
                size="sm"
                variant={active ? "secondary" : "ghost"}
                render={<Link href={item.href} />}
              >
                <Icon data-icon="inline-start" />
                {item.label}
              </Button>
            )
          })}
        </nav>
      </header>

      <div id="main-content">{children}</div>
    </div>
  )
}
