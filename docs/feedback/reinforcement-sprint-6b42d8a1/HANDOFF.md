# 反制兵補充：七項實際改善

執行狀態：SCHEDULED_RESUME_EXECUTED。依使用者「至少完成5個任務」續作，完成原訂5項及過程中確認的2條停產缺陷。真正修改遊戲本體，不以測試、Commit或文件數充當任務數；不宣稱已完成整體趣味性或自然十波驗收。

## 完成項目與玩家差異

|任務|實際修改|驗收|
|---|---|---|
|1. 訓練時間與正式文明規格|共用原生訓練時間計算，UI顯示實際加速值；AZT招募時間倍率由分母改回分子|GDD原18秒減20%=14.4秒；原式22.5秒。Chromium實際14.4000秒出生，按鈕顯示14.4，不再顯示基準18|
|2. 下一名資源缺口|訓練按鈕與原生失敗提示顯示現價缺口，非自動生產預留；小缺口不顯示0，約數明示≈|C自然存檔投石車需80金，庫存41.0774，顯示還缺≈38.92；未排隊、未扣款|
|3. 分辨無法補兵的原因|按鈕狀態與提示區分時代／文明、經濟或軍事人口（含全局佇列）、資源及本建物5格滿載；沿用原生優先順序|原生40/40軍事人口與5/5佇列各自核對；Node另驗經濟60/60，沒有藉由蓋房擴充經濟上限|
|4. 完整增援順序與ETA|既有選取副標題顯示第一名倒數、全部後續順序與至少需要的模擬秒數|五名排隊顯示完整箭頭順序與40秒；出口受阻時不宣稱能在固定時間出兵；存讀保留原付費隊列時間|
|5. Shift批量排兵|Shift點擊或Shift數字快捷鍵，最多沿用原生trainUnit排5名；人口、現金或佇列不足即停，普通點擊仍1名，按住批量鍵不反覆付款|Chromium滑鼠一次排5名、逐名扣原價、5名真正出生；數字鍵排5名，持續按住至隊列清空後repeat仍0新增|
|6. 修復神殿永遠停產|治療分支原本continue跳過隊列更新，現保留治療並接續生產|原版18秒後招募使隊列仍原值、無出生；新版有出生。Node另驗FRK神殿治療不停止、招募完成與Rally命令|
|7. 修復薩拉森市場永遠停產|產金分支原本continue跳過已付款僱兵隊列，現保留產金並接續生產|原版18秒後隊列仍8秒、無出生；新版8.0167秒出生。補測原生右鍵Rally，8.8333秒實際抵達(21,14)，state idle|

這些改善開通原本無法使用的招募與僱兵生產，減少重複排兵，讓玩家知道缺什麼、何時有增援。沿用原成本、人口預約、5格上限、人工生產保護期、產金、治療及部署規則。未調整兵種戰鬥數值、Boss、碰撞、索敵、科技／恩賜、文明新平衡或探索獎勵。

## GDD依據與相容性

Issue8 §3／AZT列明確寫「招募使成本-25%、招募時間-20%」，SOURCE.json保存來源SHA-256與原文。修正0.8用在分母的錯誤，是恢復正式規格，不是自行批准新加速。全局trainSpeedMul仍作速率除數；其他單位原公式不變。舊存檔已付費隊列保存原total／remaining，不反向重寫歷史時間；修正適用新排入的招募使。

手動生產只按原生單位現價與實際人口判定，不把總管預留誤套成手動費用。批量每一步都走原生付款／人口預約／合法兵種限制，保留manual旗標與原13秒保護期。停止在第一個失敗，避免重複錯誤提示。Shift數字不會意外啟用修補等非訓練指令；Ctrl／Alt編隊入口未改。額外核對舊世界建物不能透過陳舊參照扣款。

## 驗證

最終應用612f88947465ab6dc821a65ef67d99652df04720；首次功能961838793d12c2a1accd865cc4ba497d6b9f0140，後續僅明示數字約數與加強新單位身分驗證。正式本機構建171檔，逐檔SHA-256及頁內校驗PASS，未部署。

Node最終76項PASS：reinforcement-flow15、civ-training5、population7、manual-production-save3、production-readback24、production-status5、production-gap3、rally8、construction-resume6。九檔均有原始日誌與MATRIX.json。額外三條原規則／停產最小重現：原版0PASS/3FAIL，修正後3PASS；不重複加到76項數字中。

Chromium主矩陣10個場景全部完成、零頁面錯誤：AZT、SAR各有前後對照，批量FRK繁中1440×900、簡中1280×720、English1280×720、日本語1280×720，以及軍事人口滿載與C自然存檔缺金。另1場最終版SAR原生集結補測PASS。畫面已實際檢視，沒有用空白頁當證據。

生產與批量案例是受控準備期：原Seed42、原地圖、原資源與兵種，設帝王時代、停用自動總管；神殿／市場預先完工，人口案例預置合法40人口。不是全新自然開局通關、真人主觀評價或建物施工驗收。C自然存檔只測下一名投石車缺口與不誤扣款，不宣稱因此守城成功。Game.update固定60Hz受控推進，滑鼠與鍵盤操作皆走現有HUD。SOURCE.json及scenes/保存區分與來源。

## 保留失敗與測試器修正

- baseline-fail.tap：原版AZT錯誤時間、神殿及市場不推進的三項真正FAIL，完整保留。
- new.tap.gz：最初2個測試器錯誤，誤用未折扣的FRK費用，以及未移除savedAt就比對快照；修正案例，未改原價或RNG規則求PASS。
- new-final.tap.gz：新增實際出生驗收後發現神殿隊列真的不前進；由此定位continue並修復。
- new-complete.tap.gz：市場測試忽略既有農田同步產食，誤要求最終食物精確等於單筆扣款；改在付款當下驗費用並監看只付款一次，保留正常產食。
- browser/REPORT.json：首輪前9個獨立場景完成，第10個測試器硬寫「缺金29」而FAIL。實際存檔缺38.9226；natural-retest補測後PASS。最終browser-final完整10場皆以當下真實資料驗證，未覆寫原FAIL。

## 邊界與下一步

沒有重跑三角色完整戰役；未改尋路／渲染，沒有重跑100／200壓測或宣稱硬體FPS。NOT_TESTED：完整自然十波勝利、真人趣味、長時間記憶體／效能、Windows GPU、NG+；無新影片。生產恢復後多出的合法單位會正常改變後續RNG與戰況，不能要求與「不出兵」原版整場快照相同。

最高價值接續：從既有自然存檔檢查資源配置能否及時補足反制兵，將本輪已恢復的生產線接回多路防守；不要重做已完成的七項，也不靠改護甲／傷害求勝。

## Git／Ownership／恢復

安全繼承41027c67dae4d39b123074e195194c2bb70fe1b9，前一任務Owner v451已釋放。Task REINFORCEMENT-SPRINT-6B42D8A1，agent reinforcement-sprint-6b42d8a1，execution reinforcement-sprint-20261201-6b42d8a1，分支codex/riftwatch-reinforcement-sprint-6b42d8a1。CAS認領v452收據fe00458d79c2328fe93b31f1c1f997aef3b8d669，交付前已重新核對。遠端Strategy仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。未接管Fun Lab／Feed既有Owner，未改main、Pages、RC、受保護Issue、他人Checkpoint或公開部署。

QA工具：scenes.mjs只寫新目錄；browser.cjs預設讀本證據scenes/，BUILD_ROOT／BUILD_BEFORE_ROOT可指定正式本機構建；ONLY_SCENE／ONLY_LABEL限制補測，RALLY=1只作SAR部署補充，不能冒稱整份主矩陣。verify.cjs自動核對7項門檻與76項結果。RAW-MANIFEST.json只涵蓋不可變原始證據，不遞迴雜湊交接自身。

STOP_REASON：AGENT_EARLY_STOP；完成本輪7項可驗收工作後保存交付，仍有專案授權後續，不虛構平台阻塞。EXECUTION_DURATION：見RECOVERY的CAS認領至交接生成量測，未包含認領前核對。CHECKPOINT_SHA：612f88947465ab6dc821a65ef67d99652df04720。AUTO_RESUME_AVAILABLE：UNVERIFIED；QUOTA_PERCENT_UNKNOWN。

遠端交付核實：84a6385834ac921048f49e453412570ac9254b4b。Ownership v453 RELEASED，收據4cc1c85705fbfca5668b701553f5e18c048a9257。最後僅保存交接收據，不變更應用或公開部署。
