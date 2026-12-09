# 第 10 波主將撤離驗證

**撤離命令已執行，主將一度出圈，但未躲過攻擊。** 同一[第 9 波原生過關存檔](../wave10-reserve-05bc/reserved-save.json.gz)及候選 `b46ad6ed151b6475e632d0011fb9615aaa4e318d`，兩組在 Chromium 選相同恩賜、訓練及指定護衛城心、維持第 45 秒集火、西南攔截和相同修理規則。唯一額外的戰術是選主將並以地面右鍵撤離。兩組在預警出現時的主將狀態、圓心及半徑皆一致。

- **預警與輸入。** 原視角在第 43.62 秒拍到紫圈及 2.3 秒剩餘倒數。模擬第 44.02 秒選主將 #19，第 44.42 秒才右鍵點擊，間隔 0.40 秒；預警取樣至下令相隔 0.80 秒。測試程式固定步進、調整攝影機，並從當下可點選的空地挑直線可達落點。真人反應時間及手動判讀路線未經驗收。
- **接受與執行。** 主將收到地面移動指令，目的地約 (23.95, 18.25)。警示半徑為 3.3 格；第 45.67 秒主將取樣距圓心 3.35 格，且進入攻擊狀態，其後又朝 Boss 靠近。第 45.92 秒已回到距圓心 2.65 格，Boss 目標仍是城心。第 45.93 秒兩組主將均承受 100.20 點範圍傷害、都存活至第 83.52 秒並於同一時間陣亡。命中事件有明確來源與種類，移回圈內的事件有位置與攻擊目標讀回；這一組對照尚不足以判定是否違反正式移動規則。
- **戰局。** 截至第 90 秒兩組收到同量 Boss 普攻及範圍技傷害，撤離組多承受衝車傷害、提早失守。Boss 曾短暫轉向其他目標，但未觀察到這道命令讓 Boss 持續遠離城心。兩組皆未通關。

| 量測 | 不移動主將 | 預警後移動主將 |
| --- | ---: | ---: |
| 第 90 秒城心失血（未扣修理） | 2375.28 | 3015.88 |
| 第 90 秒城心受到的 Boss 普攻／範圍傷害 | 1453.92／475.20 | 1453.92／475.20 |
| 第 90 秒城心受到衝車傷害 | 0 | 612.00 |
| 城心全場受到衝車傷害 | 0 | 765.00 |
| 第 90 秒 Boss 失血 | 1189.88 | 919.88 |
| Boss 擊破／衝車擊破 | 0／2 | 0／1 |
| 城心失守 | 105.13 秒 | 94.60 秒 |

**驗證與限制**　Chromium 無頁面錯誤，定向 Node 44 PASS／0 FAIL。先前戰役 FAIL 與歷史全量 31 FAIL 均保留。單一原生存檔配對，未驗證其他地圖、真人、完整十波或實體 GPU。未改程式或規則；實裝 2.4 秒與 GDD §5.4 至少 3 秒仍是 `SPEC_DECISION_REQUIRED`。[原始事件、路徑與目標](result.json.gz)／[預警畫面](control-warning.png)／[撤離指令](move-order.png)／[撤離組結局](move.png)／[定向 TAP](node.tap.gz)／[重跑腳本](pair.py)。

**下一步**　先唯讀核對地面移動完成後進入交戰的既有規則，確認現有操作是否能讓主將維持安全距離。只有存在清楚可驗證的單一反制，再延續同存檔測試。

# Wave 10 commander exit comparison

Both Chromium arms used the same native Wave 9 win save and sealed candidate, boon, core guard, 45s focus, southwest interception and repair policy. The only assigned tactical difference was selecting the commander and right-clicking open terrain. Both runs saw the same live warning with 2.3s remaining at 43.62s. The move arm selected the commander at 44.02s and issued the move at 44.42s. The script controlled simulation stepping and camera and selected a visible, walkable destination. Human reaction and routing are unverified.

The move was accepted with destination (23.95, 18.25). At 45.67s the commander was 3.35 tiles from the center of a 3.3-tile zone, but had entered attack state and moved back toward the boss. At 45.92s he was back inside at 2.65 tiles, while the boss targeted the core. Both commanders took 100.20 zone damage at 45.93s and died at 83.52s. Target and route traces show the return inside; the trial does not establish a violation of the movement specification.

By 90s, gross core damage was 2375.28 versus 3015.88. Boss melee and zone damage to the core were identical, at 1453.92 and 475.20. Ram damage at 90s was zero versus 612, and lifetime ram damage zero versus 765. Boss damage at 90s was 1189.88 versus 919.88. No boss was killed. Two versus one rams died and the core fell at 105.13s versus 94.60s. The move did not produce a sustained boss diversion. No gameplay code changed. The 2.4s warning against the 3s GDD minimum remains SPEC_DECISION_REQUIRED.

Chromium had no page errors and all 44 targeted Node cases passed. Prior battle failures and the 31 historical whole-suite failures remain archived. No fresh full campaign, human or hardware GPU acceptance was performed. Next, review the existing rules for automatic engagement after ground movement and test further only if an existing control offers a clear way to maintain safe distance.
