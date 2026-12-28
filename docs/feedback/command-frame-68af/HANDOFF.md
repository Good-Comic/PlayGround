# RW-COORD-001 / COMMAND-FRAME-68AF

**一次右鍵移動，五人接令，第一人於輸入後約 18.8 ms 位移，對應影格於 66.3 ms 取得 Chromium 呈現回報。** 此次沒有重現歷史慢幀。慢幀是否延誤命令仍為 INCONCLUSIVE。

**One right click issued a move to five villagers.** First displacement was observed about 18.8 ms after input and Chromium reported presentation of the corresponding frame at 66.3 ms. The historical stall did not recur. Its effect on orders remains INCONCLUSIVE.

## 同次播放 / Single playback

原生第十波 118.02 秒讀檔，沿用五名村民的選取。Chromium 154.0.8037.57、無頭 SwiftShader、1440×900、DPR 1。既有構建 172 檔 SHA-256 符合，與分支起點的遊戲原始碼及資源無差異。暖機約 1.2 秒。外部測試器收到第三幀開始通知後等 10 ms，再送一次右鍵。不阻塞遊戲、不代跑模擬步、未跨播放合併。以下為同一主框架追蹤，單位 ms，時間以可信 pointerdown 的 DOM timeStamp 為零。表內取到 0.1 ms。

The native wave 10 save resumed at 118.02 s with five villagers already selected. Headless Chromium 154.0.8037.57 with SwiftShader, 1440×900, DPR 1. All 172 existing build hashes matched. Game sources and assets matched the branch base. After about 1.2 s warmup the external driver waited 10 ms from the third frame notification and sent one right click. Normal game updates, no added game-thread waits and no joins across runs. All timings use the same main frame, in ms relative to the trusted pointerdown DOM timeStamp, rounded to 0.1 ms.

| 階段 / Stage | ms | 觀測 / Observation |
|---|---:|---|
| INTENT | −71.9 | 啟用追蹤，準備移往空地 (784, 572) / Armed the ground move |
| COMMAND_SENT | 0.0 | 瀏覽器輸入時間，11.3 ms 開始派送 / Browser event time, dispatch began at 11.3 ms |
| COMMAND_ACCEPTED | 15.2 | issueCommand 返回，五人均有新目的地 / All five had fresh manual destinations at return |
| EXECUTED | 18.8 | 第 4 幀 #113 首次在新目標下位移 / First movement on the new order in frame 4 |
| EFFECT_OBSERVED | 66.3 | 第 4 幀含更新位置及移動標記繪製，瀏覽器回報呈現 / Browser presentation of frame 4 after position update and marker draw |

- PASS。第 4 幀 #113、#245 位移，第 5 幀 #266、#351，第 6 幀 #371（83.1 ms）。以新目標物件身分、moveAlong 前後座標及繪製時狀態核對，排除舊命令。未追蹤抵達。
- PASS. Units #113 and #245 moved in frame 4, #266 and #351 in frame 5 and #371 in frame 6 (83.1 ms). Verified new goal object identity, displacement inside moveAlong and persistence at draw. Arrival was not measured.
- PASS。第 4 幀繪製返回為 30.6 ms。使用包住回呼的 AnimationFrame 識別碼 d9ec720024165694 配對 AnimationFrame::Presentation。起始序號 221 的非分叉 PipelineReporter 為 STATE_PRESENTED_ALL，結束時戳與呈現回報相同。回報當下序號為 223。30.1 ms 的呈現屬前一幀，已排除。
- PASS. Drawing returned at 30.6 ms. AnimationFrame ID d9ec720024165694 enclosing the callback matched AnimationFrame::Presentation. The non-forked PipelineReporter for starting sequence 221 ended at the same timestamp with STATE_PRESENTED_ALL. Feedback carried sequence 223. The 30.1 ms presentation belonged to the preceding frame.
- INCONCLUSIVE。前一遊戲回呼在輸入前約 0.5 ms 結束，承載該幀的主執行緒工作到輸入後 10.9 ms 才結束。23 個幀起點間隔 P50／P95／最大值為 31.2／37.3／37.6 ms（最近秩）。無法推算歷史 345.9 ms 那一幀造成的延誤或一般玩家延遲。追蹤後截圖的 HUD 覆蓋點擊處，無法由此證明首幀標記可見。
- INCONCLUSIVE. The preceding callback ended about 0.5 ms before input. Its enclosing main-thread task ended 10.9 ms after input. Across 23 frame-start intervals, nearest-rank P50/P95/max were 31.2/37.3/37.6 ms. This cannot quantify the impact of the historical 345.9 ms frame or typical player latency. The HUD covers the click location in the later screenshot. First-frame marker visibility is unconfirmed.
- PASS。追蹤未回報遺失，無分頁錯誤。Node 離線重算一致。測試副本中六種輸入或位移錯配均遭拒絕，四種呈現錯配或缺漏均判為 INCONCLUSIVE。封存選定的時間事件和原追蹤雜湊。
- PASS. No reported trace loss or page errors. Node replay matched. Six malformed input or motion copies were rejected. Four missing or mismatched presentation cases remained INCONCLUSIVE. Selected timing events and the raw trace hash are archived.
- 密集重疊 19.8% FAIL 保留。完整戰役、真人、實體 GPU、效能改善均 NOT_TESTED。未改遊戲、合流或部署。若另獲授權，下一步只在自然長回呼期間核對一次輸入與主執行緒重疊。
- Dense overlap 19.8% remains FAIL. Full campaign, human play, physical GPU and performance improvement NOT_TESTED. No game changes, integration or release. If separately authorized, check one input overlapping a naturally long game callback.

## 復原與離線核對 / Recovery and offline verification

```text
branch codex/riftwatch-vector-url-91de
base 94cdeee6bd5fbccca1f9ea7bfb1fb786bde8fcee
build 6a320d52f3e23538c011db67dc65fb1caf87c5fc
archive ad4badc260ab94a37e7e71f3230c7523d0c10976 docs/feedback/wave10-core-battery-a72e/screen-native.json.gz
run 314a9ac9-8052-40a0-a7d6-3433789f82ba
execution frame-68af-20261228-0449
claim v855 2951385ba409a32709a94d98d612f593d497733d
evidence 8193238331d17ffa91d30a43fe26c271fcc36dae
tools/qa/command-frame-68af/{trace.cjs,analyze.cjs}
docs/feedback/command-frame-68af/{sample.json.gz,analysis.json,after.png,RECOVERY.json,HANDOFF.md}
node tools/qa/command-frame-68af/analyze.cjs docs/feedback/command-frame-68af new-analysis.json
QUOTA_PERCENT_UNKNOWN
```
