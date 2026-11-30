# 讓玩家看見護衛的實際戰果

SCHEDULED_RESUME_EXECUTED。本輪實際改善既有遊戲HUD，讓「命令→接敵→造成傷害」的護衛結果可見；沒有新增面板、按鈕、索敵政策或兵種數值。

## 玩家可見差異

先從guard-return保存的462秒自然存檔續玩。護衛16／24／70持續攻擊127，仍在488.5668秒城心失守；沒有以恢復護衛命令宣稱整體防守成功。程式與HUD核對發現，原observeFocusEffect只接受manualAttack，護衛自動交戰雖真正命中，選兵的指令列仍沒有傷害回報。這是回饋範圍缺口，不是所有護衛都沒打到或傷害演算法錯誤。

擴充原觀察器：目前選取的正式戰士，對其當前可見敵軍目標，在有效己方保護對象的guard命令中實際扣HP時，既有指令列顯示「護衛命中 −1HP · 衝車」或「護衛擊破」。只回報最後一個實際事件，非全隊DPS或累計傷害；沿用2.5模擬秒有效期與選兵／世界變更清除。不把命令、發射、純盾傷或未選單位的攻擊算成成功。

原人工集火回報不變。未選、普通自動攻擊、英雄、村民、友軍、非當前目標、迷霧目標、死亡／敵方護衛對象、純盾傷皆不能冒稱護衛傷害。沒有改變傷害、RNG、尋路、AI、經濟或卡牌。此改善幫玩家看出低效交戰，並不直接提高戰力或證明遊戲主觀上已「好玩很多」。

## 原生證據與測試

來源guard-return/browser/after-zh-Hant-checkpoint.json.gz。原生Shift選16／24／70，沒有重下戰術命令，固定60Hz續玩2秒。原版繁中1440×900、新版繁中1440×900／簡中1280×720／English1280×720／日本語1366×768，5場皆完成、零頁面錯誤。

五場同樣4次實際護衛命中，末次局內463.8668秒來源70→127，實扣1HP。舊版無護衛傷害文字，新版四語均正確顯示。相同繁中視口前後完整模擬快照SHA完全相同（只移除非模擬savedAt）；不能只因HUD變動就要求整頁像素相同。SHA見browser/REPORT.json，170檔正式構建SHA-256與頁內校驗PASS。guard-hit.png已實際檢視。

Node：新增guard-effect14項PASS，既有focus-effect7、command-readback17、guard-return17皆PASS，合計55項。原版在同一份新增14項規格下10PASS／4FAIL，保留before.tap；不把新增能力缺失稱為4個獨立引擎缺陷。測試涵蓋1HP實扣、原生致死／過量扣血限制、發射不算命中、迷霧與非選兵排除、護衛對象有效性、快照／RNG、有效期及四語。

本輪是原生傷害操作後的觀察器，不改逐幀行為；沒有重跑三角色、完整十波或100／200尋路壓測。上輪200單位CPU短測P95增加約7.2%的限制仍保留，不以本輪局部PASS沖銷。NOT_TESTED：護衛擊破字樣的真實Chromium場景（Node原生傷害與四語已驗）、真人趣味、完整戰役、NG+、長時間記憶體／硬體FPS；無新影片。

## Git／所有權與下一步

安全繼承06c90d4c257a3cbd9fd157daa809bdaf904714fd；應用016ced1da37aec854128902297b57dae3f44a20e，正式本機構建170檔。Strategy遠端仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d；沿用已核實GDD與使用者P1／P2／P3操作及結果回饋授權，未擴張新戰鬥政策。

Task GUARD-EFFECT-8A31C6D2，agent guard-effect-8a31c6d2，execution guard-effect-20261201-8a31c6d2；分支codex/riftwatch-guard-effect-8a31c6d2。認領v450，收據7cc3096e97623b0d2608204ca9f016b11f9e089b，交付前重新核實仍屬本實例。其他Fun Lab／Feed Owner保留，未改main、Pages、RC、受保護Issue、公開部署或他人Checkpoint。

下一步最高價值：從既有存檔檢查反制兵補充與多路攔截的操作障礙；勿重做已通過的回守／命中回饋，不以加傷、改護甲或改索敵優先求勝。probe.json為Node原存檔續玩診斷，不冒稱Chromium自然戰役。

STOP_REASON：AGENT_EARLY_STOP，切片驗證封存，仍有P1後續，不虛構額度／環境阻塞。EXECUTION_DURATION：未知（未量測完整期間）。CHECKPOINT_SHA：016ced1da37aec854128902297b57dae3f44a20e。AUTO_RESUME_AVAILABLE：UNVERIFIED；QUOTA_PERCENT_UNKNOWN。

遠端成果核實：ee1358d054d1f0a63b786a3f85bcf5fcac9bc5e6。Ownership v451 RELEASED，收據8e3954583cb95e3cb9bd1b268e6bedab2c61713e。最後只提交交接收據，不變更應用來源。
