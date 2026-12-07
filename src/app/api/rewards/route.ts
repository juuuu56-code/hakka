import { randomBytes } from "node:crypto"
import { db } from "@/lib/db"
import { REWARDS } from "@/lib/domain"
import { guestId, lockUser, readProfile } from "@/lib/profile"

export async function POST(request: Request) {
  const data = await request.json().catch(() => null)
  const reward = REWARDS.find((entry) => entry.id === data?.rewardId)
  if (!reward) return Response.json({ error: "找不到這個獎勵。" }, { status: 400 })

  try {
    const userId = await guestId(false)
    if (!userId) return Response.json({ error: "請先完成開口練習。" }, { status: 409 })

    const profile = await db.$transaction(async (tx) => {
      await lockUser(tx, userId)
      const redeemed = await tx.redemption.findUnique({
        where: { userId_rewardId: { userId, rewardId: reward.id } },
      })
      if (redeemed) return readProfile(userId, tx)

      const charged = await tx.user.updateMany({
        where: { id: userId, balance: { gte: reward.cost } },
        data: { balance: { decrement: reward.cost } },
      })
      if (!charged.count) return null
      await tx.redemption.create({
        data: { userId, rewardId: reward.id, code: "DEMO-" + randomBytes(8).toString("hex").toUpperCase(), cost: reward.cost },
      })
      return readProfile(userId, tx)
    })

    if (!profile) return Response.json({ error: "文化幣不足，完成今天的練習即可累積。" }, { status: 409 })
    return Response.json({ profile })
  } catch (error) {
    console.error("Unable to redeem reward", error)
    return Response.json({ error: "兌換暫時無法使用，請再試一次。" }, { status: 503 })
  }
}

