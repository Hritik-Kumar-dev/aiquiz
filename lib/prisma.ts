import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "@/app/generated/prisma/client"

let client: PrismaClient | undefined

export function getPrismaClient(): PrismaClient | null {
  if (client) {
    return client
  }

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    return null
  }

  client = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  })

  return client
}

export function requirePrismaClient(): PrismaClient {
  const prisma = getPrismaClient()

  if (!prisma) {
    throw new Error(
      "Prisma could not start because DATABASE_URL is missing. Add a PostgreSQL connection string and restart the application.",
    )
  }

  return prisma
}
