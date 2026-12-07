import { db } from "@/lib/db"
import { isDialect } from "@/lib/domain"

export async function GET(request: Request) {
  const dialect = new URL(request.url).searchParams.get("dialect") ?? "SIXIAN"
  if (!isDialect(dialect)) return Response.json({ error: "請選擇支援的客語腔調。" }, { status: 400 })

  try {
    const lessons = await db.lesson.findMany({
      orderBy: { position: "asc" },
      include: { items: { where: { dialect }, orderBy: { position: "asc" } } },
    })
    return Response.json({ lessons }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Unable to load lessons", error)
    return Response.json({ error: "目前無法載入課程，請稍後再試。" }, { status: 503 })
  }
}

