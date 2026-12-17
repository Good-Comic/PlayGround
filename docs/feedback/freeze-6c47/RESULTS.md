# 恩賜選擇與存讀

延續 da79d839b81c314d931226e680092985d53467fb。沿用 10ec9278 的模擬時間處理，依 GDD #8 暫停規則停止戰鬥計時，保留鏡頭與粒子。不變更結算、跨波選敵、卡牌效果或傷害。

用 docs/feedback/restore-b3d7/after.gz 載入第三波，以 completeWave() 受控保留場上敵軍並開啟選牌。非自然過波。Node 每幀 0.05 秒、Chromium 每幀 1/60 秒，分別推進 15 秒。

- before.log 原始 FAIL。暫停期間模擬時間走了 15 秒，選牌時城心 3300 降至 3238.13，資源、位置及亂數也改變。after.log 修正後凍結。browser.json 為首次鍵鼠驗證。
- save.log 原始 FAIL。讀檔依卡表順序把第三張徵召名冊排到第一。改為依存檔順序還原，排除未知及重複 ID，保留已存效果。無法回推舊版已重存的原始順序。
- final.log 保留測試器 FAIL。初測手動給予 2 倍速，直接 restore 未如 main.js 的 continueRun 套用速度設定。verified.log 使用正式 0.75、1、1.25 倍與一致設定，領取後存讀 20 幀計時、城心一致。
- roundtrip.json 與 PNG 為最終 Chromium 驗證。空白鍵暫停、恢復、點選、領取、存檔、回選單再繼續，三張 ID 次序一致。下一波倒數一秒後為 29 秒。

重現時在原始碼根目錄以 node check.mjs 存檔路徑及 python check.py . 存檔路徑 新輸出名稱執行，腳本請用完整路徑。compile.txt 為 natural-7de4/compile.mjs 的 Node V8 編譯與連結。resources.sha256 涵蓋 26 檔。
