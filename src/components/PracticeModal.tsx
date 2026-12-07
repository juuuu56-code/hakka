"use client"

import { AudioLines, Check, ChevronRight, Headphones, Mic, Play, Sparkles, Square, Volume2, X } from "lucide-react"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { DIALECTS, type Dialect, type Evaluation, type Lesson, type Profile } from "@/lib/domain"
import { DialectSwitcher } from "./DialectSwitcher"
import { useRecorder } from "./useRecorder"

type Props = {
  lesson: Lesson
  dialect: Dialect
  onDialectChange: (dialect: Dialect) => void
  onClose: () => void
  onProfile: (profile: Profile) => void
}

export function PracticeModal({ lesson, dialect, onDialectChange, onClose, onProfile }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLAudioElement>(null)
  const pending = useRef<AbortController | null>(null)
  const feedback = useRef<HTMLHeadingElement>(null)
  const [index, setIndex] = useState(0)
  const [step, setStep] = useState<"listen" | "hint" | "speak" | "done">("listen")
  const [pinyin, setPinyin] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<Evaluation | null>(null)
  const [earned, setEarned] = useState(0)
  const [completed, setCompleted] = useState(0)
  const [expired, setExpired] = useState(false)
  const [seconds, setSeconds] = useState(180)
  const item = lesson.items[index]

  async function evaluate({ audio, durationMs, peak }: { audio: Blob; durationMs: number; peak: number }) {
    const controller = new AbortController()
    pending.current = controller
    const form = new FormData()
    form.set("audio", audio, "answer")
    form.set("itemId", item.id)
    form.set("dialect", dialect)
    form.set("durationMs", String(durationMs))
    form.set("peak", String(peak))
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/evaluate-speech", { method: "POST", body: form, signal: controller.signal })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      const evaluation = data as Evaluation
      setResult(evaluation)
      onProfile(evaluation.profile)
      setEarned((value) => value + evaluation.earned)
      if (evaluation.passed) setCompleted((count) => count + 1)
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof Error ? error.message : "送出錄音失敗，請再試一次。")
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null
        setBusy(false)
      }
    }
  }

  const recorder = useRecorder(evaluate)
  const stopRecording = recorder.stop

  useEffect(() => {
    const element = dialog.current
    const oldOverflow = document.body.style.overflow
    element?.showModal()
    document.body.style.overflow = "hidden"
    return () => {
      pending.current?.abort()
      element?.close()
      document.body.style.overflow = oldOverflow
    }
  }, [])

  const finished = step === "done"
  useEffect(() => {
    if (finished) return
    const end = Date.now() + 180_000
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setSeconds(remaining)
      if (!remaining) {
        window.clearInterval(timer)
        stopRecording(true)
        player.current?.pause()
        setExpired(true)
        setStep("done")
      }
    }, 500)
    return () => window.clearInterval(timer)
  }, [finished, stopRecording])

  useEffect(() => { if (result || step === "done") feedback.current?.focus() }, [result, step])

  useEffect(() => {
    const audio = player.current
    return () => { audio?.pause() }
  }, [item.audioUrl, finished])

  async function play(slow = false) {
    const audio = player.current
    if (!audio) return
    setError("")
    audio.currentTime = 0
    audio.playbackRate = slow ? 0.75 : 1
    try { await audio.play() } catch { setError("原聲暫時無法播放。可以開啟辭典來源或先看提示。") }
  }

  function next() {
    player.current?.pause()
    setPlaying(false)
    if (index + 1 === lesson.items.length) {
      setStep("done")
      return
    }
    setIndex(index + 1)
    setStep("listen")
    setPinyin(false)
    setResult(null)
    setError("")
  }

  function beginRecording() {
    if (busy || result?.passed) return
    player.current?.pause()
    setResult(null)
    setError("")
    void recorder.start()
  }

  const recordDisabled = busy || recorder.state === "finishing"
  const capturing = recorder.state === "recording" || recorder.state === "requesting"
  const activeStep = step === "listen" ? 0 : step === "hint" ? 1 : 2

  return <dialog ref={dialog} className="practice" aria-labelledby="practice-title" onCancel={(event) => { event.preventDefault(); onClose() }}>
    <header className="practice-top">
      <div><small>情境練習</small><h2 id="practice-title">{lesson.title}</h2></div>
      <div className="practice-actions">
        <DialectSwitcher value={dialect} onChange={onDialectChange} />
        <button className="icon-button" onClick={onClose} aria-label="關閉練習" autoFocus><X size={21} aria-hidden /></button>
      </div>
    </header>
    {step === "done" ? <div className="practice-content summary">
      <span className="brand-mark"><Sparkles aria-hidden /></span>
      <h3 ref={feedback} tabIndex={-1}>{expired ? "三分鐘到了" : "這回練習完成了"}</h3>
      <p>完成 {completed} 題，獲得 {earned} 枚客家文化幣。</p>
      {busy && <p role="status">正在結算最後一題…</p>}
      {lesson.id === "music" && <p>金句「轉屋下」（回家）<br /><a className="text-button" href="https://www.youtube.com/watch?v=uosNvBjoBuI" target="_blank" rel="noreferrer">聽葉鈺渟〈菱潭街〉原版 MV</a></p>}
      <button className="button primary" onClick={onClose}>回到首頁</button>
    </div> : <>
      <div className="practice-content">
        <div className="practice-count"><span>第 {index + 1} / {lesson.items.length} 題</span><time>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</time></div>
        <ol className="steps">{["聽原聲", "看提示", "開口說"].map((label, i) => <li key={label} aria-current={i === activeStep ? "step" : undefined}>{label}</li>)}</ol>
        <div className="scene"><Headphones size={37} strokeWidth={1.4} aria-hidden /><p>{item.scene}</p></div>
        <audio ref={player} key={item.audioUrl} src={item.audioUrl} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
        <div className="audio-row">
          <button className="button secondary" onClick={() => void play()} disabled={capturing || busy}>{playing ? <Volume2 size={18} aria-hidden /> : <Play size={18} aria-hidden />}{playing ? "重播原聲" : `播放${DIALECTS[dialect].label}腔原聲`}</button>
          <a href={item.sourceUrl} target="_blank" rel="noreferrer">教育部辭典原聲來源</a>
        </div>
        {step !== "listen" && <div className="prompt">
          <p><strong lang="hak-TW">{item.prompt}</strong> <span>{item.translation}</span></p>
          <p>你可以接 <strong lang="hak-TW">{item.response}</strong> <span>{item.responseMeaning}</span></p>
          <button className="text-button" aria-expanded={pinyin} aria-controls="transcription" onClick={() => setPinyin(!pinyin)}>{pinyin ? "隱藏拼音" : "顯示拼音"}</button>
          <p id="transcription" hidden={!pinyin}>{item.pinyin} → {item.responsePinyin}</p>
          <p className="dialect-note">{item.note}</p>
        </div>}
        {result && <section className="speech-feedback">
          <h3 ref={feedback} tabIndex={-1}>{result.passed ? "接話成功" : "再試一次"}</h3>
          <p>{result.feedback}</p><p>模擬分數　流利度 {result.fluency} · 準確度 {result.accuracy}{result.earned ? ` · +${result.earned} 文化幣` : ""}</p>
          {!result.passed && <button className="text-button" onClick={() => void play(true)}>播放慢速原聲</button>}
        </section>}
        {(error || recorder.error) && <p className="practice-error" role="alert">{error || recorder.error}</p>}
      </div>
      <footer className="practice-bottom">
        {step === "listen" && <button className="button primary wide" onClick={() => setStep("hint")}>看提示 <ChevronRight size={18} aria-hidden /></button>}
        {step === "hint" && <button className="button primary wide" onClick={() => setStep("speak")}>準備接話 <Mic size={18} aria-hidden /></button>}
        {step === "speak" && (result?.passed ?
          <button className="button primary wide" onClick={next}>{index + 1 === lesson.items.length ? "看練習結果" : "下一句"} <Check size={18} aria-hidden /></button> :
          <div className="capture">
            <div className="capture-level" aria-hidden>
              {Array.from({ length: 15 }, (_, bar) => <i key={bar} style={{ "--scale": 0.12 + recorder.level * (1 - Math.abs(7 - bar) / 10) } as CSSProperties} />)}
            </div>
            <p role="status">{busy ? "正在送出模擬評分…" : recorder.state === "requesting" ? "正在開啟麥克風…" : recorder.state === "recording" ? "錄音中，可以開口了" : "錄音只用於這次模擬評分"}</p>
            <button type="button" className="button primary wide hold" disabled={recordDisabled} aria-label="按住說話，放開送出"
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0 || capturing) return
                event.currentTarget.setPointerCapture(event.pointerId)
                beginRecording()
              }}
              onPointerUp={(event) => { if (event.isPrimary && event.currentTarget.hasPointerCapture(event.pointerId)) recorder.stop() }}
              onPointerCancel={() => recorder.stop(true)}
              onKeyDown={(event) => {
                if (event.key !== " " && event.key !== "Enter") return
                event.preventDefault()
                if (!event.repeat && !capturing) beginRecording()
              }}
              onKeyUp={(event) => {
                if (event.key !== " " && event.key !== "Enter") return
                event.preventDefault()
                if (capturing) recorder.stop()
              }}
              onClick={(event) => { if (event.detail === 0 && !capturing) beginRecording() }}>
              {capturing ? <AudioLines size={21} aria-hidden /> : <Mic size={21} aria-hidden />} {capturing ? "放開送出" : "按住說話"}
            </button>
            <button type="button" className="text-button tap-record" disabled={recordDisabled} onClick={() => capturing ? recorder.stop() : beginRecording()}>
              {capturing && <Square size={15} aria-hidden />}{capturing ? "停止錄音" : "點一下開始錄音"}
            </button>
          </div>)}
      </footer>
    </>}
  </dialog>
}

