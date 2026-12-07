import { createHash, randomBytes } from "node:crypto"
import { cookies } from "next/headers"
import type { Prisma } from "@prisma/client"
import { db } from "./db"
import { DAILY_GOAL, type Profile } from "./domain"

const COOKIE = "hakka_guest"
const taipeiDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
})

export function dateKey(now = new Date()): string {
  const parts = taipeiDate.formatToParts(now)
  return ["year", "month", "day"].map((part) => parts.find(({ type }) => type === part)?.value).join("-")
}

function previousDate(day: string): string {
  const time = new Date(day + "T00:00:00Z")
  time.setUTCDate(time.getUTCDate() - 1)
  return time.toISOString().slice(0, 10)
}

export async function guestId(create = false): Promise<string | null> {
  const jar = await cookies()
  let token = jar.get(COOKIE)?.value

  if (!token || !/^[\w-]{43}$/.test(token)) {
    if (!create) return null
    token = randomBytes(32).toString("base64url")
    jar.set(COOKIE, token, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && process.env.RENDER === "true",
      maxAge: 60 * 60 * 24 * 365, path: "/",
    })
  }
  return createHash("sha256").update(token).digest("hex")
}

export async function lockUser(tx: Prisma.TransactionClient, userId: string) {
  await tx.$executeRaw`INSERT INTO "User" ("id") VALUES (${userId}) ON CONFLICT ("id") DO NOTHING`
  await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`
}

export async function readProfile(id: string | null, client = db as Prisma.TransactionClient, day = dateKey()): Promise<Profile> {
  const empty: Profile = { today: 0, streak: 0, balance: 0, redemptions: [] }
  if (!id) return empty
  const user = await client.user.findUnique({
    where: { id },
    select: { balance: true, redemptions: { select: { rewardId: true, code: true } } },
  })
  if (!user) return empty

  const activity = await client.userProgress.groupBy({
    by: ["day"], where: { userId: id, day: { lte: day } }, _count: { _all: true },
  })
  const counts = new Map(activity.map((entry) => [entry.day, entry._count._all]))
  const today = counts.get(day) ?? 0
  let current = today >= DAILY_GOAL ? day : previousDate(day)
  let streak = 0
  while ((counts.get(current) ?? 0) >= DAILY_GOAL) {
    streak++
    current = previousDate(current)
  }
  return { ...user, today: Math.min(today, DAILY_GOAL), streak }
}

