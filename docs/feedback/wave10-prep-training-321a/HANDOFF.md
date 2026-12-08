# 第 10 波備戰增援預檢

**戰鬥配對停止：原生存檔在整段備戰皆無可用軍事人口。** 以[第 9 波原生過關存檔](../wave9-split-d8a6/wave9d8a6-1-save.json.gz)、候選 `5f3ad5e87e87ed67fd84fa504959fc49e8fa0e3a`、Chromium 154.0.8037.57，在繁中 HUD 用正常「繼續 → 夜巡」進入第 10 波，保留西南三車的既有地面命令。逐幀觀察備戰，進入第 10 波即停止。測試程式固定模擬步進和攝影機，指令均經既有滑鼠介面。

| 截點 | 場上軍事人口 | 軍事佇列 | 上限 | 實際結果 |
| --- | ---: | ---: | ---: | --- |
| 備戰開始 | 39 | 1 | 40 | 已排隊的槍兵佔最後一格 |
| 備戰第 0.42 秒 | 40 | 0 | 40 | 原佇列槍兵 #369 完成 |
| 備戰結束 | 40 | 0 | 40 | 1801 個模擬步進觀測中，未出現能加入的新軍事訓練項目 |

進入備戰有約 164.33 食物、2809.14 木材、2285.65 金、2042.43 石。工坊 #109 的投石車需 100 木、80 金及約 23.15 秒，資源與名義訓練時間足夠。我在實際 UI 點擊訓練，讀回 `population`，沒有扣資源或新增佇列，故為 `COMMAND_SENT`，沒有 `COMMAND_ACCEPTED` 或新增軍事單位。兵營的民兵、長槍兵、護衛，以及兩座工坊的衝車、投石車、巡邏車，在所有備戰幀均無法新排入。法蘭克文明的軍事上限 40 已生效，訓練提示也顯示增建住房無法推高文明上限。村民走獨立經濟人口，不符合本次軍事增援對照。

**驗證與限制**　Chromium 訓練預檢 PASS，新增軍事增援路徑受限。Node 人口與文明訓練定向 12 PASS／0 FAIL。由於沒有新軍事增援，未開始戰鬥配對，第 90 秒城心承傷、Boss／衝車傷害及失守時間皆 `NOT_TESTED`。前輪戰役 FAIL 和全量 31 FAIL 原樣保留，未重跑。先前 2.4 秒預警與 GDD 至少 3 秒的 `SPEC_DECISION_REQUIRED` 仍開放。遊戲程式、存檔、規則、數值均未變更。[原始事件](result.json.gz)／[工坊人口提示](workshop-blocked.png)／[開波截圖](wave-start.png)／[重跑腳本](preflight.py)／[定向 TAP](node.tap.gz)。

**合法接續點**　若要繼續驗證「新增援軍」，需從較早的原生存檔用正常流程留下所選兵種足夠的軍事空位，建立兩組共用的新基準。現有第 9 波過關存檔不能作這個額外軍事訓練的單因子對照。

# Wave 10 reinforcement preflight

Combat pairing stopped at a verified population constraint. The native Wave 9 win save, sealed candidate `5f3ad5e87e87ed67fd84fa504959fc49e8fa0e3a`, Chromium 154, Traditional Chinese HUD, the normal Night Watch choice and the original southwestern staging order were used. Native mouse inputs issued orders. The script controlled the camera and stepped every frame through preparation, stopping as Wave 10 began.

At preparation start, 39 fielded military population plus one previously queued spearman filled the Franks' effective cap of 40. The original spearman #369 finished at 0.42s. Military population then stayed at 40/40 through all 1801 simulation steps to wave start. Starting resources were approximately 164.33 food, 2809.14 wood, 2285.65 gold, and 2042.43 stone. The normal workshop offer for a mangonel showed 100 wood, 80 gold, and about 23.15 seconds. Clicking it did not spend resources or append to the queue, and the native tooltip reported the population limit. All military training options at the existing barracks and workshops remained population-blocked during preparation. Housing cannot exceed the active civilization cap. Economic villagers were outside the requested military comparison.

The Chromium preflight succeeded with no page errors; the reinforcement treatment was unavailable. The focused Node run passed all 12 cases. Wave 10 damage, boss and ram outcomes, and survival time are NOT_TESTED for this pairing. Historical battle failures and 31 whole-suite failures are preserved. SPEC_DECISION_REQUIRED remains open for the 2.4s warning and the GDD's 3s minimum. No game code, rules, balance, or source save changed.

A later reinforcement comparison would first need a prior native save with room deliberately reserved using ordinary play, then a new shared baseline for both arms.
