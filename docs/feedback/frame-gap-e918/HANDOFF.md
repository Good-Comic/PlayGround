# RW-COORD-001 / FRAME-GAP-E918

**原第 44 幀歸因 INCONCLUSIVE。** 原 sample.json 的 52 個完整區間中，回呼外最長的是第 44 幀。345.900 ms 減 122.800 ms 得 223.100 ms。視野 21.000 ms 已包含在回呼內。舊資料無瀏覽器事件，無法回溯當時的 JavaScript、排程或合成等待。新追蹤沒有重現同等長度，不能代替原幀。

## 新追蹤獨立判讀

沿用已核實的 6a320d52f3e23538c011db67dc65fb1caf87c5fc 本機構建與 screen-native.json.gz，來源交接 991dc0f64c4841eefae3905ee56d35b9c9078542 相較構建未變動 js、assets、index.html 或 styles.css。Chromium 154 無頭 SwiftShader、1440×900、DPR 1，172 檔 SHA-256 校驗通過。一次短程存檔續讀，點「繼續」後暖機約 1.2 秒，再開啟 CDP 追蹤約 3.2 秒。未重跑基準或完整戰役。

以 performance.mark 夾住遊戲 frame 回呼，從結束標記到下一起始標記計算回呼外區間。25 對標記形成 24 個完整區間。每類完整事件裁到區間內，取時間聯集去重。以下單位為毫秒，主執行緒任務包含其下的事件，各欄不可相加。

| 新幀 | 回呼外 | 主執行緒 RunTask | FireIdleCallback | 其中 FunctionCall | DoUpdateLayers | 主執行緒與合成任務重疊 |
|---|---:|---:|---:|---:|---:|---:|
| 3 | 139.345 | 137.381 | 88.767 | 88.336 | 41.026 | 30.677 |
| 9 | 127.914 | 126.396 | 0 | 0 | 28.164 | 90.513 |
| 15 | 103.959 | 103.358 | 55.600 | 55.303 | 32.762 | 24.308 |

- 新幀 3 的閒置回呼內有完整 FunctionCall，牆鐘 88.336 ms，執行緒時間 80.361 ms。圖層更新牆鐘 41.026 ms，執行緒時間 41.008 ms。這兩段可觀察到實際 CPU 工作。閒置回呼仍會執行程式。
- 24 段共 1476.737 ms，圖層更新覆蓋 707.521 ms，9 段含閒置回呼，合計 320.084 ms。新幀 9 沒有閒置回呼，含一筆 77.462 ms 主執行緒任務，缺少足以歸因的子事件。不能用單一原因解釋所有慢幀。
- 主執行緒任務可包含等待與被搶占時間。未覆蓋的 33.863 ms 也不能直接當作排程延遲。合成欄為 Compositor 或 VizCompositorThread 的 RunTask 與主執行緒任務之交集。平行執行無法證明遊戲被合成阻塞。追蹤及標記有成本，未量測實際呈現時間或還原系統排程。
- 同版原始碼只有 js/sprite-atlas.js 的 vectorFrameImage 登記 requestIdleCallback。追蹤未保存呼叫來源，僅列候選。下一步若另獲授權，先核對 #23 與 CAS，對該回呼的同步產圖段做起訖標記，確認是否與長 FunctionCall 重合，不先改快取。

## 證據與交接

Node 語法、區間聯集、標記配對、原樣本重算及追蹤完整性 PASS。瀏覽器無頁面例外，CDP 未報資料遺失。events.json.gz 留存 21153 筆相關執行緒完整事件及 50 個標記，已去除事件參數，含原始串流 SHA-256，原始串流未另存。由根目錄執行下列命令，以新輸出檔重算 analysis.json，時間欄為微秒，historicalMs 除外。

```sh
node tools/qa/frame-gap-e918/trace.cjs analyze docs/feedback/frame-gap-e918/events.json.gz new-analysis.json
```

保留 200 圓密集退化 19.8% FAIL。效能改善、實體 GPU、完整戰役 NOT_TESTED。無遊戲改動、合流或部署。QUOTA_PERCENT_UNKNOWN。

#23 開啟，零留言。CAS v839，執行 gap-e918-20261226-0750，認領 8e959507834560eb4be4ea4a2bd9b12ae3212b9e。分支 codex/riftwatch-frame-gap-e918，遠端證據 716fc814773ab0704b8dc0f985121a3b91743a33。限 tools/qa/frame-gap-e918/trace.cjs 與 docs/feedback/frame-gap-e918/ 下 events.json.gz、analysis.json、RECOVERY.json、HANDOFF.md。復原紀錄指向已推送證據。核實交接後釋放。
