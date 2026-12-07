import { db } from "@/lib/db"
import { DAILY_GOAL, MAX_AUDIO_BYTES, POINTS_PER_ITEM, isDialect, type Evaluation } from "@/lib/domain"
import { dateKey, guestId, lockUser, readProfile } from "@/lib/profile"

const MAX_REQUEST = MAX_AUDIO_BYTES + 16_384
const SUPPORTED_AUDIO = /^(audio\/(webm|mp4|ogg|wav|mpeg|aac|x-m4a)|video\/(webm|mp4))(;.*)?$/i

async function readMultipart(request: Request): Promise<FormData> {
  const contentType = request.headers.get("content-type") ?? ""
  if (!contentType.startsWith("multipart/form-data;") || !request.body) throw new TypeError("multipart")
  if (Number(request.headers.get("content-length")) > MAX_REQUEST) throw new RangeError("audio")
  const reader = request.body.getReader()
  const chunks: Uint8Array<ArrayBuffer>[] = []
  let size = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_REQUEST) {
        await reader.cancel()
        throw new RangeError("audio")
      }
      chunks.push(new Uint8Array(value))
    }
  } finally {
    reader.releaseLock()
  }
  return new Response(new Blob(chunks), { headers: { "Content-Type": contentType } }).formData()
}

export async function POST(request: Request) {
  let form: FormData
  try {
    form = await readMultipart(request)
  } catch (error) {
    if (error instanceof RangeError) return Response.json({ error: "錄音檔案過大。" }, { status: 413 })
    return Response.json({ error: "無法讀取這段錄音。" }, { status: 400 })
  }

  const audio = form.get("audio")
  const itemId = form.get("itemId")
  const dialect = form.get("dialect")
  const duration = Number(form.get("durationMs"))
  const peak = Number(form.get("peak"))
  if (!(audio instanceof File) || !audio.size || audio.size > MAX_AUDIO_BYTES || !SUPPORTED_AUDIO.test(audio.type)
    || typeof itemId !== "string" || itemId.length > 120 || !isDialect(dialect)
    || typeof form.get("durationMs") !== "string" || typeof form.get("peak") !== "string"
    || !Number.isFinite(duration) || duration < 0 || duration > 16_000
    || !Number.isFinite(peak) || peak < 0 || peak > 1) {
    return Response.json({ error: "錄音資料不完整或格式不支援，請再錄一次。" }, { status: 400 })
  }

  // Demo scoring uses recording duration and peak level. Replace this block with the STT adapter.
  const passed = duration >= 450 && peak >= 0.012
  const fluency = passed ? Math.min(96, 75 + Math.round(duration / 230)) : 55
  const accuracy = passed ? Math.min(96, 80 + Math.round(peak * 30)) : 55

  try {
    const item = await db.dialogueItem.findFirst({ where: { id: itemId, dialect } })
    if (!item) return Response.json({ error: "這句練習已更新，請重新開啟課程。" }, { status: 404 })
    const userId = await guestId(true)
    if (!userId) throw new Error("Guest session unavailable")
    const day = dateKey()
    const result = await db.$transaction(async (tx): Promise<Evaluation> => {
      let earned = 0
      if (passed) {
        await lockUser(tx, userId)
        const dailyCount = await tx.userProgress.count({ where: { userId, day } })
        if (dailyCount < DAILY_GOAL) {
          const saved = await tx.userProgress.createMany({
            data: { userId, day, lessonId: item.lessonId, position: item.position, points: POINTS_PER_ITEM },
            skipDuplicates: true,
          })
          if (saved.count) {
            earned = POINTS_PER_ITEM
            await tx.user.update({ where: { id: userId }, data: { balance: { increment: earned } } })
          }
        }
      }
      return {
        passed, fluency, accuracy, earned, profile: await readProfile(userId, tx, day),
        feedback: passed ? "你已經開口接話了！把這句留到下次真的遇見時用。"
          : "慢慢來。可以再聽一次原聲，按住麥克風把整句說完。",
      }
    })
    return Response.json(result)
  } catch (error) {
    console.error("Unable to evaluate speech", error)
    return Response.json({ error: "評分暫時無法使用，請再試一次。" }, { status: 503 })
  }
}

