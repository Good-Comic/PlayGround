# RW-COORD-001 / COMMAND-STALL-73C1

**PASS　右鍵輸入與自然長繪製重疊。** 本次輸入後 94.398 ms 才開始派送，當中 37.876 ms 仍在繪製。五名村民都接令並開始移動。第一個含新位置的遊戲影格在輸入後 260.855 ms 取得 Chromium 呈現回報。僅此一次量測，未修改遊戲。

**PASS　Right-click input overlapped a naturally long draw.** Dispatch began 94.398 ms after input, including 37.876 ms still inside the draw. All five villagers accepted the order and started moving. Chromium reported presentation of the first game frame with updated positions 260.855 ms after input. One measurement only. No game changes.

## 單次量測 / One sample

第十波原生存檔 118.02 秒，沿用已在移動的五名村民。讀檔後第一個遊戲影格，未暖機。Chromium 154.0.8037.57、無頭 SwiftShader、1440×900、DPR 1。既有構建 172 檔 SHA-256 相符，遊戲原始碼及資源與分支起點一致。追蹤先於讀檔點擊啟動，分析排除啟用觀測前的選單點擊。未加人為主執行緒延遲。保留同一次追蹤的篩選事件與完整追蹤雜湊。

Native wave 10 save at 118.02 s with five already moving villagers selected. First game frame after loading, no warmup. Headless Chromium 154.0.8037.57, SwiftShader, 1440×900, DPR 1. All 172 existing build hashes matched. Game sources and assets matched the branch base. Tracing started before Continue. Analysis excludes the menu click before arming. No artificial main-thread delays. Filtered events and the full trace hash are preserved from this run.

外部控制器只在安全空地、同一組選取、繪製或產圖同步回呼通知尚未關閉達 50 ms 時嘗試一次。首個符合的通知為 render-1。收到通知後 51.258 ms 送出 CDP 右鍵按下，120.638 ms 後收到按下回覆，200.661 ms 後收到放開回覆，均以送出為起點。全程含後續觀察 1.113 秒，上限 30 秒。控制器與瀏覽器時間分開列計。觸發通知及 CDP 回覆不作為重疊或呈現證據。

The external driver allowed one attempt on clear ground with unchanged selection after a draw or synchronous atlas callback notification had remained open for 50 ms. The first qualifying signal was render-1. It sent CDP right-button down 51.258 ms after notification. Down and up acknowledgements were 120.638 and 200.661 ms after sending. The window including follow-up lasted 1.113 s within a 30 s cap. Host and browser timings are separate. Notifications and acknowledgements provide no proof of overlap or presentation.

## 同一主框架、同一導覽 / Same main frame and navigation

以可信右鍵 pointerdown.timeStamp 為零，表列追蹤相對時間，單位 ms。DOM 時戳精度有限。輸入標記在監聽器內於 +94.581 ms 回填事件時間，分析以原始事件時間及繪製上下界比對。

Trace offsets in ms from trusted right-button pointerdown.timeStamp. DOM timestamps have limited precision. The listener backdated the input mark at +94.581 ms to the event timestamp. Overlap uses the event time and draw boundaries.

| 階段 / Stage | ms | 證據 / Evidence |
|---|---:|---|
| INTENT | −93.385 | 啟用地面移動觀測，空地 (1020, 450) / Armed a ground move |
| renderer.draw | −54.401 → +37.876 | 92.277 ms，事件在區間內 / Event inside interval |
| COMMAND_SENT | 0 | 可信輸入 / Trusted browser input |
| frame / FireAnimationFrame | +62.567 / +62.918 | 遊戲回呼與瀏覽器動畫回呼先後返回 / Game and browser callback returns |
| ThreadControllerImpl::RunTask | −96.705 → +93.821 | 主執行緒同一工作 / Same main-thread task |
| EventDispatch / listener | +94.398 / +94.464 | 派送開始與監聽器入口 / Dispatch start and listener entry |
| issueCommand → COMMAND_ACCEPTED | +98.268 → +109.025 | 五人均換成新的人工移動目標 / Five fresh manual destinations |
| EXECUTED | +126.941 | 第 2 幀 #266 首次位移 / First displacement in game frame 2 |
| ring / drawn | +158.852 / +172.757 | 標記繪製及整幀繪製返回 / Marker and draw returns |
| EFFECT_OBSERVED | +260.855 | 第 2 幀對應的瀏覽器呈現 / Browser presentation of game frame 2 |

- 派送前 94.398 ms 可拆成繪製剩餘 37.876、其後至 FireAnimationFrame 結束 25.042、主工作其餘 30.903、工作結束至派送 0.577。主執行緒當時忙碌，無法將整段等待歸因於繪製。
- The 94.398 ms before dispatch includes 37.876 remaining in draw, 25.042 through the end of FireAnimationFrame, 30.903 remaining in the task and 0.577 until dispatch. The main thread was occupied. The draw alone cannot explain the entire wait.
- 其餘首次位移為第 2 幀 #351 131.609、第 3 幀 #371 251.764、第 4 幀 #113 324.034、#245 328.905 ms。核對新目標物件、moveAlong 前後及繪製時座標，排除沿舊命令移動。未量抵達。
- Other first displacements in ms were #351 at 131.609 in frame 2, #371 at 251.764 in frame 3, #113 at 324.034 and #245 at 328.905 in frame 4. New goal identity, positions across moveAlong and draw snapshots exclude motion on the previous order. Arrival was not measured.
- PASS　以 AnimationFrame 識別碼 668360c75dc910be 配對呈現，起始序號 184 的非分叉 PipelineReporter 為 STATE_PRESENTED_ALL，結束與呈現回報同時。未使用較早、識別碼不同的呈現。
- PASS　Presentation matched AnimationFrame ID 668360c75dc910be. The non-forked PipelineReporter for begin sequence 184 reported STATE_PRESENTED_ALL and ended at the feedback timestamp. An earlier presentation with a different ID was excluded.

## 驗證限制 / Limits

- FAIL　舊分析器的毫秒數嚴格相等檢查失敗，原錯誤見 compatibility-fail.json。新分析器僅在 15 位有效數字序列化完全吻合且相差一個相鄰浮點值時，採用頁面數值作比對。原始樣本、整數微秒及舊分析器均未更動。
- FAIL　The prior analyzer rejected strict equality of serialized milliseconds. See compatibility-fail.json. The new comparison accepts a discrepancy only for adjacent floating-point values matching 15-significant-digit serialization exactly. Raw sample, integer microseconds and previous analyzer unchanged.
- PASS　無分頁錯誤或追蹤遺失。Node 24.19.0 離線重算一致。六種錯配副本遭拒，逾時、追蹤遺失、未重疊及兩種呈現證據缺漏或錯配均為 INCONCLUSIVE。
- PASS　No reported page errors or trace loss. Node 24.19.0 offline replay matched. Six malformed copies were rejected. Timeout, loss, no overlap and two presentation mismatches or omissions remained INCONCLUSIVE.
- INCONCLUSIVE　追蹤後截圖無法證明首幀標記可見。單次冷啟動不能推論歷史 345.9 ms 慢幀、一般延遲或相較暖機的因果差異。密集重疊 19.8% FAIL 保留。實體 GPU、真人、完整戰役與最佳化 NOT_TESTED。若另獲授權，優先離線分析繪製返回後到主工作結束的 55.945 ms。
- INCONCLUSIVE　The later screenshot cannot confirm first-frame marker visibility. A single cold sample cannot explain the historical 345.9 ms frame, typical latency or causal differences from warm runs. Dense overlap 19.8% remains FAIL. Physical GPU, human play, full campaign and optimization NOT_TESTED. If separately authorized, first inspect the 55.945 ms after draw through task completion offline.

## 復原與離線重算 / Recovery and offline replay

```text
branch codex/riftwatch-vector-url-91de
base 46337135bd3ada4d0d0a2414622ce904b17f6fc6
build 6a320d52f3e23538c011db67dc65fb1caf87c5fc
archive docs/feedback/wave10-core-battery-a72e/screen-native.json.gz
run 496ba485-def3-4b6e-be5c-7a0bf351a863
execution stall-73c1-20261228-0954
claim v857 e4625a27f27b3d86db7178fc008b6e3862d67eb6
evidence 62d85ea83a6733226cc51e3ca3f2715951159027
tools/qa/command-stall-73c1/{trace.cjs,analyze.cjs}
docs/feedback/command-stall-73c1/{sample.json.gz,analysis.json,compatibility-fail.json,after.png,RECOVERY.json,HANDOFF.md}
node tools/qa/command-stall-73c1/analyze.cjs docs/feedback/command-stall-73c1 new-analysis.json
QUOTA_PERCENT_UNKNOWN
```
