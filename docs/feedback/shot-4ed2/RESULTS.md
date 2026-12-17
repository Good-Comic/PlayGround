# 恩賜開啟當幀仍遭投射物傷害

依 GDD Issue #8 第 76 行，抽牌時單機暫停。ac5024f1677fd750e38758232f345e10089e6abe 在更新開始時已檢查暫停，updateWave 在同幀觸發選牌後仍接著更新部隊、投射物和作用區。修正在轉入 boon 時立即結束該幀後續更新。未刪除箭矢、變更傷害、跨波排序或首領結算。

使用 docs/feedback/restore-b3d7/after.gz 存檔中 #120 射向城心的既有箭矢。解壓 SHA-256 見 chromium.json。載入後前進 13 幀，每幀 0.05 秒，僅將 waveEndTimer 設為 0.025 讓下一幀結算，透過 updateWave 執行實際轉場。此為受控碰撞時序，未證明自然場次會在同一時機結算。

- before.log 保留原始 FAIL。開啟時 3300 HP，該幀結束 3297.31，扣血事件在 boon。
- after.log 顯示開啟、幀末及等待一秒均維持 3300，領牌進 prep 後只命中一次，與一般戰鬥對照均扣 2.69。
- Chromium 154 以滑鼠繼續、點卡、領取，結果見 chromium.json 與 PNG。陣列依序為階段、城心生命、箭矢是否存續、恩賜數。
- regression.txt 沿用 freeze-6c47/check.mjs。compile.txt 沿用 natural-7de4/compile.mjs。26 檔資源重新核對。

在專案根目錄執行 node docs/feedback/shot-4ed2/edge.mjs docs/feedback/restore-b3d7/after.gz 與 python docs/feedback/shot-4ed2/browser.py . docs/feedback/restore-b3d7/after.gz 新輸出名稱。
