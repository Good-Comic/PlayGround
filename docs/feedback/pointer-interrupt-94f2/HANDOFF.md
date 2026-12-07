# 戰場操作中斷後取消框選

- 玩家在拖曳框選或平移時遇到瀏覽器取消手勢、視窗失焦，現在會清除未完成的手勢。未完成的框選不會套用選取。
- Chromium：以正常滑鼠框選及 Chromium 產生的可信任 pointercancel 配對測試。原版取消後仍顯示拖曳狀態，修正後已清除，兩版正常放開滑鼠均完成框選。實體觸控裝置未測。
- Node：附最初缺 DOM 測試包裝的啟動失敗，改用既有模擬環境後 46 項相關回歸 PASS。
- 本輪第 10 項。

# Interrupted battlefield gestures

Window focus loss and browser cancellation clear unfinished box selection and panning without applying a selection. Chromium trusted touch cancellation left the old drag active and cleared it on the patched build. Ordinary mouse box selection completed in both. No physical touch device was tested. The original missing-DOM harness failure and 46 passing targeted checks with the existing test bootstrap are archived.
