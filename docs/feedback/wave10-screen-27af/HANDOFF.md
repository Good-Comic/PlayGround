# 第 10 波：北側前推與 Boss 部署回歸

## 北側前推配對

原生 38／40 存檔、同一恩賜、西南攔截、護衛訓練、第 45 秒投石車集火及城心修理。唯一主動變更是在第 27.02 秒把原有的三名護衛（157、159、189）移往北側 (25.50, 13.50)，希望在 Boss 接戰前攔截、爭取投石車輸出時間。三人皆接令，第一筆北側小隊傷害提前至 33.90 秒（對照 41.27 秒）。代價是三名機動單位前推，實戰無法維持西南零衝車承傷。單次配對不足以判斷哪個後續互動造成漏防。

| 指標 | 零衝車承傷對照 | 北側前推 |
| --- | ---: | ---: |
| Boss 首次普攻城心 | 47.93 秒 | 49.85 秒 |
| 第 90 秒城心累計失血（未扣修理） | 2375.28 | 2691.96 |
| 第 90 秒 Boss 普攻／範圍對城心傷害 | 1453.92／475.20 | 1379.36／396.00 |
| 第 90 秒衝車傷害 | 0 | 459.00 |
| 第 90 秒投石車對 Boss 傷害 | 649.20 | 595.20 |
| Boss 擊破／衝車擊破 | 0／2 | 0／1 |
| 主將戰死 | 83.52 秒 | 91.03 秒 |
| 城心失守 | 105.13 秒 | 101.55 秒 |

**戰術 FAIL。** Boss 晚約 1.92 秒命中城心，整體早約 3.58 秒失守。操作由 Chromium 滑鼠發出，於預知出怪下提前約 3 個模擬秒完成。測試步進允許同一模擬時間內送出指令，真人是否能即時反應維持 NOT_TESTED。兩臂都正常部署 Boss，原始配對鎖定於繼承候選 `1f34285633683f8424b78beb2a6ad704ed58f88a`。[原始配對](pair-result.json.gz)／[前推指令](screen-order.png)／[試驗組結果](screen.png)

## 可重現的程式缺陷

候選的 Boss 刷怪受阻時保留單位 ID，卻消耗生成偏移的亂數。這會讓已接受的合法重試或存檔續玩保留單位編號，但改變後續亂數序列。修正限於每次未能成功部署 Boss 的嘗試，還原該次消耗的亂數。成功部署沿用既有落點、碰撞與波次規則。Node 修改前 3 PASS／1 FAIL，修改後定向 34 PASS／0 FAIL。Chromium 154 在受控封鎖場景以原生按鈕儲存、重載、繼續，保留等待資料、單位 ID 與 RNG，解除封鎖後只生成一個 Boss，零頁面錯誤。這個缺陷與兩臂正常部署的戰術失敗分開判定。[原始 FAIL](placement-before.tap.gz)／[Node](regression.tap)／[Chromium](boss-browser.json)／[續玩畫面](deployed-after-continue.png)

## 整合與待決規格

正式 Gameplay Integration 仍為 `2cd6f099d72a980bfa24dd7ae0f79676918884e8`，是本候選的祖先。獨立正式基底候選 `60de09f33c41f06a25f02681ad3f2793d55de4f9` 已帶有部署、RNG、舊存檔相依鏈；本輪將完整對戰候選上的同類 RNG 缺陷修正。正式整合仍不含上輪查出的 21 個修正提交。歷史 31 項歸類維持 30 項測試工具／環境、1 項過時預期、0 已確認產品缺陷、0 尚未分類。這項新缺陷是獨立重現，未重跑歷史全量。[歷史逐項清單](../wave10-completion-e344/integration-audit.json)

`SPEC_DECISION_REQUIRED`：新建立的 Boss 傷害區最低預警從 2.4 秒提高到 3.0 秒（+0.6 秒、+25%）。HUD 與命中共用計時，保留既有較長前兆及舊存檔已開始的倒數。追加反應時間可能改善撤離，並須確認階段交界的區域重疊；持續普攻仍是獨立問題。本輪保留原差異。

下一項戰術假說：維持原護衛位置與西南配兵，先核對原生存檔在第 53 秒前後是否已有可用工坊及可負擔的投石車。只在自然減員釋出空間且資源足夠時，以現有生產指令補充遠程火力，再評估 Boss 擊破與城心承傷。

# Wave 10 screening and Boss deployment regression

Both arms shared the native 38/40 save, boon, southwestern interception, guard training, 45s artillery focus and core repairs. The only active change at t27.02 was ordering the three existing guards (157, 159, 189) north to (25.50, 13.50). All accepted. The northern squad first dealt damage at 33.90s versus control 41.27s, and the first Boss melee on the core moved from 47.93s to 49.85s. By 90s, control/screen gross core damage was 2375.28/2691.96, Boss melee 1453.92/1379.36, Boss zone 475.20/396.00, ram damage 0/459.00, and artillery damage to Boss 649.20/595.20. Both left the Boss alive, killed two versus one rams, lost the commander at 83.52s versus 91.03s, and lost the core at 105.13s versus 101.55s. Tactical result: FAIL. The single pair cannot isolate the interaction that let rams through. Chromium mouse inputs were preplanned about three simulated seconds before deployment and adapted to a stepped harness. Human reaction remains NOT_TESTED. Both arms deployed the Boss normally on the inherited candidate.

A blocked Boss attempt consumed placement RNG even while preserving the entity ID. The fix restores that attempt's RNG only when Boss deployment fails. Successful placement and collision rules are unchanged. Node reproduction gave 3 PASS/1 FAIL before, followed by 34 PASS/0 FAIL. Chromium 154 used the native Save and Continue controls in a deliberately blocked fixture. Pending state, entity ID and RNG survived reload, one Boss deployed after removing the blocker, and no page errors were observed. The separately reproduced deployment defect does not explain the tactical loss.

Formal Gameplay Integration at `2cd6f099d72a980bfa24dd7ae0f79676918884e8` remains an ancestor of the full candidate. Separate formal-base candidate `60de09f33c41f06a25f02681ad3f2793d55de4f9` already contains the deployment, RNG and save dependency chain. This sprint aligned the full candidate. The 21 audited fix commits remain absent from formal integration. The 31 historical failures still classify as 30 tooling/environment, one stale expectation, zero confirmed product defects and zero unclassified. The new defect is independent and no full-suite rerun was performed.

SPEC_DECISION_REQUIRED: set a 3.0s minimum for newly created damaging Boss zones (+0.6s/25%). Use the same timer for HUD and impact, preserving longer warnings and in-flight timers. Added response time may assist retreat, and transition overlaps require validation. Sustained melee remains separate. No timing changes were applied.

Next tactical hypothesis: keep the original guards and southwestern defense in place. Verify that the native save has a usable workshop and affordable artillery around t53. Use the existing production order only after normal attrition frees space and resources cover the replacement, then measure Boss kills and core damage.
