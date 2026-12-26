# RW-COORD-001 / VECTOR-STAGES-F62C

**Blob 與物件網址建立合計占目標區間 82.3%。** 14 筆中 Blob 有 11 筆最久，物件網址有 3 筆最久。區間最長的一筆為第 8 筆，8.187 ms 中有 6.025 ms 用在 URL.createObjectURL。建立 Image 本身占比低。

| 序列化結束至呼叫 decode 前 | 合計 ms | 占區間合計 | 每筆中位數 ms | 單筆最大 ms |
|---|---:|---:|---:|---:|
| Blob 建立 | 33.966 | 47.0% | 2.606 | 3.903 |
| URL.createObjectURL | 25.533 | 35.3% | 1.2995 | 6.025 |
| Image 建立 | 0.912 | 1.3% | 0.024 | 0.414 |
| src 指派 | 4.569 | 6.3% | 0.1245 | 1.439 |
| 其餘間隔 | 7.287 | 10.1% | 0.2595 | 2.316 |
| 整個區間 | 72.267 | 100% | 5.0265 | 8.187 |

本次區間占同步產圖總牆鐘時間 72.267／253.725 ms，即 28.5%。前次 VECTOR-SYNC-D731 只保存整段邊界，7 筆為 181.316／390.029 ms，即 46.5%。本次獨立取樣的各段比例不能回填到前次，差異不能視為效能改善或 CPU 成本。未重跑舊基線。

## 驗證

- 來源 6e7a6c34b7ee975a48d93cb090f604ea38dd0a8c。核實 js、assets、index.html、styles.css 與沿用的私測構建 6a320d52f3e23538c011db67dc65fb1caf87c5fc 相同。Chromium 154 無頭 SwiftShader，1440×900、DPR 1，172 檔 SHA-256 PASS。從第十波 screen-native.json.gz 點選繼續一次，追蹤 5.031 秒，模擬時間 1337.833 至 1339.883 秒。
- 僅在隔離頁面包裝瀏覽器介面。以圖集雜湊及回呼原文辨識 run，核對 SVG Blob 傳入物件網址、同一網址指派給同一張 Image 並呼叫 decode。以同執行緒的 CDP 標記記錄四段牆鐘時間，不含後續非同步解碼。各段間的字串準備、參數求值及其他間隔另列。包裝和標記有量測成本，小值不宜外推。
- 14 筆皆收到 didTimeout，逐筆各 12 個標記，皆由唯一的 FunctionCall 及 FireIdleCallback 包含。無遺漏配對、頁面錯誤或 CDP 資料遺失。Node 語法、逐筆加總、獨立依名稱重算各段及離線輸出一致性 PASS。events.json.gz 保留 170 個標記、83 個完整事件和原始串流 SHA-256，未留完整瀏覽器串流。analysis.json 使用微秒。
- 於專案根目錄執行 node tools/qa/vector-stages-f62c/trace.cjs analyze docs/feedback/vector-stages-f62c/events.json.gz new-analysis.json 可離線重算。capture 模式僅接受已核實構建及新輸出檔。
- 既有 dense-overlap 退化 19.8% FAIL 保留。先前各段精確耗時 INCONCLUSIVE。Windows 實體 GPU、效能改善及完整戰役 NOT_TESTED。未改動遊戲、圖集或快取，未合流或發布。
- 若另獲授權，優先以相同 SVG 內容在隔離頁面比較現行 Blob 網址與直接編碼網址的總同步成本，連同解碼、像素一致性與記憶體一起驗證，未通過不採用。

#23 開啟、零留言。分支 codex/riftwatch-vector-stages-f62c，量測提交 097f583212a8b1b986ff62038e091a749aa68804。認領 CAS v843，執行 stages-f62c-20261226-1746，收據 82b58df04fed1e68a4ffa75a782d800fdc65585c。範圍為 tools/qa/vector-stages-f62c/trace.cjs 及 docs/feedback/vector-stages-f62c/ 下 events.json.gz、analysis.json、RECOVERY.json、HANDOFF.md。復原紀錄指向已核實量測提交，交接核實後釋放。QUOTA_PERCENT_UNKNOWN。
