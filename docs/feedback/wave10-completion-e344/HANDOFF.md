# 第 10 波戰術突破與整合盤點

## 北側防禦塔配對

**戰役仍 FAIL。校準對照重現零衝車承傷，新增單塔未切斷 Boss 普攻。** 以原生 38／40 存檔、同一恩賜、同一護衛城心、西南隊及第 45 秒集火。對照維持原政策，試驗組另於備戰剩餘約 11.83 秒，用一名村民在 (22,22) 放置防禦塔，實扣 80 木、60 石。HUD 確認放置，開波第 10.17 秒取樣已完工，Boss 約第 30 秒出場。西南隊設定、護衛接令及修理政策相同；新增建築可能改變交戰順序。放置是事前選址，未測真人時間。首次試跑把訓練推遲 1.5 秒，未通過共同護衛命令座標的斷言，兩組約於 106.07／94.77 秒失守。該次排除，改回原訓練與護衛時序後才形成下列配對。

| 指標 | 原防線 | 加北側防禦塔 |
| --- | ---: | ---: |
| Boss 首次對城心普攻 | 47.93 秒 | 48.08 秒 |
| 第 85 秒 Boss 對城心普攻／範圍傷害 | 1267.52／475.20 | 1267.52／475.20 |
| 第 85 秒城心失血（未扣修理） | 2085.92 | 3162.64 |
| 第 85 秒衝車對城心傷害 | 0 | 1071 |
| 全場衝車擊破／城心受到的衝車傷害 | 2／0 | 1／1358.68 |
| 失守 | 105.13 秒 | 87.20 秒 |

防禦塔實際對 Boss 造成 24 點，兩組都未擊破 Boss。第 85 秒為共同窗口，試驗組第 90 秒前已失守。無法把後段差異歸因到單一索敵或碰撞判定。此原生存檔單次配對未證明北側築塔能維持西南攔截。

## 玩家可見改善

既有的「固守」指令四語提示現在明寫：先固守再右鍵移動，到點後只攻擊射程內的敵軍。玩家可用一次額外按鍵或點擊換取撤離後不追擊，代價是短期放棄追擊輸出。此前原生配對已證明這個選擇能保住主將。這次只改既有說明，沒有新增面板或改規則。四語 Chromium HUD 實際讀回新提示，定向 Node 39 PASS／0 FAIL。

## 整合與 31 項歷史 FAIL

明確核對遠端正式 Gameplay Integration `2cd6f099d72a980bfa24dd7ae0f79676918884e8` 與承接候選 `87ea7fbba7df404c987c3f5a05dfb3f861a99b7b`。前者是後者的共同祖先，唯讀比較為前者獨有 0、候選獨有 1018 個提交。59 個 JS／入口／樣式路徑不同。以舊交付清單逐一核對 21 個程式修正提交，21 個都在候選、都未進正式整合歷史；剩餘十項是實戰或診斷證據。確認整合版 `js/game.js` 沒有候選的 `pendingBosses`、`suspendedGuard`、`manualGroundMove`，不能以獨立分支通過宣稱整合驗收。先處理末波 Boss 部署重試時，追查合法刷怪落點、失敗不耗 RNG 與載入中待部署相依性，再釘整合候選執行必要驗收；此處只盤點，未寫整合分支。

- 歷史 31 項逐項分類在 `integration-audit.json`。**30 項測試工具／環境、1 項過時預期、0 項被這 31 筆證據確認為產品缺陷、0 項未分類。** 原始歷史記錄不變。
- 隔離程序、載入 DOM fixture 並指定 `HERO_CIV=BYZ`，對原失敗涉及的檔案得到 180 PASS／5 FAIL。四個仍失敗項目涉及三個被稀疏工作區省略的原始檔或原先的子程序權限。從 Git 取回同 SHA 的檔案後，定向重測 8 PASS／0 FAIL。
- 剩餘的隔離測試使用字串種子 `v227`；候選的存檔驗證已要求 uint32。修補測試時應使用合法的數值種子並保留 D6 canary 斷言。未改此歷史測試。未重跑全量，整合驗收仍未通過。

## SPEC_DECISION_REQUIRED — 至少 3 秒 Boss 預警

提案：將**新建立的 Boss 傷害區**最低預告從 2.4 秒改為 3.0 秒（+0.6 秒，+25%）。HUD 倒數、圖形與傷害結算讀同一個 `zone.delay`。維持招式原本更長的 GDD 預告；已進行中的舊存檔區域沿用其剩餘時間，避免讀檔時延長或重複擊中。傷害、射程、首領數值及階段門檻維持原規格。

影響：多 0.6 秒可能改善選兵、固守與走位，不能消除主將自動接敵，也不直接降低持續普攻。較長區域生命可能使轉階縮短冷卻時的預告重疊，需要驗證既有 GDD 的單一施法要求。核准後先驗證四語倒數及同一幀命中、首次區域與階段交界、掛起存讀檔，再驗證正常操作及西南防線。這輪未更動預警、數值或 GDD。

[原始防禦塔配對](tower-pair.json.gz)／[放置](tower-placed.png)／[結局](tower.png)／[四語 HUD](tooltip-chromium.json)／[31 項及修正提交清單](integration-audit.json)／[首次定向重測](historical-targeted.tap.gz)／[恢復原始檔後定向重測](restored-fixtures.tap.gz)。

**下一項高價值工作**　先依正式流程建立可驗收的獨立整合候選，從末波 Boss 部署／RNG／存檔相依鏈開始。第 10 波只回到確實有新因果假設的正常戰術；保留這輪零衝車承傷對照。

# Wave 10 tactical attempt and integration inventory

Both arms shared the native 38/40 save, boon, core guard, southwestern defense, 45s focus and repair policy. One ordinary tower at (22,22) cost 80 wood and 60 stone and completed by Wave 10 t10.17. A preliminary harness failed the shared guard-order assertion after delaying training; its two losses (106.07/94.77) were excluded. The corrected control reproduced zero ram damage and fell at 105.13s. Tower fell at 87.20s, with one ram killed and 1358.68 lifetime ram damage to the core. The tower dealt 24 damage to the boss. By the common 85s window, boss melee/zone core damage was unchanged (1267.52/475.20), while gross core loss rose from 2085.92 to 3162.64. Neither killed the boss. There is no treatment result at 90s because the core already fell. No human timing or general outcome is inferred.

The existing Hold tooltip in all four locales now explains Hold, right-click movement, and no chasing after arrival. The player trades pursuit for retained position without an added panel or changed rules. Four native Chromium HUD checks and 39 targeted Node tests passed.

Formal Gameplay Integration `2cd6f099d72a980bfa24dd7ae0f79676918884e8` is an ancestor of the inherited candidate at distance 1018; 59 application paths differ. All 21 gameplay fix commits from the earlier 31-deliverable batch are reachable in the candidate and absent from integration history. The other ten deliverables are evidence. The integration source lacks candidate pending Boss state, suspended guard and manual-ground-move state. Individual branch passes do not establish integrated acceptance. Preserve a deploy/RNG/save dependency chain, then accept it on an authorized independent integration candidate. This sprint did not modify the integration branch.

Historical 31 failures: 30 tooling/environment, one stale test expectation, no confirmed product defect from these failures and none unclassified. Isolated reruns of affected files passed 180 and failed five; restoring three tracked fixtures and subprocess execution resolved the four fixture-bound observations (8 targeted passes). The remaining old isolation fixture supplies a string seed while the candidate requires uint32; use a valid seed while keeping D6 canary assertions in later test maintenance. The full suite was not rerun, and all historical evidence remains.

SPEC_DECISION_REQUIRED proposes a 3.0s minimum for newly created damaging boss zones, +0.6s or +25%, with countdown/render/damage reading the same delay. Preserve longer GDD times, in-flight saved zones, damage, range, phase thresholds and balance. Verify phase-transition overlap, timer/damage agreement, save/load and human use before making an acceptance claim. The added time would not itself stop automatic pursuit or sustained melee. No warning or GDD was changed.

Next, pursue a separately authorized integration candidate starting with the Wave 10 boss deployment, RNG and save dependency chain. Keep the verified zero-ram-damage comparison for future tactics with a new hypothesis.
