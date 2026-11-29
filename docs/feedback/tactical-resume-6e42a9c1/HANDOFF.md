# 密集接敵占位重算：P1／P2 局部改善

目標：讓已接受的集火更可靠地成為有效傷害，減少無效繞行，不新增面板。這是P1第1、2項與P2接敵可靠性的局部成果；不代表文明構築、救援循環或完整十波已驗收。

## 實作與證據

基底5515070e2a8f0143868d6c01b27d3a38c96b94da；遊戲提交408ba6e0da2e1ecf3cfbaed23c65a7b7078825c6。分支codex/riftwatch-tactical-resume-6e42a9c1。

原避讓重算只納入最後一次碰撞名單中的原地交戰友軍，其他仍在射程內交戰的友軍可能被規劃穿越。最終僅移除該名單限制；既有避讓重算啟動條件、當前友軍／交戰／射程條件、碰撞與攻擊規則不變。追擊者不當靜態障礙，不改傷害、索敵、RNG或資源。單次10民兵封存合成追蹤中，穿越被遺忘原地友軍的規劃1→0；該場命中數不變。

正常原始種子地圖上的6混兵／0.7間距場景：後排盾衛id25首次命中6.1833→5.2333模擬秒；20秒命中64→65，實際傷害262.8→272。Chromium原生全軍選取與右鍵集火重現，四語一致，零頁面錯誤，正式構建169檔SHA-256相符。八組6／10單位、純民兵／混兵、0.55／0.7間距對照，七組總命中不變、一組增加；部分個別首次命中稍晚（最大約0.383秒），不可宣稱所有單位更快。

INTENT：全軍集火建築；COMMAND_SENT：原生右鍵1次；COMMAND_ACCEPTED：六名人工目標成立；EXECUTED：六名實際入射程；DAMAGE_OBSERVED：原生HP扣減；THREAT_REMOVED：未達成，敵方城心仍存活。未以降低目標HP製造擊殺。受控準備期非自然戰役，未證實城心反事實減傷、真人趣味或全局勝率。不是C-36原始逐幀根因或全案修復。

## 驗證與取捨

Node新回歸：基底FAIL、最終PASS；7份相關測試檔通過，包括戰術目標死亡／接敵失敗後恢復、護衛範圍及碰撞。原始失敗保留。

曾試僅記憶同一路線歷史碰撞者的另一候選，10民兵命中115→114、另一組118→117，未採用；matrix-narrow.json與原始觀察雜湊保留。最初舊追蹤器預設要求與早期封存完全相同而FAIL；依既有candidate參數產出現行結果，觀察器／無觀察器完整快照與雙RNG相等，未刪原契約。

100／200混兵12模擬秒CPU短測（空白受控地形）：100單位傷害360→388.8、射程內20→23，P50 1.005→1.169ms／P95 2.506→2.941ms；200單位傷害495.6→491.6、射程內27→26，P50 1.261→1.354ms／P95 3.862→4.029ms。A*仍每幀最多2次，存活數完整。大型編隊並非全面增益；CPU時間／記憶體只單次短測，效能結論INCONCLUSIVE，不含渲染、迷霧、DOM或實體WindowsGPU。初次壓測目標在視野外、沒有交戰，不作有效接敵效能證據，另檔保留。未聲稱FPS或長期穩定性通過。

NOT_TESTED：完整自然十波、NG+、真人趣味、影片及物理GPU驗收。原始大追蹤檔僅本機，raw-manifest.json提供雜湊；關鍵JSON、Node原始FAIL與PNG已保存。未公開部署。

## Ownership／接續

獨立Task TACTICAL-RESUME-6E42A9C1；agent tactical-resume-6e42a9c1；execution tactical-resume-20261130-6e42a9c1；認領v436，收據18cb57ae0cf9d7b274d4a25baabd26b40d450ee3。舊FUN-LAB與Feed Owner未接管或更改。Strategy遠端仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。未修改main、Pages、RC、公開入口或受保護Issue。

NEXT_AUTHORIZED_TASK：先以本次200混兵退步場景判讀新增占位如何延後接敵，評估能否縮小重算影響；不要直接宣稱全面戰術改善或重跑三角色。P1其他趣味循環與完整戰役目標仍待推進。
STOP_REASON：AGENT_EARLY_STOP；完成本局部修正與定向證據後交付，仍有待辦，不虛構平台阻塞。
EXECUTION_DURATION：UNKNOWN（未保存完整回合起始時間；模擬時長如上）。
CHECKPOINT_SHA：408ba6e0da2e1ecf3cfbaed23c65a7b7078825c6。
AUTO_RESUME_AVAILABLE：UNVERIFIED。QUOTA_PERCENT_UNKNOWN。

遠端交付已核實b3161697964940135b2fb12105dc9fad68f5d036；Ownership釋放v437，收據b85897bafb1871f75333e6d500c6c773add0fc2f。
