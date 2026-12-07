import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "客話微光 Hakka Spark", short_name: "客話微光",
    description: "每天三分鐘，用家裡的腔調開口說客語。",
    start_url: "/", scope: "/", display: "standalone", lang: "zh-Hant-TW",
    theme_color: "#F9F8F6", background_color: "#F9F8F6",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}

