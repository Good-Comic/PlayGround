# 第 10 波提前集火對照

**第 36 秒提前集火確實提早命中，但戰術整體退步，兩組戰役皆 FAIL。** 同一份第 9 波原生過關存檔、同版候選 `7d6e4bce532e281d813a59736a34daafed8011b7`、Chromium 154.0.8037.57、1440×900、繁中 HUD。兩組保留「夜巡」、西南三輛投石車預置、相同 Boss／衝車分隊、英雄印記與修理觸發條件。唯一指派差異是 Boss 集火時機：45 秒對照，或 30 秒起每秒查看、首次可見就下令。以遊戲滑鼠／鍵盤操作，程式控制攝影機與模擬步進並讀回事件。未變更規則或數值。

| 量測 | 第 45 秒組 | 首次可見就集火 |
| --- | ---: | ---: |
| Boss 初次可見（每秒取樣） | 36.02 秒 | 36.02 秒 |
| 集火命令送出與接受 | 45.02 秒，4／4 | **36.02 秒，4／4** |
| 四輛指定投石車對 Boss 首次命中 | 41.00 秒（自動攻擊） | **39.28 秒** |
| Boss 受到任意來源的第一筆失血 | 38.25 秒 | 38.25 秒 |
| 至同一第 90 秒，四輛指定投石車造成的 Boss 失血 | 834.00 | **1281.60** |
| Boss 擊破／第 80 秒 Boss 分隊存活 | 0／1 輛 | 0／0 輛 |
| 西南分隊首次命中衝車 | 58.83 秒 | 58.52 秒 |
| 衝車擊破（全場） | **2／3** | 1／3 |
| 至同一第 90 秒，城心失血（未扣修理） | **2257.72** | 2601.00 |
| 城心受到的衝車傷害（全場） | **0** | 737.36 |
| 城心失守 | **105.88 秒** | 97.00 秒 |

提前組的四輛 Boss 分隊投石車全在第 76 秒被 Boss #395 擊毀。事件可確認傷害來源與同一幀死亡，沒有直接記錄施法種類、紅圈位置或部隊當時能否及時避讓，故未判定程式缺陷。試驗順序驗證到「送出 → 接受 → 分隊造成傷害」，最後的 Boss 擊破兩組皆未達成。對照組也在手動集火前就有自動命中，不應把該筆傷害歸功於手動命令。全場擊破數含不同存活時間，另列第 90 秒共同窗口供對照。

**更正上一輪交接。** 上輪寫「兩名 Boss」是誤讀。兩組每次取樣只有 Boss #395，城心的 Boss 傷害也只來自 #395，與正式 GDD 第 5.3 節及遊戲第 10 波只排一名 Boss 相符。

定向 Node 53 PASS／0 FAIL。Chromium 正式配對兩組無頁面錯誤。上輪全量 31 項 FAIL 原樣保留，本輪未重跑。這是同原生存檔續玩，未做全新十波、真人或 GPU 效能驗收。[原始事件](result.json.gz)／[定向 TAP](node.tap.gz)／[重跑腳本](run.py)／[45 秒下令](control-boss-order.png)／[36 秒下令](early-boss-order.png)／[提前組結局](early.png)。

**下一步**　先從第 76 秒同幀損失定位遊戲既有紅圈預告；若能從畫面及時辨認，就用現成的分組與走位配對驗證「分散／躲避後再集火」，同時保留西南防線。需要變更預告、傷害或其他核心規則時依權責另行確認。

# Wave 10 early focus comparison

Early focus moved the four assigned mangonels’ first actual hit from 41.00s (automatic fire before the control's manual order) to 39.28s, but both arms failed the wave. The same native Wave 9 win save, sealed candidate, Chromium 154 at 1440×900, Traditional Chinese HUD, Night Watch, staged southwest mangonels, unit groups, Mark and repair conditions were shared. Mouse and keyboard issued commands; the script controlled time stepping and camera and recorded events. The one assigned difference was the manually targeted boss at 45.02s or at first visible sampling (36.02s). Both orders were accepted by all four requested units. The first HP loss from any source was 38.25s in both arms. No game rules or balance were changed.

At the fixed 90s window, assigned-unit boss damage was 834.00 versus 1281.60, and core HP loss before repairs was 2257.72 versus 2601.00. Neither arm killed the boss. At 80s, one assigned boss mangonel remained in the control and zero in the early arm. Boss #395 killed all four early-arm mangonels at 76.00s on the same frame. Telemetry confirms source and deaths, but does not independently identify the cast or demonstrate whether the warning was readable and avoidable. The southwest group landed its first ram hit at 58.83s versus 58.52s, killed two versus one, and the core took 0 versus 737.36 ram damage. The core fell at 105.88s versus 97.00s. Full-run kill counts cover different survival periods.

The prior handoff miscounted two bosses. Both arms sampled only #395 and all boss damage to the core came from #395, matching the formal GDD and existing Wave 10 spawn data. Targeted Node was 53 pass and zero fail; neither Chromium arm reported page errors. Historical 31 whole-suite failures remain archived. This was native-save continuation, without fresh ten-wave, human, or GPU acceptance. The raw events, TAP, script and screenshots are linked above.

Next, localize the existing warning for the 76s loss; if it is readable in the HUD, compare a split or move-and-resume attack using existing controls while retaining the southwest line. Any proposal to change warning or damage rules requires separate consideration.
