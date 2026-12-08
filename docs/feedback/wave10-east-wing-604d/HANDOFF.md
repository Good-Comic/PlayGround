# 第 10 波第 45 秒集火與東翼走位

**保住兩車，城心防守未改善。** 同一份[第 9 波原生過關存檔](../wave9-split-d8a6/wave9d8a6-1-save.json.gz)與候選 `7a219f184238a624398620aa4d6f16c74b908109`，用 Chromium 154.0.8037.57、繁中 HUD、1440×900 續玩。兩組皆選「夜巡」，保留西南三輛投石車、相同的英雄印記與修理條件，第 45.02 秒四車都收到 Boss 集火。東翼組唯一額外的戰術是在第 46.02 秒讓 #133、#140 移向 (32.4, 22.4)，第 54.02 秒再向這兩車下達集火。滑鼠與鍵盤走遊戲正常輸入，測試程式控制攝影機、固定步進及落點核對。

| 量測 | 第 45 秒集火對照 | 加入東翼走位 |
| --- | ---: | ---: |
| 東翼兩車在第 90 秒存活 | 1／2 | 2／2 |
| Boss 分隊至第 90 秒造成失血 | 843.60 | 1052.40 |
| 城心至第 90 秒失血，未扣修理 | 2257.72 | 2257.72 |
| 城心至第 90 秒受到衝車傷害 | 0 | 0 |
| 全場 Boss 擊破／衝車擊破 | 0／2 | 0／1 |
| 全場城心受到衝車傷害 | 0 | 387.36 |
| 城心失守 | 105.88 秒 | 102.80 秒 |

兩車同時接令後分別繞過城心東北及東南側的地形，第 52.02 秒都已在陣形落點附近停止移動。兩組都在第 51.12 秒讀回尚未命中的半徑 3.3 格預警（依 elapsed 回推約第 51.03 秒開始，實裝延遲 2.4 秒），圈心依戰局不同。第 53.45 秒對照的 #133 死於範圍傷害，東翼組兩車皆活。再集火兩車均接受，#133 第 54.92 秒、#140 第 59.12 秒各自命中。兩組西南分隊都在第 58.83 秒首次命中衝車，第 80.43 秒擊破第一輛；東翼組的第二輛未及擊破，第三輛首次傷及城心在第 99.98 秒。對照重現零衝車承傷，東翼組未保住這項成果。未從這一次配對判定後段衝車路徑差異的根因。

**規格待決**　`SPEC_DECISION_REQUIRED`。實裝預警仍為 2.4 秒，正式 GDD §5.4 規定至少 3 秒。本輪保留既有警示、Boss、傷害與移動規則。警示時間來自遊戲事件，未補錄此幀畫面，未驗證真人反應、完整十波或實體 GPU。

**驗證**　Chromium 兩組無頁面錯誤。Node 定向 37 PASS／0 FAIL。歷史全量 31 FAIL 與先前戰役失敗原樣保留。兩組各修理 90 點，仍均未通關。[原始事件](result.json.gz)／[東翼地面命令](east-orders.png)／[東翼重新集火](east-resume.png)／[東翼結局](east.png)／[對照結局](control.png)／[定向回歸](node.tap.gz)／[重跑腳本](run.py)。

**下一步**　保留已驗證的第 45 秒集火與西南零承傷基準，用既有備戰期生產介面測試補一支支援部隊是否降低第 90 秒城心承傷。從原存檔實際資源、人口與可訓練兵種挑選單一增援，沿用現行成本與訓練時間。

# Wave 10 east-wing positioning after 45s focus

Both Chromium 154.0.8037.57 arms used the same native Wave 9 victory save, sealed build, Traditional Chinese HUD at 1440×900, Night Watch, southwest siege group, marks and repair policy. All four accepted the focus order at 45.02s. The east arm moved #133 and #140 east at 46.02s, then refocused them at 54.02s. The runner used native inputs and controlled time stepping and camera while validating the ground pick.

Both eastern mangonels accepted the move and reached the area via distinct routes around the core before 52.02s, then accepted renewed focus and hit at 54.92s and 59.12s. The 51.12s sample caught a 3.3-tile zone before impact, with a derived start near 51.03s and 2.4s implemented delay. The footprint center differed between arms. Control #133 died to the zone at 53.45s. Two east-arm units versus one control unit were still alive at 90s. By that common deadline, assigned boss damage was 843.60 versus 1052.40 while gross core HP loss was identical at 2257.72. Both southwest crews hit their first ram at 58.83s and killed it at 80.43s. Neither run killed the boss. Control killed two rams, took no ram damage and lost at 105.88s. East killed one ram, took 387.36 ram damage after the common deadline and lost at 102.80s. Both repaired 90 HP. The experiment does not establish the downstream cause of different ram pathing.

SPEC_DECISION_REQUIRED remains open for the 2.4s warning versus the formal GDD §5.4 minimum of 3s. Game rules were unchanged. Warning evidence is event telemetry; a screenshot of that warning frame and human timing were not verified. Chromium reported no page errors and all 37 targeted Node cases passed. Earlier whole-suite 31 failures and tactical failures remain archived. Fresh full-campaign and hardware GPU acceptance remain untested.

Next, retain the 45s control and southwest defense. Compare one supporting reinforcement trained through normal preparation controls using actual starting resources, capacity and train time, and measure gross core HP loss by 90s.
