# 第 10 波失守歸因與後段神盾驗證

**失守前 Boss 主要靠普攻壓低城心。單次後段神盾有吸收傷害，未改變戰果。**

先唯讀分析[上一輪原始事件](../wave10-guard-order-d71c/result.json.gz)。護衛城心組的城心全場失血 3612.08（未扣修理），衝車傷害為零。Boss #394 的 53 次普攻合計 1975.84，8 次範圍技合計 633.60。自第 95 秒起，Boss 普攻 372.80、範圍技 79.20；同時有騎射手投射物 264.76、民兵近戰 131.56。第 105.13 秒 Boss 普攻造成 37.28，同一幀接著由騎射手 #410 命中，#416 的投射物造成最後 1.64 點有效失血。城心失守前的傷害是多來源累積。

**反制假設。** 若第 83.52 秒範圍技前用一次既有神盾保住主將，主將便有機會延續對 Boss 的牽制或標記。神盾在此版本作用於友軍單位，城心無法直接獲盾。以[同一原生存檔](../wave10-reserve-05bc/reserved-save.json.gz)、候選 `b5d07ab7b3c3ef7ca4f4ba091e392eb1dbe6ceb7`、Chromium 154，以相同備戰護衛城心、西南攔截、第 45 秒集火及修理策略做一組配對。唯一額外輸入是第 82.52 秒按下 E。該時點依封存事件預先選定，沒有要求真人在同一時刻完成多道命令。

| 實測 | 無神盾 | 單次神盾 |
| --- | ---: | ---: |
| 第 83.52 秒主將所受範圍技吸收量 | 0 | 60 |
| 主將是否撐過範圍技 | 否 | 否 |
| 第 90 秒城心累計失血（未扣修理） | 2375.28 | 2375.28 |
| 第 90 秒 Boss 失血 | 1189.88 | 1189.88 |
| 神盾測試點後城心累計失血 | 1691.36 | 1691.36 |
| 衝車擊破／城心受到衝車傷害 | 2／0 | 2／0 |
| 城心失守 | 105.13 秒 | 105.13 秒 |

- **送出與接受。** 主將 #19 只剩 1 HP，剩餘預警約 0.98 秒，技能可用。E 使技能進入 60 秒冷卻，主將及投石車 #140 各得到 60 點護盾。城心沒有護盾。
- **執行與效果。** 第 83.52 秒範圍技耗掉主將護盾，仍使主將失去最後 1 HP。兩組護衛城心與衝車位置／目標讀回、有效擊破及失守時刻均有保存，未見此單次施放改善城心。城心與 Boss 都未獲得有效反制結果，第 10 波仍 FAIL。
- **規格與限制。** 2.4 秒與 GDD §5.4 至少 3 秒仍是 `SPEC_DECISION_REQUIRED`。本輪未評估真人反應或一般情況的躲避可行性，亦未改動遊戲程式、預警與數值。Chromium 無頁面錯誤，定向 Node 25 PASS／0 FAIL，早先 31 項全量 FAIL 與戰役 FAIL 保留。

[原始配對、路徑及傷害事件](result.json.gz)／[對照畫面](control-82s.png)／[神盾施放畫面](aegis-82s.png)／[結局](aegis.png)／[重跑腳本](pair.py)／[定向 TAP](node.tap.gz)。

**下一個接續點**　若要驗證主將能否延續牽制，配對測試在首次承受 100.20 範圍傷害前預先移出城心北側危險區，保留護衛與西南防線。將存活、Boss 是否轉目標及城心普攻承傷列為分開指標。

# Wave 10 defeat attribution and late Aegis

Read-only review of the previous guard-core archive identified 1975.84 core damage from 53 boss melee hits and 633.60 from eight zones, with zero ram damage. From 95s, the boss delivered 372.80 melee and 79.20 zone damage, alongside 264.76 from horse archers and 131.56 from militia. The boss hit for 37.28 on the 105.13s defeat frame, followed by two horse archer hits. Projectile #416 caused the final 1.64 effective damage.

The matched Chromium runs used the same native archive, candidate, core guard, southwest interception, focus and repair conditions. The sole extra input was E at 82.52s, prescheduled from the archived damage. The hypothesis was that Aegis could save the commander from the 83.52s zone and preserve a source of distraction or marks. The commander had 1 HP and the pending zone had about 0.98s remaining. Aegis applied 60 shield to the commander and mangonel #140 and started its cooldown. The core was outside the ability's eligible unit class. The zone consumed all 60 commander shield and killed the commander on the same frame as the control.

Both arms incurred 2375.28 gross core damage and dealt 1189.88 boss damage by 90s, incurred 1691.36 core damage after the test time, defeated two rams with zero incoming ram damage, and lost at 105.13s. The single action was accepted and absorbed damage, but the intended survival and tactical outcome failed. No gameplay changes occurred. The 2.4s implementation versus the 3s GDD minimum remains SPEC_DECISION_REQUIRED. The test does not establish human reaction feasibility. Chromium reported no page errors and all 25 targeted Node checks passed; historical full-suite and battle failures remain archived.

Next, if continuing this line, compare an earlier commander move away from the threatened north side before the first 100.20 zone damage, keeping the core guard and southwest line. Measure survival, boss target changes and boss melee damage separately.
