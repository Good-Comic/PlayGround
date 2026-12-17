# 恩賜轉場的範圍攻擊與作用區計時

基底 2583c8e5c4939f7adfa6763da5d2a255393fe683。GDD Issue #8 第 76 行規定抽牌暫停。選牌期間未重現計時流失。正常戰鬥與轉場兩組都存在浮點累加造成的延遲。

- before.log 保留 20 Hz 火區 FAIL。0.45 秒累計成 0.44999999999999996，直到 0.50 秒才命中。after.log 為初修後 20、60 Hz 結果。
- precision.log 保留增測 120 Hz 的煙霧 FAIL。10 秒累計成 9.999999999999975，煙霧仍在。
- 最終只對 FIRE 命中、持續區域到期與還原採用十億分之一秒的容差。verified.log 的 20、60、120 Hz 對照均於預定幀結算一次。讀檔時剩一微秒的煙霧仍保留。陣列依序是火區經過秒數、已命中、煙霧經過秒數、煙霧仍存在、來源冷卻、城心生命。不同恩賜會改變城心上限，因此比較命中事件與扣血差額。
- Chromium 154 受控驗證見 chromium.json 與 PNG。用 restore-b3d7/after.gz，替 #120 加入 fire 標記並觸發原生火區，另建接近到期的煙霧及調整結算倒數。滑鼠選牌等兩秒，火區與冷卻未推進，領取後第一幀火區命中扣 1.6，煙霧移除。不是自然戰役。
- boss.log 重用 restore-b3d7/zones.mjs 及 integration-hud-audit-641c/input.json.gz（壓縮檔 SHA-256 3f2681003b53b52c6c245bc60829b84d4b8b7f7eb81f4db38540fb6e2fdfffa3）。180 幀存讀一致，未改首領預警與傷害，未驗首領自然轉場。
- 第 267 行 FIRE 規定每秒 8 傷、持續 4 秒；第 236 行首領火區為每秒 12 傷、持續 5 秒。此候選 FIRE 只在延遲後單次結算，持續區域跳過傷害結算。正式持續傷害轉場 NOT_TESTED，無法用煙霧代替。未變更平衡。

在原始碼根執行 node docs/feedback/zone-e51b/zone.mjs docs/feedback/restore-b3d7/after.gz 及 python docs/feedback/zone-e51b/browser.py . docs/feedback/restore-b3d7/after.gz 新輸出名稱。
