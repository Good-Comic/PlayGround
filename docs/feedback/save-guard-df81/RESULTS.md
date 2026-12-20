# 第十波存讀分支的覆寫保護

32f8d0f9625e43c36abf088a64a7e817eb143e95 已辨識損毀檔，但手動存檔直接寫入。沿用 30aa34b6cf7329d6fbf518ed74defc25d8086c38 的確認流程、四語文案與 Chromium 測試。保留 CE92 的待選恩賜判定與主選單行為，儲存時另外核對未知文明及地貌。讀不到原檔就不寫入。確認後重讀發現內容變動時中止，這不保證跨分頁原子操作。確認覆寫沒有備份，亦無法偵測所有損毀。

- browser.py 參數為站台目錄、docs/feedback/wave10-save-a61d/battle.json.gz、before 或 after。只在隔離副本測試。before.json 與 failure.txt 記錄舊版未出現確認框，取消處理函式沒有執行，截斷檔已被覆寫。
- harness.json 與 harness.txt 保留首次測試器復原權限時的變數範圍錯誤。修正測試器後 after.json 四語在 1024×600 皆通過。取消後逐字保留損毀及異版檔，確認替換損毀檔後可按原種子續玩。讀取受限時未寫入。
- guard.mjs 以同一封存檔為參數。Node 驗證無明確同意、確認期間內容變動、正常存檔與首次存檔。另執行 tests/boon-restore.test.mjs、bb2ab3ff 的 docs/feedback/natural-7de4/compile.mjs 及 SHA-256 校驗。沒有修改戰鬥規則、格式或跨版遷移。
