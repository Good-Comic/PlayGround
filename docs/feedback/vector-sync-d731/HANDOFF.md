# RW-COORD-001 / VECTOR-SYNC-D731

**本次長閒置回呼與同步產圖的對應 PASS。** 第十波既有存檔 screen-native.json.gz 續讀一次。5.293 秒牆鐘內 7 筆 FireIdleCallback 全部匹配 vectorFrameImage 排入的 run，皆為 didTimeout。以牆鐘至少 50 ms 標示長回呼，5 筆全匹配。50 ms 也是本版排入時的 timeout，該參數限制等待排程的時間，並不限制執行時長。

| 量測 | 實測 ms |
|---|---:|
| FireIdleCallback 合計 | 413.536 |
| 其中 FunctionCall 合計 | 400.530 |
| 其中 run 同步段合計 | 390.029 |
| 同步段最短／中位／最長 | 27.239／60.681／79.451 |
| 同步段內 DOMParser 解析 | 175.865 |
| 解析結束到序列化前 | 20.911 |
| XMLSerializer 序列化 | 6.198 |
| 序列化結束到呼叫 decode 前 | 181.316 |
| decode 呼叫至傳回 Promise | 2.791 |
| 其餘首尾間隔 | 2.948 |

同步段占上述閒置回呼合計 94.3%。解析占同步段 45.1%，序列化結束到呼叫 decode 前占 46.5%。後者含組字串、Blob、物件網址、Image 建立及 src 指派，尚無單項歸因。最長回呼 85.113 ms，內層 FunctionCall 牆鐘 79.516 ms、執行緒時間 29.890 ms，不能將牆鐘全數解讀為 CPU 成本。

## 證據與限制

- 來源 3a4e6365b69cae6c0411c97538308bff410caac4。沿用 6a320d52f3e23538c011db67dc65fb1caf87c5fc 私測構建，兩者 js、assets、index.html、styles.css 無差異。172 檔 SHA-256 核實，Chromium 154 無頭 SwiftShader、1440×900、DPR 1。第十波模擬時間 1337.383 至 1338.283 秒，無頁面例外或 CDP 資料遺失。
- 隔離頁面以已固定雜湊的 js/sprite-atlas.js 完整函式原文匹配 run，保留排程選項及參數。標記同步進入至 async 函式回傳 Promise，不計隨後的解碼等待。未量測每次快取查找或排程前的呼叫。標記與包裝有額外成本。
- events.json.gz 含 58 筆時間標記、43 筆同執行緒完整事件，保留原串流 SHA-256，未保存其餘瀏覽器串流。analysis.json 單位微秒。Node 確認每組標記順序、唯一包含它的 FunctionCall 與外層 FireIdleCallback、區間加總及離線重算一致。以另一個方向檢查每筆閒置回呼也恰含同一工作的 8 個標記。
- 從根目錄執行 node tools/qa/vector-sync-d731/trace.cjs analyze docs/feedback/vector-sync-d731/events.json.gz new-analysis.json 可重算。capture 模式依序接受原本機構建目錄與新輸出檔名。
- 舊追蹤的 88.767 ms 回呼及更早第 44 幀仍為 INCONCLUSIVE，未留對應標記。既有 200 圓密集隊形退化 19.8% FAIL 保留。Windows 實體 GPU、效能改善與完整戰役 NOT_TESTED。無遊戲修改、合流或部署。
- 若另獲授權，先核 #23 與 CAS，再分段量測 Blob、物件網址、Image 及 src 指派，辨識是否有單項集中成本。暫不變更圖集或快取。

分支 codex/riftwatch-vector-sync-d731，核實證據 16aa6db6df41b5a0a53c6ae9d502251a1e2feb9d。#23 開啟、零留言。CAS v841，執行 vector-d731-20261226-1249，收據 f4771763532c92774bfaee9737c87797f60e6dec。範圍為 tools/qa/vector-sync-d731/trace.cjs 及 docs/feedback/vector-sync-d731/ 下的 events.json.gz、analysis.json、RECOVERY.json、HANDOFF.md。復原紀錄釘選證據提交，交接核實後釋放。QUOTA_PERCENT_UNKNOWN。
