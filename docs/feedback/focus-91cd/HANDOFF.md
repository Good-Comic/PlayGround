# 進度 4/31，內部候選，待續

承接 ea1ff6c3dd5a874203c07c6aba05754d1c1ec0e5 的自然死亡及相依盤點兩項。來源 8ef075b5cd2f9b93945dd1bd49b47641e49cbd62。CAS v746 FOCUS-WAVE3-91CD。

3. 編隊共同指定目標。主將 431 直接由元帥 395 換至刀盾兵 403，Shift 加選投石車 137 後再點元帥。before.json 與 target.json 的命令與實際目標相同。全隊手動指定同一敵軍才顯示名稱，連續六幀後固守立即回到兵種列表，即使投石車自動轉打 399。僅表示命令。見 before.png、focus.png。stale-pixel.json 保留第一次沿用先前像素變成行軍的失敗，未判定原因。check.py 的網站參數為候選根目錄，第二參數為 b5c04db 的 input.json.gz。使用遊戲座標輔助點選。未注入傷害。node tests/target-hud.mjs 通過。此基底沒有 isVisible，視野介面只用測試替身確認；自然失去視野待含迷霧的版本驗證。

4. 第三波傷害歸因。check.py 只給網站根目錄參數，以整合 2cd6f099d72a980bfa24dd7ae0f79676918884e8 的靜態遊戲執行。條頓灰燼地圖 Riftwatch7DE4，第一波起選前兩張首位恩賜，按原節奏 Q/E。campaign.json 的 hits 為原始扣血。第三波 (110,130] 城心損失 2134.76，衝車 107、108、124、125 分別命中 2、1、4、4 次，合計 2065.8。優先提前牽制多輛衝車。wave3.gz 為第 100 秒存檔。第三波敗北，通關未算完成。

額外反例未計數。defense.py 依序傳入整合版網站路徑、wave3.gz、baseline 或 intercept。兩組皆以 0.05 秒步進，保留按鍵。三名長槍兵共同指定 125，96 與 113 合計只打出 12 傷害，126 未命中。第 130 秒城心剩 1476 左右，低於同檔基準約 2818。原本不中斷續玩卻只剩 724。讀檔差異需比對存檔前後單位實際座標、路徑與投射物，不能用讀檔對照宣稱改善原局。

node --experimental-vm-modules docs/feedback/focus-91cd/compile.mjs /tmp/91cd-v8。20 模組編譯、快取載入與連結通過。compile.log 記錄來源 SHA-256。僅階段驗收。
正式發布依 22:30 決定暫緩。BLOCKED_MAINTAINER_APPROVAL。整合版 docs/GAMEPLAY-ACCEPTANCE.md 有歷史驗收限制，過去實驗版 KNOWN-ISSUES.md 有各自適用範圍，維護者仍需確認清單路徑、完整來源 SHA 及適用版本。未對外發訊。
