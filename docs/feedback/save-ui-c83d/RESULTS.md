# 暫停時的存檔結果

以 86bfcf56a79589405d21c7e5457cd5be5faa956e 的第十波存檔副本操作。舊版失敗通知中心點被 pause-card 擋住，見 before/failure.png 與 before/log.txt.gz。改用暫停卡片既有文字位置及四語翻譯，標記為可朗讀的狀態，重試時更新、重開時重設。未變更儲存邏輯。

執行 browser.py 時傳入站台目錄、docs/feedback/wave10-save-a61d/battle.json.gz 及已建立的輸出目錄。隔離 Chromium 模擬遊戲存檔鍵寫入時拋出 QuotaExceededError，確認原始內容逐字保留，還原寫入後重試並驗證內容更新。繁中、簡中、英文、日文在 1440×900 及 1280×720 均通過，含提示中心點、關閉再開及頁面例外檢查。未實測螢幕閱讀器。編譯使用 bb2ab3ff 的 docs/feedback/natural-7de4/compile.mjs。
