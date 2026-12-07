import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "客話微光 Hakka Spark",
  description: "每天三分鐘，用家裡的腔調，在日常裡開口講客語。",
  appleWebApp: { capable: true, title: "客話微光", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
}
export const viewport: Viewport = { themeColor: "#F9F8F6", viewportFit: "cover" }

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant-TW"><body>{children}</body></html>
}

