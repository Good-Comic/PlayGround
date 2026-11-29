# 等待路線重試時的過期朝向修正

## 問題及玩家差異

上一輪只清除CPU佇列等待的舊朝向。本輪重現不同分支：nav.status為pending、尚未到retryAt時，不會實際嘗試移動，也不會呼叫waitForPathBudget，因而保留上一段_heading。等待者原地不動，旁邊友軍卻可能依舊朝向倒退讓路。

最終js/game.js只在既有抵達判斷之後，對pending且time<retryAt清除_heading；不改路線、retryAt、壅塞時計、自己的讓路租約／優先序、尋路名額、碰撞、速度、射程、傷害或RNG。不新增UI。這是局部移動生命週期缺陷，不是原C-36完整根因證明。

## 版本與未採用嘗試

安全父系0f6b404acb6a12e25c18e59f69232c37d1856bd9；其遊戲來源eeff81d788f3e933bb9c3970eee9084d0bf59d13。
第一版d5915f2aa8f76cef3abafecd2ab86e3b94b8bd6e在stepToward入口廣泛清朝向；雖定向測試通過，密集混編六人／間距.7總命中67→66，兩組位置／事件改變，因此不採用該廣泛範圍。原始matrix-after.json.gz及Git提交保留。
最終539023f3070ca59be7379eeb1019ad6a31be1cd8縮小到已重現的重試等待條件；matrix-narrow.json.gz的八組完整rows與安全基線相同。未調數值求PASS，未重寫歷史。

## 必要驗證

| 項目 | 結果與界線 |
|---|---|
| 修正前新Node | 3項中1 PASS／2 FAIL；舊朝向及錯誤讓路可重現 |
| 最終Node | after-narrow.tap十檔36項PASS；含CPU等待、重試、真正碰撞六秒門檻、租約／優先序保留、敵我交通與原戰術恢復 |
| 四語Chromium | 原生選兵、右鍵集火；完整Game.update固定60Hz四模擬秒；169資源SHA-256與頁內校驗通過、零頁面錯誤 |
| 待重試第一步 | 兩版等待者位移0、pending、retryAt=1、searches=0、budget=2；證明不是CPU名額耗盡。舊版後方友軍x−0.03277／y+0.02294，新版x+0.04／y不變，未生成錯誤讓路租約 |
| 重試後原命令 | 仍保留人工目標，兩版各實扣房屋4.4HP兩次；新版首次命中2.0167秒，舊版1.9667秒，晚約0.05秒，不宣稱提升傷害或接敵速度 |
| 密集衝車 | 最終八組完整結果相同，命中者全員6／10人、零接敵失敗；城心傷害、最大穿透與基線相同 |
| 100／200單位 | 四模擬秒、240次原生Game.update跨水障CPU短測；全部存活／移動，終態相同，每更新A*最多2次；不是完整交戰FPS |

Chromium前提明確以引擎相同格式注入pending重試快取，隔離等待分支；舊朝向由真正先前移動建立。**不是該快取自然形成過程、自然玩家場次或C-36精確回放**。前後同seed、地形及操作腳本，不宣稱全部瞬態機器狀態逐位元相同。

驗證鏈：INTENT集火房屋→COMMAND_SENT原生右鍵→COMMAND_ACCEPTED人工目標→EXECUTED等待後正常前進→DAMAGE_OBSERVED實扣HP；THREAT_REMOVED未達成，房屋仍活著。本修正可見效益是等待期間不再製造友軍錯誤倒退，不是新增擊殺或城心減傷。

100人CPU P50/P95(ms)前1.625/9.400、後1.172/9.620；200人前2.953/8.309、後3.006/8.853。一次序列短測有JIT／GC及雲端波動，新版部分數字較高，如實保留；性能INCONCLUSIVE，沒有反覆測到漂亮值。Node v24.19.0、Chromium154.0.8037.57、SwiftShader。

browser/after.png已檢視，為受控準備期正式HUD；不是公開版本。原始大JSON無損gzip保存，本機原檔未刪。after.tap／after-final.tap屬廣泛第一版，最終以after-narrow.tap為準，不相加測試數。

NOT_TESTED：完整自然十波、真人趣味、NG+、Windows實體GPU、完整100／200交戰FPS及長時間穩定性。未重跑三角色或已否決的繪圖方案，沒有新影片。

## 所有權及Recovery

有效Strategy遠端仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。獨立Task PENDING-HEADING-9C42B7E1／agent pending-heading-9c42b7e1／execution pending-heading-20261129-9c42b7e1；branch codex/riftwatch-pending-heading-9c42b7e1。認領v430，收據e1822269488f1134a8b175d6f6c11dcf3087cf0e。舊任務、Fun Lab與Feed均未冒用、釋放或覆寫。

未修改main、Pages、RC、公開部署、受保護Issue、OpenCode或排程。最後遠端SHA／釋放收據另行核實，不遞迴刷新本檔。

STOP_REASON：AGENT_EARLY_STOP；已完成局部實際修正及必要驗證後交付，仍有合法接續工作，不虛構環境或額度阻塞。
EXECUTION_DURATION：UNKNOWN（完整回合未保存起始計時；場景時長如上）。
CHECKPOINT_SHA：正式遊戲來源539023f3070ca59be7379eeb1019ad6a31be1cd8。
NEXT_AUTHORIZED_TASK：由剩餘未接敵資料選擇可重現的物理阻擋缺陷，或改善已批准的補兵等待回饋；不再重做本等待朝向切片。
AUTO_RESUME_AVAILABLE：UNVERIFIED；QUOTA_PERCENT_UNKNOWN。
