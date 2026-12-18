# 損毀存檔辨識與覆蓋保護

沿用 0aa35fb2b696b6277a6ebf9360651ccf4734dfd9 與哥德第二波 prep.gz。before.json 記錄截斷資料時繼續按鈕及訊息均不可見，原檔仍存在。現在空白不警告，格式不完整、不相容、權限受限分開說明。有效種子 0 可以續玩。未修改 v1 格式。

偵測不寫入。讀取遭拒時停止儲存，辨識為損毀或不相容時，手動儲存先詢問覆蓋，取消保留原內容。確認覆蓋後沒有備份。這是必要欄位檢查，無法偵測所有內容錯誤或修復檔案。

- Node 測試 17 例 PASS。包含無法讀取、損毀欄位、舊檔可選欄位及種子 0。21 模組編譯連結、26 檔 SHA-256 校驗 PASS。
- Chromium 1024×600，繁中、簡中、英文與日文。隔離儲存空間，模擬截斷 JSON、版本 2 及瀏覽器拒讀。逐字比對取消前後原文，確認替換後以選單續玩，核對同一種子。final.json 全部通過。未使用玩家實際存檔或重跑戰役。
- first-fail.txt、first.json 保留首次返回選單立即判定失敗。after.json 記錄按鈕尚未顯示的瞬間。最終流程等待按鈕可見後仍要求實際點擊續玩及核對種子。

在專案根目錄執行

```
p=docs/feedback/save-detect-c821
s=docs/feedback/fire-native-c18d/prep.gz
node "$p/test.mjs" "$s"
python "$p/browser.py" . "$s" replay
sha256sum -c "$p/resources.sha256"
```
