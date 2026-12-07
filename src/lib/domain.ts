export const DIALECTS = {
  SIXIAN: { label: "四縣", color: "#2B4C7E" },
  HAILU: { label: "海陸", color: "#276656" },
  DAPU: { label: "大埔", color: "#814C36" },
  RAOPING: { label: "饒平", color: "#6D4B77" },
  ZHAOAN: { label: "詔安", color: "#775223" },
} as const

export type Dialect = keyof typeof DIALECTS
export const dialectKeys = Object.keys(DIALECTS) as Dialect[]
export function isDialect(input: unknown): input is Dialect {
  return typeof input === "string" && Object.hasOwn(DIALECTS, input)
}

export const DAILY_GOAL = 3
export const POINTS_PER_ITEM = 10
export const MAX_AUDIO_BYTES = 2 * 1024 * 1024

export const REWARDS = [
  { id: "cafe", title: "台北客家主題咖啡廳折價券", description: "用一杯擂茶的時間，約朋友講一句客語。", cost: 30 },
  { id: "festival", title: "客家音樂祭抽獎券", description: "把耳機裡的客語，帶進週末的現場。", cost: 60 },
] as const

export type PracticeItem = {
  id: string
  position: number
  scene: string
  prompt: string
  translation: string
  pinyin: string
  response: string
  responseMeaning: string
  responsePinyin: string
  note: string
  audioUrl: string
  sourceUrl: string
}

export type Lesson = {
  id: string
  title: string
  description: string
  items: PracticeItem[]
}

export type Profile = {
  today: number
  streak: number
  balance: number
  redemptions: { rewardId: string; code: string }[]
}

export type Evaluation = {
  passed: boolean
  fluency: number
  accuracy: number
  feedback: string
  earned: number
  profile: Profile
}

