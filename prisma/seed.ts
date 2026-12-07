import { PrismaClient } from "@prisma/client"
import { DIALECTS, dialectKeys, type Dialect } from "../src/lib/domain.ts"

const prisma = new PrismaClient()
type Five<T> = readonly [T, T, T, T, T]
type Line = { text: string; meaning: string; readings: Five<string> }
type Prompt = Line & { source: number; recording: string | Five<string> }
type Exercise = {
  scene: string
  prompt: Prompt
  response: Line
  variation?: Partial<Record<Dialect, { prompt?: Prompt; response?: Line; scene?: string }>>
  note?: string
}

const dinner: Prompt = { text: "食飽夜？", meaning: "吃過晚飯了嗎？", source: 14671,
  recording: "hk0000011718", readings: ["siid bauˋ ia", "shidˋ bauˊ rha+", "shidˋ bau^ rhaˋ", "shed bauˋ rhiaˊ", "shiedˋ bau^ rhia"] }
const eat: Prompt = { text: "食！", meaning: "吃吧！", source: 14655,
  recording: "hk0000011692", readings: ["siid", "shidˋ", "shidˋ", "shed", "shiedˋ"] }
const eatFull: Line = { text: "食飽。", meaning: "吃飽了。", readings: ["siid bauˋ", "shidˋ bauˊ", "shidˋ bau^", "shed bauˋ", "shiedˋ bau^"] }
const tea: Prompt = { text: "茶？", meaning: "要喝茶嗎？", source: 6162,
  recording: "hk0000000831", readings: ["caˇ", "ca", "caˇ", "ca", "caˋ"] }
const thanks: Line = { text: "多謝。", meaning: "謝謝。", readings: ["doˊ qia", "doˋ cia+", "do+ ciaˋ", "doˇ ciaˊ", "gam^ cia"] }
const thanksVariants = {
  SIXIAN: { response: { text: "恁仔細。", meaning: "謝謝。", readings: ["anˋ ziiˋ se", "doˋ cia+", "do+ ciaˋ", "doˇ ciaˊ", "gam^ cia"] } },
  ZHAOAN: { response: { ...thanks, text: "感謝。" } },
} satisfies Exercise["variation"]
const greeting: Line = { text: "食飽吂？", meaning: "吃飽了嗎？（見面招呼）",
  readings: ["siid bauˋ mangˇ", "shidˋ bauˊ mang", "shidˋ bau^ mangˇ", "shed bauˋ mangˇ", "shiedˋ bau^ mangˇ"] }
const listen: Prompt = { text: "聽！", meaning: "聽聽看！", source: 15319,
  recording: "hk0000012614", readings: ["tangˊ", "tangˇ", "ten+", "tenˇ", "tenˇ"] }
const song: Prompt = { text: "歌。", meaning: "歌曲。", source: 8881,
  recording: "hk0000004321", readings: ["goˊ", "goˋ", "go+", "goˇ", "gooˇ"] }
const melody: Prompt = { text: "旋律。", meaning: "旋律。", source: 9652,
  recording: "hk0000005315", readings: ["hienˇ lid", "hien ludˋ", "sienˇ ludˋ", "hien lud", "hienˋ ludˋ"] }
const sing: Line = { text: "唱歌。", meaning: "唱歌。", readings: ["cong goˊ", "chongˇ goˋ", "chongˋ go+", "chongˋ goˇ", "chong^ gooˇ"] }
const cafe: Prompt = { text: "食堂？", meaning: "去餐館嗎？", source: 14667,
  recording: "hk0000011712", readings: ["siid tongˇ", "shidˋ tong", "shidˋ tongˇ", "shid tong", "shiedˋ tongˋ"] }
const work: Prompt = { text: "係？", meaning: "是嗎？", source: 9466,
  recording: "hk0000005077", readings: ["he", "heˇ", "heˋ", "heˊ", "he"] }
const come: Prompt = { text: "來！", meaning: "來！", source: 11806,
  recording: "hk0000007995", readings: ["loiˇ", "loi", "loiˇ", "loi", "loiˋ"] }

const lessons: { id: string; title: string; description: string; exercises: Exercise[] }[] = [
  { id: "home", title: "週末返鄉不詞窮", description: "從晚飯、奉茶到見面招呼，找回家裡那個熟悉的腔。",
    exercises: [
      { scene: "週五搭車返鄉，一進門阿婆就問你吃過晚飯了嗎？", prompt: dinner, response: eatFull,
        variation: { ZHAOAN: { prompt: eat, scene: "週五返鄉，阿媽端上飯菜，招呼你吃飯。你已經吃飽了。" } },
        note: "四縣的「食」讀 siid，海陸讀 shidˋ；詔安讀 shiedˋ。" },
      { scene: "飯後長輩端茶過來，問你要不要喝。先接一句道謝。", prompt: tea, response: thanks, variation: thanksVariants,
        note: "道謝時，四縣這題用「恁仔細」，海陸用「多謝」，詔安用「感謝」。" },
      { scene: "阿伯遠遠招手喚你過去。你走到他旁邊，順勢用客語打招呼。", prompt: come, response: greeting,
        note: "「食飽吂」也可以當見面招呼語。" },
    ] },
  { id: "music", title: "聽歌學客語", description: "把下班歌單裡的客語，變成能和朋友接上的一句話。",
    exercises: [
      { scene: "捷運出站時朋友分你一邊耳機，請你聽新歌的副歌。用客語說「聽歌」。",
        prompt: listen, response: { text: "聽歌。", meaning: "聽歌。", readings: ["tangˊ goˊ", "tangˇ goˋ", "ten+ go+", "tenˇ goˇ", "tenˇ gooˇ"] } },
      { scene: "在 Legacy 看完表演，朋友說到剛剛那段旋律。用一個詞回應你的好心情。",
        prompt: melody, response: { text: "暢！", meaning: "開心！", readings: ["tiong", "tiongˇ", "tiongˋ", "tiongˋ", "tiung^"] },
        note: "「暢」在這個情境表示高興。" },
      { scene: "朋友滑到週末音樂祭的短片，指著副歌喊「歌」。你提議一起唱。",
        prompt: song, response: sing, note: "詔安的「歌」拼成 gooˇ，四縣拼成 goˊ。" },
    ] },
  { id: "taipei", title: "台北客家人暗号", description: "從午餐約伴、辦公室確認，到市區碰面，用客語接回去。",
    exercises: [
      { scene: "午休時間，同事指著巷口餐館問要不要去。你接「吃飯」。", prompt: cafe,
        response: { text: "食飯。", meaning: "吃飯。", readings: ["siid fan", "shidˋ pon+", "shidˋ ponˋ", "shed ponˊ", "shiedˋ pon"] },
        note: "四縣的「飯」讀 fan，另外四腔這題讀 pon，但調值不同。" },
      { scene: "會議前，同事指著你的投影片，用「係？」確認檔案。你用客語回答「是」。",
        prompt: work, response: { ...work, text: "係。", meaning: "是。" } },
      { scene: "下班在北車碰面，同事遞來一盒粄條請你吃。用客語道謝。",
        prompt: eat, response: thanks, variation: thanksVariants,
        note: "四縣這題說「恁仔細」，海陸說「多謝」，詔安說「感謝」。" },
    ] },
]

async function seed() {
  await prisma.$transaction(async (tx) => {
    for (const [lessonIndex, lesson] of lessons.entries()) {
      const base = { title: lesson.title, description: lesson.description, position: lessonIndex + 1 }
      await tx.lesson.upsert({ where: { id: lesson.id }, update: base, create: { id: lesson.id, ...base } })
      for (const [exerciseIndex, exercise] of lesson.exercises.entries()) {
        for (const [dialectIndex, dialect] of dialectKeys.entries()) {
          const chosen = exercise.variation?.[dialect]
          const played = chosen?.prompt ?? exercise.prompt
          const spoken = chosen?.response ?? exercise.response
          const position = exerciseIndex + 1
          const variant = dialectIndex + 1
          const id = `${lesson.id}-${position}-${dialect.toLowerCase()}`
          const record = typeof played.recording === "string" ? `${played.recording}-1-${variant}` : played.recording[dialectIndex]
          const item = {
            lessonId: lesson.id, dialect, position, scene: chosen?.scene ?? exercise.scene,
            prompt: played.text, translation: played.meaning, pinyin: played.readings[dialectIndex],
            response: spoken.text, responseMeaning: spoken.meaning, responsePinyin: spoken.readings[dialectIndex],
            note: exercise.note ?? `${DIALECTS[dialect].label}腔的音讀請以這題的原聲與拼音為準。`,
            audioUrl: `/audio/${dialect.toLowerCase()}/${record}.mp3`,
            sourceUrl: `https://hakkadict.moe.edu.tw/search_result/?id=${played.source}&accent=${variant}`,
          }
          await tx.dialogueItem.upsert({ where: { id }, create: { id, ...item }, update: item })
        }
      }
    }
  })
}

seed().catch((error) => { console.error(error); process.exitCode = 1 }).finally(() => prisma.$disconnect())

