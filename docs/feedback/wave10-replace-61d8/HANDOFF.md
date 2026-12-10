# 第 10 波：自然減員後補一輛投石車

**配對有效，戰術 FAIL。** 使用同一份原生 38／40 存檔、同一恩賜、原西南隊、城心護衛與修理條件，以及原第 45 秒投石車集火。對照的受傷、死亡與失守時間逐事件重現封存零衝車對照。兩組在試驗組下單前的受傷與死亡紀錄一致，兩組皆無 Chromium 頁面錯誤。使用原則與 GDD 規則，透過滑鼠及 HUD 訓練，沒有變更資源、人口、生產時間或戰鬥程式。

## 指令和戰果

- 第 37.70 與 42.13 秒各有一名友軍自然陣亡，人口降到 37／40。第 43.02 秒選取既有工坊 #109，透過 HUD 下單，實扣 100 木、80 金，占用 3 軍事人口。該局正式佇列時間為約 23.15 秒。
- 第 66.17 秒佇列完成，#399 出場並走向工坊既有集結點，途中自動接敵。第 67.02 秒手動集火 Boss，指令確認已接受。第 71.35 秒首度實際命中 Boss，終局共 8 次命中、283.20 傷害。第 67.10 秒落在衝車上的傷害獨立記錄，沒算入 Boss 輸出。
- 單一配對能證明這個補兵方案可操作、可打出額外輸出，尚不能把後段衝車路線差異歸因到單一機制。頭像選擇與下單以 Chromium 操作，步進不代表真人反應時間。

| 指標 | 封存防線對照 | 補一輛投石車 |
| --- | ---: | ---: |
| 第 90 秒投石車對 Boss 累計傷害 | 649.20 | 828.00 |
| 第 90 秒 Boss 對城心普攻傷害 | 1453.92 | 1453.92 |
| 第 90 秒城心失血（未扣修理） | 2375.28 | 2415.32 |
| 第 90 秒／終局衝車對城心傷害 | 0／0 | 0／153.00 |
| Boss／衝車擊破數 | 0／2 | 0／2 |
| 終局 Boss 剩餘生命 | 3306.12 | 3021.92 |
| 城心失守 | 105.13 秒 | 102.03 秒 |

買到的火力在第 90 秒增加 178.80 投石傷害，城心仍吃到相同 Boss 普攻。試驗組第 100.58 秒被同一批的第三輛衝車命中，提早 3.10 秒失守。保留兩組 FAIL 和所有事件。本輪無證據支持再重跑同一補兵配置。

## 驗證與接續

以候選 `04b01af822a0106528c07e5be472a41e77ddabab` 執行。Node 定向回歸 42 PASS／0 FAIL，涵蓋手動生產／佇列、護衛、存讀檔與 Boss 受阻亂數。保留未載入 DOM 的首次失敗和補齊 DOM 前的中間記錄，最終回歸載入 `node-dom.mjs` 並用 `--experimental-test-isolation=none`。另以相同候選執行 Chromium 受控封鎖存檔與繼續，Boss 待部署狀態、ID 及 RNG 通過，解除阻擋後只生成一個 Boss。這輪未將測試結果併入 Gameplay Integration，歷史 31 FAIL 盤點繼續引用。Boss 範圍預警 2.4 秒與 GDD 最低 3 秒仍為 `SPEC_DECISION_REQUIRED`。

後續先讀本配對約第 78–101 秒的衝車 #397、護衛 #369 與西南隊路線，尋找能保持零承傷的具體新因果假說，才投入下一個戰術測試。

[配對原始事件](pair-result.json.gz)／[核對輸出](metrics.json)／[HUD 排隊](replacement-queued.png)／[手動集火](replacement-order.png)／[試驗結局](replace.png)／[Node](node-regression.tap)／[Chromium 存讀檔](save-rng-chromium.json)／[歷史 31 FAIL](../wave10-completion-e344/integration-audit.json)

# Wave 10: one artillery replacement after natural attrition

Valid matched pair, tactical FAIL. Both runs loaded the same native 38/40 save, picked the same boon, and used the original southwestern interception team, core guard, repair conditions, and t45 artillery focus. The archived zero-ram-damage control's damage, deaths and defeat time reproduced exactly. Damage and death events matched up to the purchase, and neither run logged a Chromium page error. Training used the normal mouse and HUD without modifying resources, population, training time or battle code.

After natural allied deaths at 37.70s and 42.13s freed capacity to 37/40, the player paid 100 wood and 80 gold at workshop #109 at 43.02s, reserving 3 population. The run's effective training duration was about 23.15s. Unit #399 spawned at 66.17s, moved toward the workshop's existing rally and auto-engaged. It accepted a manual Boss focus at 67.02s and first hit the Boss at 71.35s. Eight Boss hits dealt 283.20 total. The ram impact from an earlier shot at 67.10s is counted separately. Stepped Chromium input does not establish human reaction time.

At 90s, control versus replacement artillery damage to the Boss was 649.20/828.00, Boss melee damage to the core was 1453.92 in both arms, and gross core damage was 2375.28/2415.32. Both had zero ram damage at 90s, killed two rams and left the Boss alive. The third ram hit the replacement arm's core for 153 at 100.58s. Defeats came at 105.13s/102.03s with Boss HP 3306.12/3021.92. Keep both failures. This pair shows actionable additional firepower, and does not isolate the late divergence to a single targeting or collision mechanism. Do not repeat the same configuration.

Tested candidate `04b01af822a0106528c07e5be472a41e77ddabab`. Targeted Node checks gave 42 PASS/0 FAIL for manual production, guard, save/load, and blocked deployment RNG. Initial and incomplete DOM fixture failures are retained. The passing runner uses `node-dom.mjs` with `--experimental-test-isolation=none`. A separate controlled Chromium save/continue check preserved pending Boss state, ID and RNG, and deployed one Boss after removing the blocker. Formal Gameplay Integration and the historical 31-failure audit remain as recorded. The existing 2.4s versus GDD minimum 3s Boss warning remains SPEC_DECISION_REQUIRED.

Next, inspect the archived routes of ram #397, guard #369 and the southwestern defenders from about t78 to t101, and use that evidence to identify a distinct hypothesis that can preserve zero core damage from rams before attempting another combat replay.
