# 自然存檔分兵驗證與重甲命中回饋

執行狀態：SCHEDULED_RESUME_EXECUTED。本輪有遊戲實作：重甲將攻擊壓到最低傷害時，沿用原有粒子數改呈金屬色；已選來源的有效命中增加限流金屬音。沒有新增面板、改傷害、護甲、碰撞、索敵或生產規則。

## P1／P2與玩家可感受差異

P1第3項及戰鬥回饋：原本最低1點傷害也只呈普通紅色火花；現在以金屬色與短促金屬聲區分。這是回饋改善，尚未以真人證明理解度或趣味性提升。音效僅對已選來源、可見敵軍的實際近戰／投射物命中，120ms共用節流；完全被護盾吸收不誤播，音效錯誤不打斷吸血與擊殺。粒子數與visualRng抽樣不變。

P2：自然存檔續玩未重現軍隊持續orderFailure，沒有據此修改尋路。不能把衝車受擊每次1點視為未接令；這是護甲50及既有減傷／最低傷害規則的結果。若要改反衝車傷害或護衛索敵政策，仍需正式規格，SPEC_DECISION_REQUIRED；本輪未自批。

## 自然存檔與分兵因果

原始來源為C玩家封存snapshot-43-false-4-wave.json，局內395.2658秒。舊存檔不保存瞬時orderFailure，不能從沒有該欄位推論歷史沒有故障。以目前408ba6e遊戲規則原生Game.update續玩90模擬秒，掃描期間軍隊沒有新增orderFailure；保存於485.2658秒。SOURCE.json記錄原始／衍生SHA-256與完整來源，兩份存檔無損gzip封存；不修改原Fun Lab Owner資料。

這是自然存檔續玩，非原C玩家逐幀命令重播，也不是全新自然戰役。三個分支從同一衍生存檔、相同資源／單位／地圖／RNG開始，觀察12模擬秒，沒有加資源、改數值或刪敵軍：

|玩家操作|期末城心HP|衝車132造成城心傷害|轉移部隊對147命中|
|---|---:|---:|---:|
|維持原部署|1048.667|0|不適用|
|南側六人全撤，集火147|665.267|383.4|5／6名|
|留盾衛133攔截132，其餘五人集火147|1048.667|0|4／5名|

全撤會放掉原本攻擊盾衛133的衝車132，造成額外383.4城心傷害；留一人避免的是這筆額外傷害，並非比完全不操作再多減傷。另兩輛146、147仍各造成511.2傷害，沒有解除主威脅。轉移的盾衛113在12秒內未命中，不能冒稱所有部隊執行成功，也不能僅憑短窗口再稱永久失效。

INTENT分兵反擊→COMMAND_SENT原生滑鼠逐一選兵／Shift加選／右鍵147→COMMAND_ACCEPTED六人或五人人工目標成立→EXECUTED／DAMAGE_OBSERVED僅確認上表實際命中人數→THREAT_REMOVED未達成，147仍存活。分兵確實改變戰況，但不代表每種分兵都有利或已驗收守城成功。此12秒三分支皆仍wave、玩家城心存活，與前輪人工敵方core靶場不同。

## 驗證及原始失敗

- Node相關5份回歸測試檔通過；新功能最終6項測試通過，含原生箭矢抵達、護盾／普通命中、雙RNG抽樣數、靜音節流與音效故障仍完成擊殺。六項屬上述回歸其中一份的延伸，不相加測試數。
- 初版新增回饋在舊遊戲FAIL，feature-before-fail.tap保留。新增投射物測試初次因Sound測試替身缺hit方法FAIL；補齊替身後PASS，projectile-fixture-fail.tap保留，沒有改遊戲規則求綠。
- 重甲回饋前後三分支完整Game.snapshot（只排除savedAt）、傷害事件及雙RNG完全相等，equivalence.json可追溯。
- Chromium154、繁中1440×900，原生Continue與滑鼠選兵／右鍵，修改前後三分支的初始狀態、傷害事件、位置／目標與城心HP相同；鋼色粒子與金屬回呼實際觸發。自然場景畫面keep-one.png／all-leave.png已檢視。第一版工具的資源正規式遺失反斜線而timeout，修正測試器後PASS；原始timeout保留，不列為遊戲故障。
- 正式本機構建來源b766a93cf223ec376c9b738ae288afead897f62b，169檔SHA-256及頁內驗證PASS，未公開部署。
- Chromium OfflineAudioContext合成：48000Hz、0.2秒，RMS約0.003273、peak約0.024071，有輸出且無削波；armor-audio.wav可供複核。不是完整戰鬥混音／真人聽感驗收。

NOT_TESTED：新的四語文字驗收（沒有新增文案）、全新自然十波、真人趣味、NG+、Windows GPU與長時間性能。沒有重跑三角色、id29或已否決的CPU方案。未改路徑、粒子數或新增逐幀面板，未重跑100／200壓測；不可宣稱完整性能通過。無新影片。

## Git／Ownership／恢復

安全繼承3247a7869301b2514835a68877b9dfd5ab80ef56。遊戲提交94544c5e7e4c877f666b0f70e2982278fd3fc230、b766a93cf223ec376c9b738ae288afead897f62b（正式構建以後者為準）。branch codex/riftwatch-natural-redeploy-5b72e9c1。
Task NATURAL-REDEPLOY-5B72E9C1；agent natural-redeploy-5b72e9c1；execution natural-redeploy-20261130-5b72e9c1。認領v442，收據ad1a2a13d9a2faaf5799852f541c64a277de3fc2。交付前核實仍是本實例OWNED。Strategy仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。沒有接管Fun Lab／Feed、修改main、Pages、RC、受保護Issue或公開部署。

重現：probe.mjs讀本分支original-save.json.gz；compare.mjs與browser.cjs讀source-save.json.gz；BUILD_ROOT可指定合法本機構建；輸出需用新的資料夾。原始存檔、源頭與時間步皆可獨立複核，不再依賴其他Owner工作區。

NEXT_AUTHORIZED_TASK：從此自然準備期的合法存檔，檢查既有反衝車兵種生產與編隊操作是否有可修復障礙；不要把重甲最低傷害重新當尋路故障。若需改護甲／反制數值，先取得正式設計授權。
STOP_REASON：AGENT_EARLY_STOP；本輪回饋實作與定向交付完成，仍有其他P1授權工作，未虛構環境或額度阻塞。
EXECUTION_DURATION：認領至此交接檔生成約1253秒，僅量測該範圍。
CHECKPOINT_SHA：b766a93cf223ec376c9b738ae288afead897f62b。AUTO_RESUME_AVAILABLE：UNVERIFIED；QUOTA_PERCENT_UNKNOWN。

已核實遠端交付20fa131b5d48d0bab2163442fd6f34b0c66abc6e；Ownership已釋放v443，收據afca5d7f6f5240cfeb4a5fcf74050957d94e74e9。BUILD.json保留正式構建完整資源雜湊清單。
