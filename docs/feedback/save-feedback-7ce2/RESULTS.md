# 存讀檔回饋｜SAVE-FEEDBACK-7CE2

承接 fe939d5bdf18e0e3398937cccafb0f01083710bd。原讀檔失敗提示位於隱藏的 HUD，儲存提示則在暫停遮罩下，見 before.json。改於主選單動作區顯示讀取錯誤，暫停時以原有引言位置顯示儲存結果。重新暫停還原引言。未變更存檔格式與寫入規則。

Chromium 隔離環境使用哥德原生存檔。對副本指定不存在的文明以驗證載入失敗，復原有效副本後按繼續、暫停，模擬 QuotaExceededError，確認舊檔逐字未變。解除模擬後再次儲存，確認時間戳更新、返回選單再續玩仍在同一波。繁中與英文 1280×720，簡中與日文 1440×900，均通過。未測實機磁碟耗盡、全戰役或正式整合。

保留測試器還原方法錯誤及小視窗可見性 FAIL。初版訊息頂部在 y=728.84，超出 720。修正後驗證中心可見、選單淡入、底部距視窗邊界超過 40 像素。最終截圖為 load.png、save.png。Node 21 模組編譯連結與 26 檔 SHA-256 核對通過。

重現指令（獨立副本執行）

```
python docs/feedback/save-feedback-7ce2/browser.py . docs/feedback/fire-native-c18d/prep.gz replay
sha256sum -c docs/feedback/save-feedback-7ce2/resources.sha256
```
