# 等待尋路運算時不保留過期行進朝向

## 根因及玩家差異

waitForPathBudget原先會暫停壅塞計時，但保留上一段_heading。等待者本身沒位移，附近友軍仍可能把它當作迎面行軍而倒退。原生兩次A*被前兩個命令用完即可重現，不需要增加或刪除尋路名額。

js/game.js最終只在waitForPathBudget清除_heading，保留自己的_yieldTo及_trafficPriority、原始人工目標、排隊順序與每次最多兩次尋路。不改碰撞、速度、傷害、射程、尋路演算法、六秒壅塞門檻或RNG。這與已停止移動時不應留下有效行進朝向的既有規則一致。

第一版同時清除租約及優先序，違反既有path-wait-progress測試；extra.tap保留17 PASS／1 FAIL。最終縮小為只清朝向，未刪測試或放寬斷言。正式遊戲來源eeff81d788f3e933bb9c3970eee9084d0bf59d13。

## 必要驗證與界線

- Node修正前3項中1 PASS／2 FAIL；最終10檔38項PASS，含等待時間、排隊、不消耗RNG、原人工命令、交通、暈眩、敵我碰撞、護衛及接敵失敗恢復。先前23項是較大未採用候選，不與最終38相加。
- Chromium154四語／三種桌面尺寸，原生滑鼠選等待者並右鍵敵房屋；兩個前置受控攻擊命令實際消耗當次兩個A*名額。第三名等待者第一步x/y均不變、nav=pending、budget=0；舊_heading為(-1,0)，新版為null。
- 後方友軍第一步：舊版x−0.03277／y+0.02294（誤讓路倒退），新版x+0.04／y不變。自己的交通租約與優先序由既有反例確認保留。
- 等待結束後原人工目標仍保留，兩版皆在1.0與2.5167模擬秒實扣敵房屋各4.4HP。四秒結尾HP與受測攻擊者位置相同。這證明後續接敵未被破壞，不宣稱新增傷害、擊殺、城心減傷或C-36全面修復。
- INTENT／COMMAND_SENT／COMMAND_ACCEPTED：原生集火與人工目標成立；EXECUTED：等待後取得路線前進；DAMAGE_OBSERVED：原生實扣HP；THREAT_REMOVED：NOT_ACHIEVED，房屋仍存活。
- 正式前後構建169個資源SHA-256逐檔與頁內完整性通過，零pageerror。before來源813aa71b538b1e5dc4bf68a58f12622a86f5cc24與安全父系遊戲程式相同。after.png已檢視為實際受控遊戲HUD；不是自然場次或公開版本。
- 八組密集衝車沿用精確安全父系基線，本輪最終matrix-final的完整rows與基線相同：6／10人均命中、零接敵失敗、城心傷害與最大穿透相同。matrix-after是較大未採用候選，另保留，不冒稱最終來源。

## 100／200單位CPU佇列短測

受控水障迫使原生A*排隊；以正式移動先形成朝向，再改令跨水障。不移除身體或提高尋路名額。每組240次完整Game.update／四模擬秒；100／200人皆存活且移動，前後終態相同，每更新最多兩次A*，pending累計2469／9913筆。

| 單位 | 前CPU P50/P95 ms | 後CPU P50/P95 ms |
|---|---|---|
|100|1.126／8.251|1.118／8.473|
|200|3.519／10.038|2.934／8.217|

這是單次序列Node CPU短測，無Canvas，受JIT／GC影響；不是完整FPS或Windows實體GPU，也不能據此宣稱普遍加速。100人P95略高如實保留。原始大JSON使用gzip無損保存，本機原檔未刪。

Node v24.19.0；Chromium154.0.8037.57、SwiftShader。NOT_TESTED：完整自然十波、真人趣味、NG+、完整100／200交戰FPS、實體Windows GPU與長時間穩定性。無影片、不重跑三角色、不重試否決的渲染方案。

本輪開始先讀既有近距離讓路資料，沒有把合法迎面避讓當缺陷；上述是另行確認的CPU等待生命週期錯誤，不能冒稱原自然記錄已證明同一根因。

## 安全、Recovery及下一步

安全父系1c7d9699e5a02e9991a2134b1b3bb1d16e8c3037；最新遠端Strategy仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。Task BUDGET-HEADING-5E72C8A1／agent budget-heading-5e72c8a1／execution budget-heading-20261129-5e72c8a1；branch codex/riftwatch-budget-heading-5e72c8a1。認領v428，收據79051793258ae2d8f2bdf174a40dabec91b66835。未接管舊Fun Lab、Feed或其他Owner。

未修改main、Pages、RC、公開部署、受保護Issue、OpenCode或排程。最後遠端SHA及釋放由外部收據核實，不遞迴更新本檔。

STOP_REASON：AGENT_EARLY_STOP；已完成實際修正與定向驗證後交付，仍有合法接續工作，未宣稱額度／環境阻塞。
EXECUTION_DURATION：UNKNOWN（完整回合未保存起始計時；受控場景時長如上）。
CHECKPOINT_SHA：正式遊戲來源eeff81d788f3e933bb9c3970eee9084d0bf59d13。
NEXT_AUTHORIZED_TASK：從既有未接敵資料分離剩餘的物理阻擋與合法避讓；只有可重現缺陷才修，不改交通優先權或重跑完整戰役。
AUTO_RESUME_AVAILABLE：UNVERIFIED；QUOTA_PERCENT_UNKNOWN。
