# 📖 番閱

<p align="left">
  <img src="https://img.shields.io/github/stars/denniemok/fanqie-novel-reader?style=for-the-badge&color=yellow" alt="Stars">
  <img src="https://img.shields.io/github/v/release/denniemok/fanqie-novel-reader?style=for-the-badge&color=blue" alt="Release">
  <img src="https://img.shields.io/badge/license-MIT-green.svg?style=for-the-badge" alt="License">
  <img src="https://img.shields.io/badge/demo-fanqietc.com-orange.svg?style=for-the-badge" alt="Demo">
</p>

### 🌟 無廣告、免註冊的番茄小說閱讀器

受夠了廣告干擾嗎？番閱是一個打開網頁就能用的小說閱讀器，讓你專心看故事。

舒服的排版與字型、詞彙層級的繁簡轉換，加上只存在你裝置上的閱讀紀錄，陪你安安靜靜地看完一本書。

### 👉 **立即體驗**：[https://fanqietc.com](https://fanqietc.com)

<br>

## 📸 介面預覽

<p align="center">
  <img src="docs/screenshots/home.webp" width="97%" alt="首頁">
</p>
<p align="center">
  <img src="docs/screenshots/bookshelf.webp" width="48%" alt="書架（深色模式）">
  <img src="docs/screenshots/reader.webp" width="48%" alt="閱讀頁">
</p>

<br>

## ✨ 功能特色

- **零門檻：** 不需註冊或安裝，不受應用程式商店的地區限制，打開網頁就能讀。
- **探索新書：** 內建搜尋、排行榜與推薦，也可以直接貼上網址或書籍 ID。
- **繁簡轉換：** 依詞彙轉換，支援臺灣繁體、香港繁體與原文簡體，還能自訂替換規則修正誤轉。
- **舒適的閱讀體驗：** 支援深色模式，字型、字級、行距、背景與亮度都能調整，適合長時間閱讀。
- **順手的閱讀操作：** 自動記住章節內的閱讀位置，可在閱讀頁直接開啟目錄、搜尋章節，也能用鍵盤左右鍵換章。
- **清楚的閱讀進度：** 首頁與書架會顯示每本書讀到第幾章，點一下就能接著讀。
- **零廣告：** 沒有彈出視窗，也沒有橫幅，畫面上只有你想讀的故事。
- **下載與匯出：** 下載後可離線閱讀，也能匯出成 TXT 或 EPUB，放進 Kindle、Kobo 等電子書閱讀器。
- **備份與還原：** 書架、收藏夾、閱讀紀錄與已下載的章節可以打包成一個檔案，換裝置也不怕遺失。
- **API 狀態：** 定期檢查各鏡像站，預設自動選用可用的來源，也可以在設定中手動切換。
- **PWA 支援：** 可安裝到手機主畫面或電腦，用起來就像一般的 App。
- **資料隱私：** 書架、閱讀紀錄與下載的章節都存在你的瀏覽器中，不需要帳號。

<br>

## 🧩 快速上手

以下任一方式都可以開始閱讀：

**方式一：探索新書**
1. 在首頁點選「找書」。
2. 從搜尋、排行榜或推薦中挑一本喜歡的小說，點選即可開始閱讀。

**方式二：貼上網址或 ID**
1. 在 [番茄小說網](https://fanqienovel.com) 或 [Tomato MTL](https://tomatomtl.com) 複製小說網址（或記下書籍 ID）。
2. 在首頁點選「找書」，切換到「其他」，貼上網址或 ID 後點選「開始閱讀」。

讀過的書會自動加入書架。

<br>

## 🚢 部署與開發

> [!CAUTION]
> 為確保第三方 API 的服務安全與穩定，後端代理服務暫不公開。前端可獨立建置與部署，但需自行設定可用的後端網址。

本專案基於 **Vite + React 18** 建置，需要 **Node.js 24.24+**（或 22.24+），建議使用 `.nvmrc` 指定的版本。

```bash
# 安裝相依套件
npm install

# 複製環境變數範本並填入後端網址
cp .env.example .env

# 本機開發（預設 http://localhost:5173）
npm run dev

# 建置正式版本（靜態檔案位於 dist/）
npm run build
```

**技術細節**：受 [fanqienovel-book](https://github.com/kailous/fanqienovel-book) 啟發重寫。前端透過後端代理轉送請求，呼叫多個番茄小說 API 鏡像站取得與處理資料。繁簡轉換由 [OpenCC](https://github.com/BYVoid/OpenCC) 在前端完成。

<br>

## 📁 專案結構

```
src/
├── components/         # UI 元件
│   ├── bookshelf/      # 書架與收藏
│   ├── catalog/        # 章節目錄
│   ├── chapter/        # 閱讀器
│   ├── discover/       # 新書探索（搜尋、排行榜、推薦）
│   ├── settings/       # 設定面板
│   └── …
├── contexts/           # React Context（主題、下載、轉換模式等）
├── hooks/              # 自訂 Hooks（api、book、discover 等）
├── pages/              # 路由頁面
├── services/           # API 與探索服務
└── utils/              # 工具函式（匯出、快取、繁簡轉換等）
```

<br>

## 💡 注意事項

> [!IMPORTANT]
> 本專案仰賴第三方 API 提供服務，請在使用前詳閱以下說明。資源珍貴，請節制使用。

- 由於使用第三方 API，服務可能隨時變更或失效。若發現網站無法正常運作，可至 [Issues](https://github.com/denniemok/fanqie-novel-reader/issues) 頁面回報。
- 若遇到章節下載失敗，可能是 API 暫時性過載或維護中，請稍後再試。
- 書架與下載的章節存在瀏覽器中，清除瀏覽資料或更換裝置前，請先匯出備份。
- 請勿短時間內頻繁使用，建議單次下載不超過 **500 章**，以減輕伺服器壓力。

<br>

## ⚠️ 免責聲明

- 本專案為非商業性質之個人學習專案，不含廣告、不進行任何形式的營利。
- 本專案內容取自第三方 API，僅供個人閱讀時顯示與繁簡轉換。章節可依需求暫存於本機，以便離線閱讀或匯出個人備份。本專案不會在伺服器存放小說原文，亦不作任何商業再散佈。
- 所有小說內容之著作權均歸原作者及番茄小說所有，請支持正版閱讀。
- 使用者應自行遵守當地法規及番茄小說服務條款，因使用本專案所生之法律責任由使用者自行承擔。
- 若著作權人認為本專案侵害其權益，請透過 [Issues](https://github.com/denniemok/fanqie-novel-reader/issues) 頁面聯繫，我們將儘速處理相關內容或功能。

<br>

## 📋 授權條款

本專案採用 [MIT 授權](LICENSE)。使用本專案原始碼時請保留授權聲明並註明出處。

<br>

## 💡 開發者碎碎念

官方 App 雖然方便，但不時跳出的廣告總在精彩處讓人出戲，內建的繁簡轉換有時也有點生硬。做這個專案的初衷，就是想有一個更舒適、更專注的閱讀空間。

**如果番閱對你有幫助，歡迎按個 ⭐ 支持我繼續維護！**

歡迎至 [Issues](https://github.com/denniemok/fanqie-novel-reader/issues) 提出建議或回報問題。
