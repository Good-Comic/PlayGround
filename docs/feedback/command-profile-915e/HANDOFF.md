# RW-COORD-001 / COMMAND-PROFILE-915E

**INCONCLUSIVE　能定位本次瀏覽器的同步工作，無法判定舊樣本的成因或取樣本身增加多少時間。** 本次量測的起點是觸發輸入的 FireAnimationFrame 結束，終點為同一主執行緒外層 ThreadControllerImpl::RunTask 結束。新區間為 35.673 ms。舊樣本相同邊界的 30.903 ms 缺少同步子事件，兩次不可拼接。

**INCONCLUSIVE　This sample identifies synchronous browser work. The earlier cause and incremental instrumentation cost remain unknown.** The interval runs from the end of the triggering FireAnimationFrame to the end of its enclosing ThreadControllerImpl::RunTask on the same main thread. It measured 35.673 ms here. The prior 30.903 ms interval lacks synchronous children. Keep the two runs separate.

## 一次受控輸入 / One controlled input

PASS　同一第十波原生存檔 118.02 秒，冷讀檔、1440×900、DPR 1、無頭 Chromium 154.0.8037.57、SwiftShader。既有構建 172 檔 SHA-256 符合。只在繪製觸發，首個 render-1 通知後 51.123 ms 送出一次右鍵 (1020, 450)。可信輸入時間位於繪製內，五名村民均接受新目的地。控制器收到放開回覆後結束觀察，讀取時鐘後停止取樣。未重跑，未改遊戲。

PASS　Same wave 10 native save at 118.02 s, cold load, 1440×900, DPR 1, headless Chromium 154.0.8037.57 and SwiftShader. All 172 existing build hashes matched. Only a draw could trigger input. The driver sent one right click at (1020, 450) 51.123 ms after the first render-1 notification. The trusted input timestamp fell inside the draw. All five villagers accepted new destinations. Observation ended on release acknowledgement, followed by a clock read and profiler stop. No retry or game changes.

## 同步事件 / Synchronous events

PASS　296 個完整同步子事件。單位 ms。表中的子列已計入上層，切勿累加。經過時間取 ts 與 dur，執行緒時間取 tts 與 tdur。整段執行緒時間由兩個終點的執行緒時鐘相減。微秒精度可造成 0.001 ms 差異。

PASS　296 complete synchronous children. Values in ms. Parent durations include nested rows. Elapsed time uses ts and dur. Thread time uses tts and tdur, subtracting thread clocks at the two endpoints for the entire interval. Microsecond resolution can produce 0.001 ms differences.

| 事件 / Event | 經過時間 / Elapsed | 主執行緒時間 / Thread |
|---|---:|---:|
| 全段 / Whole window | 35.673 | 31.969 |
| WebFrameWidgetImpl::UpdateLifecycle | 11.734 | 9.775 |
| ↳ Blink.Style.UpdateTime | 2.300 | 2.289 |
| ↳ Blink.Layout.UpdateTime | 4.924 | 3.176 |
| ↳ LocalFrameView::RunPaintLifecyclePhase | 3.305 | 3.144 |
| Commit | 23.878 | 22.142 |
| ↳ LayerTreeHost::DoUpdateLayers | 23.287 | 21.934 |
| ↳↳ DecodingImageGenerator::getPixels | 8.103 | 8.094 |
| ↳↳↳ Decode Image (PNG) | 8.009 | 8.010 |
| ↳ LayerTreeHost::WaitForCommitCompletion | 0.382 | 0.010 |

兩大階段以外共 0.061 ms。將所有完整子事件區間取聯集後，仍有 0.020 ms 未覆蓋。圖層更新內有 13.452 ms 缺少更細的同步子事件，不推算函式自身 CPU 成本。解碼事件與同執行緒、同時間的原追蹤引數相符，LazyPixelRef 2810 沒有可確認的素材路徑。

The two major phases leave 0.061 ms outside them. The union of all fully contained synchronous children leaves 0.020 ms uncovered. Inside the layer update, 13.452 ms lack finer child spans. No exclusive CPU attribution follows. Decode metadata matches the original trace by thread and timestamps. LazyPixelRef 2810 has no confirmed asset path.

## 取樣成本與限制 / Cost and limits

- 追蹤與 Profiler 啟動請求往返各 21.407、57.917 ms。停止請求並行，回覆各 1.668、44.697 ms。從開始到最後回覆共 976.408 ms，V8 取樣涵蓋 938.832 ms。上述控制成本均不能從目標區間直接扣除。額外時間軸類別、堆疊蒐集、V8 取樣及頁面標記都可能影響計時。未做配對對照，4.770 ms 的跨次差距無法量化其增量成本。
- Trace and profiler startup round trips took 21.407 and 57.917 ms. Concurrent stop requests returned after 1.668 and 44.697 ms respectively. First request to last reply took 976.408 ms, including a 938.832 ms V8 profile. These control costs cannot be subtracted from the window. Extra timeline categories, stack collection, V8 sampling and page marks may affect timing. Without a paired control the 4.770 ms between-run difference cannot estimate their incremental cost.
- V8 設定間隔 1 ms。前後時間域檢查通過。依原始有號時間差累加，目標區間 51 筆全為 (program)，其中 4 筆時間差為負。只計落點，不換算 CPU 毫秒。無具名 JavaScript 堆疊，歸因 INCONCLUSIVE。依授權停於本次樣本。
- V8 requested interval 1 ms. Clock brackets passed. Accumulating signed deltas placed 51 samples in the window, all (program), with four negative deltas. Counts only, no CPU duration estimates. No named JavaScript stack. Attribution INCONCLUSIVE. Stopped after the authorized sample.
- Node 24.19.0 離線重算 PASS。舊分析器浮點比較 FAIL 與密集重疊 19.8% FAIL 原樣保留。完整戰役、真人、實體 GPU 及效能改善 NOT_TESTED。未合流或發布。
- Node 24.19.0 offline replay PASS. Prior analyzer float comparison FAIL and dense overlap 19.8% FAIL preserved. Full campaign, human play, physical GPU and performance improvement NOT_TESTED. No integration or release.

## 來源與復原 / Sources and recovery

已存篩選事件、V8 profile、解碼引數摘錄及原追蹤雜湊。完整追蹤僅存本機。離線驗證不啟動遊戲。若另獲授權，優先查明此次 PNG 解碼對應的資源，未確認前不調整快取。

Filtered events, V8 profile, decode metadata and original trace hash are archived. Full trace local only. Offline verification does not launch the game. If separately authorized, first identify the PNG resource before considering caching changes.

```text
branch codex/riftwatch-vector-url-91de
source c33aa8b7559794a4cff2290599801a440aff8b90
prior evidence 62d85ea83a6733226cc51e3ca3f2715951159027
build 6a320d52f3e23538c011db67dc65fb1caf87c5fc
save docs/feedback/wave10-core-battery-a72e/screen-native.json.gz
execution profile-915e-20261228-1950
claim v859 14acfbbf04b19801eeadf084b60bd4350a6af6ff
evidence a4da59e3a2fc22ac9c13a9924bb5a2f1de2aa155
run ea965ce3-c0d2-4a6b-ad04-9c6e5346e2d8
trace SHA-256 25e75cf6e5e08307be02996b6850f442a8af857f44caf0f6b5d1ef0a3fa8082f
tools/qa/command-profile-915e/{trace.cjs,analyze.cjs}
docs/feedback/command-profile-915e/{sample.json.gz,decode.json,analysis.json,HANDOFF.md,RECOVERY.json}
node tools/qa/command-profile-915e/analyze.cjs docs/feedback/command-profile-915e | cmp - docs/feedback/command-profile-915e/analysis.json
QUOTA_PERCENT_UNKNOWN
```
