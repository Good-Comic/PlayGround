# FIRE 火線封區

基底 b3420b2c9ad5cbb53111a8dade06330d1d0b7357。依 Issue #8 第 76、247、267 行。原本每名射手冷卻三秒可再點火，半徑 1.7、0.45 秒後單次命中。現以每個 waveSpawns 出兵組的第一名遠程單位為指定射手，事件啟用後第一次命中可行走空地上的玩家單位才點火。建築不作點火中心。此分支沒有完整迷霧 API，工人依射手視距及沙暴檢查，尚未驗證整合版共享視野。

每隊只觸發一次。出生當幀不預扣時間，下一幀起依累計秒數跨過 1、2、3、4 秒時各判定半徑 1，基礎傷害 8，沿用護甲、護盾和建築減傷。退出可避開後續命中，返回會重新承傷。來源死亡、轉陣營或進入普通波撤離時間中止。舊存檔可能帶著上一波的撤退旗標，故依本波既有 110 秒門檻判定，不更動撤退策略。編隊保存射手 ID 與已點火狀態，作用區保存來源與經過時間。舊單次火區仍結算一次。舊檔已生成而沒有射手 ID 的編隊不追溯指派，避免重複點火。

## 最小重現與證據

使用 restore-b3d7/after.gz 第三波存檔。測試器另建兩名射手的 FIRE 編隊及即將命中的投射物，控制結算時點。這是受控測試，未驗證自然波次與整場平衡。

- before.log 保留單次命中 FAIL，stale.log 記錄舊撤退旗標造成不點火，frame-fail.log 保留提早計時 FAIL。first.log 為中間版本。
- final.log 的 20／60／120 Hz 均每秒一次，共四次。含指定射手、每隊一次、暫停、跨秒、離開返回、存讀、舊火區、死亡、撤離及四語。
- stay-final 與 dodge-final 為最終 Chromium 完整更新。滑鼠點選 #113、右鍵移出，兩組皆選牌等兩秒後領取。長槍兵護甲 5，每次實扣 5。原地四次剩 35 HP，移出一次剩 50 HP。早期 stay、dodge 僅直接推進投射物，不作最終結果。
- edge.log 沿用 shot-4ed2/edge.mjs。boss.log 沿用 restore-b3d7/zones.mjs 與 integration-hud-audit-641c/input.json.gz。舊 zone-e51b 腳本依賴直接對城心呼叫 applyDamage 觸發舊版 FIRE，不能代表新規則，原檔保留。
- 於根目錄以 node docs/feedback/fire-b79a/fire.mjs docs/feedback/restore-b3d7/after.gz 重現。瀏覽器使用 python docs/feedback/fire-b79a/browser.py . docs/feedback/restore-b3d7/after.gz dodge-new 或 stay-new。
