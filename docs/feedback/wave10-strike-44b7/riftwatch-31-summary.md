# Riftwatch 本輪驗收與改善紀錄

本輪基底是 `47efd0bd82ddc484b1de674e7f84e8ac054f7c1a`，當時已交付 49 項。依獨立可驗收成果計算。配對場次、回歸、建置及交接不另計。第 7 波靶場測試再度遇到人口上限，另存證據但不計一件。測試採 Chromium 的既有滑鼠、鍵盤和 HUD，部分場景凍結牆鐘並以固定模擬步長推進。沒有用這些結果推斷真人留存或實體 GPU 表現。

| # | 過程與判定 | 改善或已驗證的操作 | 交接 |
|---:|---|---|---|
| 1 | 比對 5 格外的弓兵與散射手命中。 | 不列顛文明射程與視野加成只作用於步弓，獨立恩賜仍生效。 | [證據](../bri-longbow-scope-a4d5/HANDOFF.md) |
| 2 | 比對地基受擊、停工及完工的血量。 | 施工只增加本次進度給的血量，保留 18.4 的既有傷害。 | [證據](../build-damage-1d82/HANDOFF.md) |
| 3 | 模擬同波兩次致命傷，再進下一波。 | 救援令狀每波由全軍共用一次，下一波才恢復。 | [證據](../rescue-writ-charge-e82a/HANDOFF.md) |
| 4 | 先以資源預留卡住自動補兵，再移除預留。 | 正確顯示「等待預算」，解除後真的扣款並排單。 | [證據](../steward-training-status-b671/HANDOFF.md) |
| 5 | 比對煙霧內 1.7 格近戰與弓兵射程。 | 短射程近戰不會因煙霧憑空變長。 | [證據](../smoke-range-floor-74b2/HANDOFF.md) |
| 6 | 配對圓形警示投影與 2.7、3.1 格的結算。 | 可受擊區和地面警示對齊。 | [證據](../hazard-footprint-8cc6/HANDOFF.md) |
| 7 | 對照遠處首領地面傷害與貼身近戰。 | 條頓只反彈實際近戰，遠處首領仍能傷及城心。 | [證據](../teu-melee-reflect-06c8/HANDOFF.md) |
| 8 | 封閉城心出口到主將復活，再清出空間。 | 保留黃金並重試，實際復活才扣一次。 | [證據](../hero-revive-clearance-bde1/HANDOFF.md) |
| 9 | 讓衝車持續命中同一城心 23 秒。 | 射程內不累計卡路時間，誤回撤消失；此場總傷害相同。 | [證據](../engaged-not-stuck-24c9/HANDOFF.md) |
| 10 | 使用 Chromium 的可信任手勢取消事件。 | 清除殘留框選，正常滑鼠框選仍可完成。 | [證據](../pointer-interrupt-94f2/HANDOFF.md) |
| 11 | 領用工坊攻城器時封住合法部署區。 | 提示移開單位或讓出空地，成功部署才扣 80 木。 | [證據](../workshop-clearance-6d7a/HANDOFF.md) |
| 12 | 用固定集結點比對 30 次兵營部署失敗。 | 失敗不預先消耗單位 ID 與初始化亂數，清空後只出一兵。 | [證據](../blocked-spawn-rng-a0e9/HANDOFF.md) |
| 13 | 以原生存檔測第 7 波三種恩賜。 | 前 45 秒城心均損失 89.53 HP，既有兵種與工人安全比選卡優先。 | [證據](../wave7-boon-choice-1ba7/HANDOFF.md) |
| 14 | 在同一波以滑鼠逐一撤出三名工人。 | 三名工人由全死變全活，城心多受 6.17 傷害。 | [證據](../wave7-worker-extract-509a/HANDOFF.md) |
| 15 | 從卡面領戰象契約，再從馬廄實付。 | 法蘭克首解鎖為 150 食、80 金；波斯既有解鎖折扣保留。 | [證據](../elephant-contract-dd25/HANDOFF.md) |
| 16 | 選兩名精銳攔截首次可見長槍兵。 | 兩人接令，一人命中，預先解除威脅約 1.28 秒；仍有工人死亡。 | [證據](../wave7-intercept-ec95/HANDOFF.md) |
| 17 | 手動採集工人帶 10 木遇到唯一交貨點暫時不可達。 | 不再永久閒置，恢復後原貨物入帳。 | [證據](../cargo-dropoff-retry-c81f/HANDOFF.md) |
| 18 | 從原生 HUD 放置敵軍站立處的城牆。 | 不生成地基也不扣資源；敵軍離開後合法施工。 | [證據](../wall-enemy-clearance-78ab/HANDOFF.md) |
| 19 | 比對高麗塔的實付、取消入口與退款。 | 原生命令區可取消，退回 74 木、55 石。 | [證據](../build-refund-3ae0/HANDOFF.md) |
| 20 | 用右鍵指派 1、2、4、6 人施工。 | 實際效率為 1、1.5、2.5、2.5 倍。 | [證據](../construction-crew-c162/HANDOFF.md) |
| 21 | 結算實際村民掉血，使用小地圖警示定位撤離。 | 約早 1.72 模擬秒獲提示，指定工人撤離後剩 38.34 HP。 | [證據](../worker-danger-5c48/HANDOFF.md) |
| 22 | 從第 6 波原生存檔續玩至第 7 波結算。 | 正式通過第 7 波；保留最後一台投石車造成的工人死亡。 | [證據](../wave7-settlement-71b9/HANDOFF.md) |
| 23 | 用三名步兵手動打第 7 波最後投石車。 | 三人皆命中，救下工人 191；結算提前約 33 秒。 | [證據](../wave7-siege-raid-f208/HANDOFF.md) |
| 24 | 用 Continue 載入同一份原生結算，核對卡片歷程。 | 保留存檔中的獲得順序，效果不重套。 | [證據](../boon-order-load-2e9c/HANDOFF.md) |
| 25 | 接續第 8 波完整守城。 | 120.02 秒過關，實際城心承傷 342.51，保留四名工人死亡。 | [證據](../wave8-front-38e2/HANDOFF.md) |
| 26 | 第 9 波派出 23 名護衛守城。 | 接令未解除兩台投石車，兩車共造成 2889.92 傷害，存證敗局。 | [證據](../wave9-defense-b170/HANDOFF.md) |
| 27 | 同一第 9 波存檔以前鋒取得視野，兩組分別集火。 | 八人接令，兩車實際擊殺，城心以 3522.08 HP 過關。 | [證據](../wave9-split-d8a6/HANDOFF.md) |
| 28 | 第 10 波用四台投石車集火、英雄標記及修復。 | 原生戰役失敗。量出首領與衝車的個別城心傷害，作為複測基線。 | [證據](../wave10-finish-d07c/HANDOFF.md) |
| 29 | 封住部署區後領取裂界原型。 | 保存待部署資格並提示，清空後恰好補發一台。 | [證據](../prototype-deferred-204e/HANDOFF.md) |
| 30 | 封住第 10 波首領入口。 | 修好首領未生成卻直接判勝，解堵後正常生成一次。 | [證據](../boss-spawn-block-48a9/HANDOFF.md) |
| 31 | 從同一第 10 波第 45 秒存檔，配對基線及混編攔截。 | 實際結局、命中、吸收、部署與剩餘威脅列於本項交接。 | [證據](HANDOFF.md) |

## English

The run starts from cumulative item 49 at `47efd0bd82ddc484b1de674e7f84e8ac054f7c1a`. It counts independent deliverables, not paired trials, test counts, builds, or handoffs. Wave 7's capacity-blocked range attempt was archived without counting it. The Chromium runner used the normal mouse, keys and HUD. Controlled trials could freeze real time and step the original simulation. Results do not measure human retention or physical-GPU performance.

| # | Procedure, judgment and improvement | Handoff |
|---:|---|---|
| 1 | Compare hits at five tiles. Briton inherent range and sight apply to foot archers; the independent boon remains available. | [Evidence](../bri-longbow-scope-a4d5/HANDOFF.md) |
| 2 | Damage a foundation, wait and finish it. The actual 18.4 damage is retained. | [Evidence](../build-damage-1d82/HANDOFF.md) |
| 3 | Apply two lethal hits and start a new raid. Rescue Writ is shared once per raid. | [Evidence](../rescue-writ-charge-e82a/HANDOFF.md) |
| 4 | Block training with a reserve, then remove it. The steward explains the budget condition and pays on recovery. | [Evidence](../steward-training-status-b671/HANDOFF.md) |
| 5 | Compare a 1.7-tile melee hit and archer range in smoke. Smoke no longer increases short melee reach. | [Evidence](../smoke-range-floor-74b2/HANDOFF.md) |
| 6 | Compare preview and impact at 2.7 and 3.1 tiles. The visible hazard matches the affected ground. | [Evidence](../hazard-footprint-8cc6/HANDOFF.md) |
| 7 | Compare remote ground damage and adjacent melee. Teuton reflections only respond to melee. | [Evidence](../teu-melee-reflect-06c8/HANDOFF.md) |
| 8 | Block the hero's revival site, then clear it. Gold is charged once after actual revival. | [Evidence](../hero-revive-clearance-bde1/HANDOFF.md) |
| 9 | Let a ram hit a core for 23 seconds. False retreats disappear without changing damage in the test. | [Evidence](../engaged-not-stuck-24c9/HANDOFF.md) |
| 10 | Trigger Chromium's trusted pointer cancellation. The stale drag clears and normal selection works. | [Evidence](../pointer-interrupt-94f2/HANDOFF.md) |
| 11 | Block the field workshop when requesting a loan. It identifies the deployment obstruction and charges on success. | [Evidence](../workshop-clearance-6d7a/HANDOFF.md) |
| 12 | Pair thirty blocked barracks deploys with a fixed rally point. Failed spawns stop spending IDs and initialization RNG. | [Evidence](../blocked-spawn-rng-a0e9/HANDOFF.md) |
| 13 | Try three native Wave 7 boons. Each branch lost 89.53 core HP early, leaving worker safety and composition as priorities. | [Evidence](../wave7-boon-choice-1ba7/HANDOFF.md) |
| 14 | Evacuate three workers by mouse. All three survive at a cost of 6.17 extra core damage. | [Evidence](../wave7-worker-extract-509a/HANDOFF.md) |
| 15 | Claim Elephant Compact and train at the stable. The first unlock has base cost; Persians retain the existing discount. | [Evidence](../elephant-contract-dd25/HANDOFF.md) |
| 16 | Intercept the first visible spearman. One of two guards actually hits and the threat ends about 1.28 seconds earlier. | [Evidence](../wave7-intercept-ec95/HANDOFF.md) |
| 17 | Block the only dropoff while a manually assigned worker holds 10 wood. Cargo is deposited after clearance. | [Evidence](../cargo-dropoff-retry-c81f/HANDOFF.md) |
| 18 | Place a wall over an enemy. Nothing is built or charged until the enemy leaves. | [Evidence](../wall-enemy-clearance-78ab/HANDOFF.md) |
| 19 | Cancel a Korean tower through the command grid. It returns 74 wood and 55 stone. | [Evidence](../build-refund-3ae0/HANDOFF.md) |
| 20 | Send crews of one, two, four and six. Actual construction rates are 1, 1.5, 2.5 and 2.5 times. | [Evidence](../construction-crew-c162/HANDOFF.md) |
| 21 | Use the minimap warning to evacuate the hit worker. It appears about 1.72 simulation seconds early and that worker survives at 38.34 HP. | [Evidence](../worker-danger-5c48/HANDOFF.md) |
| 22 | Continue from the native Wave 6 save and settle Wave 7. Preserve the late mangonel worker casualty. | [Evidence](../wave7-settlement-71b9/HANDOFF.md) |
| 23 | Apply three infantry to the last Wave 7 mangonel. They all hit and save worker 191; settlement is about 33 seconds earlier. | [Evidence](../wave7-siege-raid-f208/HANDOFF.md) |
| 24 | Continue the same native reward save. Owned boons keep the saved order without applying effects again. | [Evidence](../boon-order-load-2e9c/HANDOFF.md) |
| 25 | Finish native Wave 8. The core lost 342.51 HP in combat; four worker deaths remain documented. | [Evidence](../wave8-front-38e2/HANDOFF.md) |
| 26 | Order 23 units to defend the core in Wave 9. Acceptance did not stop two mangonels, which inflicted 2889.92 damage. | [Evidence](../wave9-defense-b170/HANDOFF.md) |
| 27 | Scout and deploy two squads from the same Wave 9 checkpoint. Both mangonels die and the wave clears at 3522.08 core HP. | [Evidence](../wave9-split-d8a6/HANDOFF.md) |
| 28 | Focus four mangonels, mark the Boss and repair. Wave 10 fails, establishing attributable Boss and ram damage. | [Evidence](../wave10-finish-d07c/HANDOFF.md) |
| 29 | Claim the Prototype with placement blocked. The pending reward is saved and one unit arrives after clearance. | [Evidence](../prototype-deferred-204e/HANDOFF.md) |
| 30 | Block the final Boss's entrance. The wave does not award victory and spawns exactly one Boss after clearance. | [Evidence](../boss-spawn-block-48a9/HANDOFF.md) |
| 31 | Pair the original Wave 10 defense with stronger focus and interception from the same 45-second save. The handoff documents actual outcomes. | [Evidence](HANDOFF.md) |
