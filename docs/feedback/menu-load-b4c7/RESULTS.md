# 主選單讀檔提示整合

基底 34ed741df9bceba77feeebc4cf2f6b41ba9592ba 未含已釋放的 SAVE-FEEDBACK-7CE2。只移植 bf787a434cb6c00727d17ed1b248ea599d16c2d5 的主選單提示及樣式，保留 C83D 暫停操作。SAVE-DETECT-C821 與 SAVE-COMPAT-A93E 的檔案判定未引入，避免改變第九波待選恩賜存檔的相容性。

沿用 7CE2 測試，於專案根目錄執行 python docs/feedback/menu-load-b4c7/browser.py . docs/feedback/wave10-save-a61d/battle.json.gz after。修改前 before.json 確認錯誤訊息放在隱藏的 hud。修改後 after.json 與 load.png 記錄 Chromium 介面驗證。

繁中、英文 1280×720，簡中、日文 1440×900。隔離副本改為未知文明後按繼續，提示中心可見、切換語言同步更新、失敗副本逐字不變。模擬選單開啟後存檔消失，訊息改為沒有可續玩遠征，繼續按鈕隱藏。還原有效副本可續玩第十波並返回主選單，錯誤清除。未測開啟遊戲前即損毀的存檔。沿用 bb2ab3ff 的 docs/feedback/natural-7de4/compile.mjs 連結 21 個模組，26 項資源校驗通過。
