"use client"

import { useCallback, useEffect, useRef, useState } from "react"

type Capture = { audio: Blob; durationMs: number; peak: number }
type Session = {
  context: AudioContext
  stream?: MediaStream
  recorder?: MediaRecorder
  frame?: number
  timeout?: number
  started: number
  peak: number
  duration?: number
}

function release(session: Session) {
  window.cancelAnimationFrame(session.frame ?? 0)
  window.clearTimeout(session.timeout)
  session.stream?.getTracks().forEach((track) => track.stop())
  if (session.context.state !== "closed") void session.context.close().catch(() => {})
}

export function useRecorder(onCapture: (capture: Capture) => void) {
  const [state, setState] = useState<"idle" | "requesting" | "recording" | "finishing">("idle")
  const [level, setLevel] = useState(0)
  const [error, setError] = useState("")
  const current = useRef<Session | null>(null)

  const stop = useCallback((discard = false) => {
    const session = current.current
    if (!session) return
    if (discard || !session.recorder || session.recorder.state !== "recording") {
      current.current = null
      if (session.recorder?.state === "recording") session.recorder.stop()
      release(session)
      setState("idle")
      setLevel(0)
      return
    }
    session.duration = performance.now() - session.started
    setState("finishing")
    session.recorder.stop()
    release(session)
  }, [])

  useEffect(() => {
    function onVisibility() { if (document.hidden) stop(true) }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      document.removeEventListener("visibilitychange", onVisibility)
      const session = current.current
      current.current = null
      if (session) {
        if (session.recorder?.state === "recording") session.recorder.stop()
        release(session)
      }
    }
  }, [stop])

  async function start() {
    if (current.current) return
    setError("")
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder || !window.AudioContext) {
      setError("此瀏覽器無法錄音。請在 HTTPS 或 localhost 使用支援錄音的瀏覽器。")
      return
    }

    let session: Session | undefined
    try {
      const context = new AudioContext()
      session = { context, started: 0, peak: 0 }
      const recording = session
      current.current = recording
      setState("requesting")
      void context.resume().catch(() => {})
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (current.current !== recording) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      recording.stream = stream
      const analyzer = context.createAnalyser()
      analyzer.fftSize = 512
      context.createMediaStreamSource(stream).connect(analyzer)
      const samples = new Float32Array(analyzer.fftSize)
      const formats = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"]
      const mimeType = formats.find((type) => MediaRecorder.isTypeSupported(type))
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      const chunks: Blob[] = []
      recording.recorder = recorder

      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data) }
      recorder.onerror = () => {
        if (current.current !== recording) return
        stop(true)
        setError("麥克風錄音中斷，請再試一次。")
      }
      recorder.onstop = () => {
        if (current.current !== recording) return
        current.current = null
        release(recording)
        setState("idle")
        setLevel(0)
        const audio = new Blob(chunks, { type: recorder.mimeType || chunks[0]?.type || "audio/webm" })
        if (!audio.size || recording.duration === undefined) {
          setError("沒有收到錄音，請按住麥克風說完再放開。")
          return
        }
        onCapture({ audio, durationMs: recording.duration, peak: recording.peak })
      }

      let lastPaint = 0
      function sample(time: number) {
        if (current.current !== recording || recorder.state !== "recording") return
        analyzer.getFloatTimeDomainData(samples)
        const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length)
        recording.peak = Math.min(1, Math.max(recording.peak, rms))
        if (time - lastPaint >= 50) {
          setLevel(Math.min(1, rms * 9))
          lastPaint = time
        }
        recording.frame = window.requestAnimationFrame(sample)
      }

      recording.started = performance.now()
      recorder.start()
      setState("recording")
      recording.frame = window.requestAnimationFrame(sample)
      recording.timeout = window.setTimeout(() => stop(), 15_000)
    } catch (error) {
      if (session && current.current !== session) return
      stop(true)
      setError(error instanceof DOMException && error.name === "NotAllowedError"
        ? "請允許麥克風存取，再開始錄音。"
        : "目前無法開啟麥克風，請確認裝置與權限。")
    }
  }

  return { state, level, error, start, stop }
}

