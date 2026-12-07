# 唯一交貨點暫時無法使用時保留工作

- 手動指派的工人遇到所有既有交貨點暫時不可達，先前會帶貨永遠閒置。現在保留交貨狀態，每秒重新查看一次。仍尊重既有的 15 秒不可達標記，沒有任何已完工可交貨建物時仍保留原行為。
- Chromium 以原生交貨流程配對。兩版受阻期間均無收入，舊版清除限制後仍帶 10 木閒置，新版自動交付 10 木。
- Node 38 項 PASS，含堵塞等待中的存讀檔，原始 FAIL 及初稿讓完全無交貨建物場景失敗的紀錄均保留。沒有自然戰役回歸。
- 本輪第 17 項。

# Retry a temporarily unavailable dropoff

A manually assigned worker holding cargo keeps returning when completed dropoffs are temporarily marked inaccessible. It looks again once per second and respects the existing 15-second exclusion. Runs without any completed dropoff retain the original behavior. Chromium showed no early income in either build. The old worker kept all ten wood after clearance and the patched worker deposited all ten. Thirty-eight targeted tests passed, including restoration while waiting. The original failure and the first implementation's regression are archived.
