"use client"

import { ArrowDownRight, ArrowRight, AudioLines, CircleHelp, Clock3, Coffee, Flame, Headphones, House, MapPin, Mic, Radio, Sparkles, Ticket } from "lucide-react"
import { useEffect, useState } from "react"
import { DAILY_GOAL, DIALECTS, REWARDS, dialectKeys, isDialect, type Dialect, type Lesson, type Profile } from "@/lib/domain"
import { DialectSwitcher } from "./DialectSwitcher"
import { PracticeModal } from "./PracticeModal"

const theme = {
  home: { name: "返鄉・長輩對話", icon: House, tone: "tea" },
  music: { name: "下班・耳機時間", icon: Headphones, tone: "peach" },
  taipei: { name: "台北・職場生活", icon: Coffee, tone: "blue" },
}
const EMPTY = { today: 0, streak: 0, balance: 0, redemptions: [] }

export function Dashboard() {
  const [dialect, setDialect] = useState<Dialect>("SIXIAN")
  const [ready, setReady] = useState(false)
  const [onboarding, setOnboarding] = useState(false)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [profile, setProfile] = useState<Profile>(EMPTY)
  const [active, setActive] = useState<string | null>(null)
  const [view, setView] = useState<"learn" | "rewards">("learn")
  const [loading, setLoading] = useState(true)
  const [profileReady, setProfileReady] = useState(false)
  const [error, setError] = useState("")
  const [rewardMessage, setRewardMessage] = useState("")
  const [redeeming, setRedeeming] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    try {
      const saved = localStorage.getItem("hakka-dialect")
      if (isDialect(saved)) setDialect(saved)
      else setOnboarding(true)
    } catch { setOnboarding(true) }
    setReady(true)
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker.register("/sw.js").catch(() => {})
    }
  }, [])

  useEffect(() => {
    function refresh() {
      fetch("/api/profile", { cache: "no-store", signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error()
          return response.json()
        })
        .then((data) => { setProfile(data.profile); setProfileReady(true) })
        .catch(() => { if (!controller.signal.aborted) setProfileReady(false) })
    }

    const controller = new AbortController()
    refresh()
    window.addEventListener("focus", refresh)
    return () => { controller.abort(); window.removeEventListener("focus", refresh) }
  }, [reload])

  useEffect(() => {
    if (!ready) return
    const controller = new AbortController()
    fetch(`/api/lessons?dialect=${dialect}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((data) => { setLessons(data.lessons); setLoading(false) })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("課程暫時無法載入。請確認網路後再試一次。")
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [dialect, ready, reload])

  function chooseDialect(next: Dialect) {
    setOnboarding(false)
    try { localStorage.setItem("hakka-dialect", next) } catch {}
    if (next === dialect) return
    setLessons([])
    setError("")
    setLoading(true)
    setDialect(next)
  }

  function show(next: "learn" | "rewards") {
    setView(next)
    window.scrollTo({ top: 0, behavior: "instant" })
  }

  function retry() {
    setError("")
    setLoading(true)
    setReload((count) => count + 1)
  }

  async function redeem(id: string) {
    setRedeeming(id)
    setRewardMessage("")
    try {
      const response = await fetch("/api/rewards", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rewardId: id }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setProfile(data.profile)
      setRewardMessage("兌換成功。你的示範券已顯示在獎勵卡片上。")
    } catch (error) {
      setRewardMessage(error instanceof Error ? error.message : "暫時無法兌換。")
    } finally {
      setRedeeming(null)
    }
  }

  const lesson = lessons.find((entry) => entry.id === active)
  const first = lessons.find((entry) => entry.items.length > 0)
  const complete = profile.today >= DAILY_GOAL

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="/" aria-label="客話微光首頁">
            <span className="brand-mark"><AudioLines size={23} aria-hidden /></span>
            <span><strong>客話微光</strong><small>HAKKA SPARK</small></span>
          </a>
          <DialectSwitcher value={dialect} onChange={chooseDialect} />
        </div>
      </header>
      <main className="shell main-content" id="main">
        {view === "learn" ? <>
          <section className="hero">
            <div className="hero-art" aria-hidden><i /><i /><i /><i /><i /><span /></div>
            <div className="hero-content">
              <span className="episode"><Clock3 size={15} aria-hidden /> 今日 3 分鐘任務</span>
              <h1>講一句客話，<br />把家的聲音留下。</h1>
              <p>在通勤與午休之間，用家裡的腔調練習接話。</p>
              <button className="button hero-action" disabled={!first || !profileReady} onClick={() => first && setActive(first.id)}>
                <Mic size={19} aria-hidden /> {complete ? "再練一回" : "開始今日練習"} <ArrowRight size={17} aria-hidden />
              </button>
            </div>
          </section>
          {onboarding && <section className="onboarding" aria-labelledby="dialect-title">
            <h2 id="dialect-title">家裡習慣講哪一腔？</h2>
            <div className="dialect-options">
              {dialectKeys.map((entry) => <button key={entry} className="button secondary" onClick={() => chooseDialect(entry)}>{DIALECTS[entry].label}腔</button>)}
            </div>
          </section>}
          <section className="stats" aria-label="今日學習進度">
            <article className="progress-card">
              <div><h2>今日進度</h2><strong>{profile.today} / {DAILY_GOAL} 題</strong></div>
              <progress max={DAILY_GOAL} value={profile.today} aria-label="今日練習完成題數" />
              <p>{complete ? "今天的開口任務完成了！" : "每天完成三題，延續你的練習紀錄。"}</p>
            </article>
            <article className="stat"><Flame size={21} aria-hidden /><div><span>連續練習</span><strong>{profile.streak} <small>天</small></strong></div></article>
            <button className="stat stat-link" onClick={() => show("rewards")}><Sparkles size={21} aria-hidden /><div><span>客家文化幣</span><strong>{profile.balance} <small>枚</small></strong></div><ArrowDownRight className="stat-arrow" size={15} aria-hidden /></button>
          </section>
          {!profileReady && ready && <p className="profile-status" role="status">學習進度尚未載入。<button className="text-button" onClick={retry}>重新整理</button></p>}
          <section className="lesson-section" aria-labelledby="lesson-title">
            <div className="section-heading"><h2 id="lesson-title">今天想聊什麼？</h2><span><MapPin size={15} aria-hidden /> {DIALECTS[dialect].label}腔情境</span></div>
            {loading && <p className="panel" role="status">正在載入{DIALECTS[dialect].label}腔課程…</p>}
            {error && <div className="panel" role="alert">{error} <button className="text-button" onClick={retry}>再試一次</button></div>}
            {!loading && !error && !lessons.length && <p className="panel">這個腔調目前沒有可用課程。</p>}
            <div className="lesson-grid">{lessons.map((entry) => {
              const detail = theme[entry.id as keyof typeof theme] ?? { name: "生活情境", icon: Radio, tone: "blue" }
              const Icon = detail.icon
              return <button className="lesson-card" key={entry.id} onClick={() => setActive(entry.id)} disabled={!entry.items.length || !profileReady}>
                <div className={`card-art ${detail.tone}`} aria-hidden><Icon size={44} strokeWidth={1.35} /><span /></div>
                <div className="card-body"><small>{detail.name}</small><h3>{entry.title}</h3><p>{entry.description}</p><span className="card-meta">{entry.items.length} 題 <ArrowRight size={18} aria-hidden /></span></div>
              </button>
            })}</div>
          </section>
        </> : <section className="rewards-page" aria-labelledby="reward-title">
          <div className="rewards-intro"><span className="brand-mark"><Sparkles size={23} aria-hidden /></span><h1 id="reward-title">文化幣與生活</h1><p>已累積 <strong>{profile.balance}</strong> 枚文化幣</p></div>
          <p className="reward-note"><CircleHelp size={18} aria-hidden /> 這裡提供虛擬獎勵與示範券碼。</p>
          <div className="reward-grid">{REWARDS.map((reward) => {
            const redemption = profile.redemptions.find((entry) => entry.rewardId === reward.id)
            return <article className="panel reward-card" key={reward.id}>
              <Ticket className="reward-icon" size={28} aria-hidden />
              <h2>{reward.title}</h2><p>{reward.description}</p>
              {redemption ? <p className="coupon">示範券碼 <code>{redemption.code}</code></p> :
                <button className="button primary" disabled={!!redeeming || !profileReady || profile.balance < reward.cost} onClick={() => void redeem(reward.id)}>
                  {redeeming === reward.id ? "兌換中…" : `兌換 · ${reward.cost} 枚`}
                </button>}
            </article>
          })}</div>
          <p role="status">{rewardMessage}</p>
          <section className="panel community"><h2>在台北遇見客家</h2><p>看看文化主題公園的展覽、導覽與活動。</p><a className="text-button" href="https://ssl.thcp.org.tw/" target="_blank" rel="noreferrer">臺北市客家文化主題公園</a></section>
        </section>}
      </main>
      <nav className="bottom-nav" aria-label="主要導覽">
        <button aria-current={view === "learn" ? "page" : undefined} onClick={() => show("learn")}><House size={19} aria-hidden />學習</button>
        <button aria-current={view === "rewards" ? "page" : undefined} onClick={() => show("rewards")}><Ticket size={19} aria-hidden />文化幣</button>
      </nav>
      {lesson && <PracticeModal key={`${dialect}-${lesson.id}`} lesson={lesson} dialect={dialect} onDialectChange={chooseDialect} onClose={() => setActive(null)} onProfile={setProfile} />}
    </>
  )
}

