import { guestId, readProfile } from "@/lib/profile"

export async function GET() {
  try {
    const profile = await readProfile(await guestId(true))
    return Response.json({ profile }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    console.error("Unable to load profile", error)
    return Response.json({ error: "暫時無法讀取學習進度。" }, { status: 503 })
  }
}

