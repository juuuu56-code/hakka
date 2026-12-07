# 客話微光 Hakka Spark

用家裡的腔調練習接話。每回合三題、最多三分鐘，包含返鄉招呼、下班歌單、台北職場與生活三個主題。支援四縣、海陸、大埔、饒平、詔安，並隨腔調切換音檔、拼音與適用的說法。

專案使用 Next.js 16 App Router、React 19、TypeScript、Tailwind CSS 4、Lucide、Prisma 6 與 PostgreSQL。[專案檔案結構](TREE.md)

## 本機啟動

需要 Node.js 24、npm 和 PostgreSQL。PostgreSQL 使用自己的連線字串即可。若本機有 Docker，可以先用以下指令啟動開發資料庫。

```sh
docker run --name hakka-spark-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hakka_spark -p 5432:5432 -d postgres:16
```

在專案根目錄複製環境變數範本。Windows PowerShell 使用 `Copy-Item .env.example .env`，macOS 或 Linux 使用下方指令。資料庫帳號、密碼或主機不同時，修改 `.env` 中的 `DATABASE_URL`。密碼中的特殊字元應做 URL 編碼。

```sh
cp .env.example .env
npm ci
npx prisma generate
npm run db:deploy
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)。按住錄音按鈕，等麥克風開啟後開口，再放開送出；第一次授權時也可用「點一下開始錄音」，等權限視窗關閉後再說。手機測試請使用 HTTPS。現有資料庫重新執行 `npm run db:deploy` 會套用待執行遷移並更新教材，學習紀錄及已兌換券碼會保留。

### 模擬正式環境

```sh
npm run typecheck
npm run build
npm start
```

使用正式建置可測試 PWA 安裝與離線提示。Android Chrome 或桌面 Chromium 可從瀏覽器的安裝選單新增到裝置，iOS Safari 可使用分享選單的「加入主畫面」。Service worker 提供離線畫面。課程載入、錄音評分、進度與兌換需要網路。

## 推送到 GitHub

如果從 ZIP 取得專案，解壓縮後進入含 `package.json` 的 `hakka-spark` 目錄。於 GitHub 建立名為 `hakka-spark` 的空白 repository，再用 GitHub 顯示的 HTTPS 或 SSH repo URL 取代下列範例 URL。Git 設定要能以自己的帳號推送。

```sh
git init -b main
git add .
git commit -m "Build Hakka Spark PWA"
git remote add origin https://github.com/YOUR_GITHUB_ACCOUNT/hakka-spark.git
git push -u origin main
```

請一起提交 `package-lock.json`、`render.yaml`、Prisma migrations、圖示與 `public/audio`。本機 `.env` 已列入 `.gitignore`。

## 部署到 Render

### 使用 Blueprint

1. 在 [Render Dashboard](https://dashboard.render.com/) 選 **New → Blueprint**，授權連接剛推送的 GitHub repository，選 `hakka-deploy`。
2. 檢查預覽中的 `hakka-spark` Web Service 和 `hakka-spark-db` PostgreSQL，兩者都在 Singapore。這個 Blueprint 將 Web Service 和 PostgreSQL 都設定為 Free。免費資料庫會在建立後 30 天到期。
3. 建立 Blueprint。Render 透過 `fromDatabase` 注入私有網路的 `DATABASE_URL`，並從 `.node-version` 讀取 Node 版本。
4. 在 Deploy Logs 依序確認建置 `npm ci --include=dev && npx prisma generate && npm run build`和啟動指令 `npm run db:deploy && npm start`。啟動時會先執行 Prisma migration 與教材 seed，再啟動網站。Render 注入 `PORT`，Next.js 會在 `0.0.0.0` 上直接使用該埠。
5. 打開 Render 提供的 HTTPS 網址，檢查 `/api/health` 回傳 `{"ok":true}`，再從首頁切換一次腔調、播放原聲及完成一題錄音。

### 手動連結既有 Render PostgreSQL

1. 於 Render 新增 Web Service，連結 repository，Runtime 選 Node，Region 與既有 PostgreSQL 相同。使用支援 Pre-Deploy Command 的付費 Web Service。
2. 從 PostgreSQL 的 **Connect** 複製 **Internal Database URL**。到 Web Service 的 **Environment** 把它設為 `DATABASE_URL`。
3. 在 Web Service 貼上下表，部署後依上方第 5 步驗證。

| 欄位 | 值 |
| --- | --- |
| Build Command | `npm ci --include=dev && npx prisma generate && npm run build` |
| Pre-Deploy Command | `npm run db:deploy` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

[Render Blueprint 參考](https://render.com/docs/blueprint-spec) · [Render 私有與公開資料庫連線](https://render.com/tutorials/postgres-on-render/connection-strings) · [在 Render 部署 Prisma](https://www.prisma.io/docs/orm/v6/prisma-client/deployment/traditional/deploy-to-render)

## 學習資料、計分與券碼

- 五腔教材共有 45 筆對話題目，配有 44 段不同的原始 MP3。內容使用台北上班族的情境與詞語級原聲，搭配華語情境及客語接話範例。音檔已納入專案，播放無須外部 API 金鑰。辭典提供的錄音原檔完整保留，慢速重播由瀏覽器調整播放速度。[音檔來源與授權](public/audio/CREDITS.md)
- 四縣和海陸的比較例包括「食飽夜」的 `siid bauˋ ia`／`shidˋ bauˊ rha+`、「恁仔細」／「多謝」與「食飯」的 `siid fan`／`shidˋ pon+`。[教育部臺灣客語辭典](https://hakkadict.moe.edu.tw/)
- 學習紀錄與文化幣儲存在 PostgreSQL；同一瀏覽器透過 HttpOnly 訪客 cookie 回到原本的進度。清除瀏覽器資料或更換裝置時，會建立新的訪客進度。
- 每個台北日曆日的前三道不同題目可各得 10 枚文化幣。同題切腔、重錄或重送只計一次。連續完成每日 3 題計入連續練習天數。
- 虛擬優惠券採一次性兌換。兌換、扣款與券碼寫入在同一筆資料庫交易內完成。券碼供產品流程示範。
- 評分是 Mock。瀏覽器上傳音訊 Blob、長度與 Web Audio API 量測的峰值，伺服器用時長與音量產生模擬分數。音訊只在請求內處理，沒有寫入資料庫或磁碟。日後可把 `evaluate-speech` 中的模擬分數區段替換成客語 STT 或腔調評估服務。

## API

| 方法 | 路徑 | 合約 |
| --- | --- | --- |
| GET | `/api/lessons?dialect=HAILU` | 取得指定腔調的課程與原聲路徑。可用值為 SIXIAN、HAILU、DAPU、RAOPING、ZHAOAN |
| GET | `/api/profile` | 取得今日進度、天數、文化幣與已兌換券碼，同時建立或保留訪客 cookie |
| POST | `/api/evaluate-speech` | Multipart 的 `audio`、`itemId`、`dialect`、`durationMs`、`peak`。回傳模擬流利度、準確度、回饋及更新後的進度 |
| POST | `/api/rewards` | JSON 的 `rewardId`，取值 `cafe` 或 `festival`。回傳更新後的餘額與券碼 |
| GET | `/api/health` | 回傳資料庫連線狀態 |

