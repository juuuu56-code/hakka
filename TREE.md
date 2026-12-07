# 專案資料夾結構

```text
hakka-spark/
├── .env.example
├── .gitignore
├── .node-version
├── package.json
├── package-lock.json
├── render.yaml
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20261207000000_init/
│           └── migration.sql
├── public/
│   ├── audio/
│   │   ├── CREDITS.md
│   │   ├── sixian/   （9 段 MP3）
│   │   ├── hailu/    （9 段 MP3）
│   │   ├── dapu/     （9 段 MP3）
│   │   ├── raoping/  （9 段 MP3）
│   │   └── zhaoan/   （8 段 MP3）
│   ├── icons/
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   └── maskable-512.png
│   ├── offline.html
│   └── sw.js
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── evaluate-speech/route.ts
│   │   │   ├── health/route.ts
│   │   │   ├── lessons/route.ts
│   │   │   ├── profile/route.ts
│   │   │   └── rewards/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── manifest.ts
│   │   └── page.tsx
│   ├── components/
│   │   ├── Dashboard.tsx
│   │   ├── DialectSwitcher.tsx
│   │   ├── PracticeModal.tsx
│   │   └── useRecorder.ts
│   └── lib/
│       ├── db.ts
│       ├── domain.ts
│       └── profile.ts
├── README.md
└── TREE.md
```

