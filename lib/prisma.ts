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
