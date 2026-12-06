# 第二輛衝車的分兵配對驗證

## 繁體中文

**範圍。** 已核對遠端候選 `acab83ca20a34908f2f53d3e541db7c4700aba4f`、Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d`、GDD Issue #8 與 CAS。任務 `RAM-SPLIT-EVIDENCE-17E9` 由 v534 獨立認領。完整 HUD、尋路和戰鬥程式沿用候選。四組場次共完成 **4 件戰術比較任務**，共檢查 24 項判準，18 PASS、3 CONTROL、3 FAIL，均保留原始事件。這些是四種實際玩家操作配置各六項獨立判準。

**過程。** Chromium 重播既有第 4 波。護衛擊破原目標 128 並透過原生存讀恢復後，在模擬秒 444.7168 以原生介面再存一個配對起點。四組隔離分頁均讀同一份原生檔，SHA-256 `bf1c56df685c793fb9485f2d45f67ac774bbe40bb93ee2f9ccb3e7846d9b75b8`。初始城心生命 2955.582、已可見的敵方衝車 127 生命 246，且它正朝城心下令。用原生滑鼠與 Shift 選取，右鍵指定衝車，固定 60 Hz 各續玩 30 模擬秒。整段記錄實扣生命、來源 ID、命中時間和致命一擊。無頁面錯誤。

| 工作編號 | 玩家操作 | 調度部隊對目標命中／傷害 | 衝車 127 | 城心失血／相對固守 |
| --- | --- | ---: | --- | ---: |
| 01–06 | 保留城心護衛 | ─ | 存活，103 HP | 1352.405／基準 |
| 07–12 | 只派投石車 131 | 6／108 | 473.183 秒由弓兵 17 擊破 | 1295.500／少 56.905 |
| 13–18 | 投石車與護衛 70 | 24／126 | 473.683 秒由長槍兵 72 擊破 | 1356.100／多 3.695 |
| 19–24 | 投石車與護衛 16、24、70 | 59／161 | 473.683 秒由長槍兵 72 擊破 | 1363.420／多 11.015 |

更正：每組算一件任務；下列 24 項僅為驗收判準。每組順序是場景配對、輸入與接受、護衛分工、有效傷害、解除指定威脅、城心代價。控制組無人工輸入、無人工輸入的直接傷害、城心基準共 3 CONTROL。未解除目標的固守，以及兩組多派護衛造成較大城心損失，列為 3 FAIL。三組出擊全部擊破 127，但衝車 135、150、151 仍存活。分析器用所有實扣事件核對兩組生命差額，並分開計算人工調度部隊的傷害與其他部隊最後一擊。[24 項過程、判定與改善措施](evaluation.json) · [投石車單獨出擊畫面](siege-only.png)

**改善措施。** 這個場景優先讓投石車獨立成反攻隊，保留三名護衛，再核對指定衝車是否真的倒下及城心是否持續掉血。以既有編隊與集火功能即可執行。下一個有價值的對照是固定反攻編制，改變出手時機，核對能否提早解除第二道威脅。這是單一存檔、單一 30 秒窗口，未驗證整波守城、自然十波、真人趣味或任何全局最優策略。本輪未發現可歸因於程式的缺陷，提交測試工具與證據。125 項 Node 定向回歸通過，驗證失敗依原樣保留。

## English

**Scope.** Verified candidate `acab83ca20a34908f2f53d3e541db7c4700aba4f`, Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d`, GDD Issue #8 and CAS. The independent `RAM-SPLIT-EVIDENCE-17E9` claim used v534. HUD, movement, and combat retain the candidate implementation. The four actual strategy scenarios count as **four tasks**, with 24 evaluation criteria in total. Outcomes were 18 PASS, 3 CONTROL and 3 FAIL, with raw events retained.

**Process.** Chromium resumed the existing natural Wave 4 combat, killed ram 128, restored the guard orders and saved again at 444.7168 using the game UI. Four isolated browser contexts used that same native save, SHA-256 `bf1c56df685c793fb9485f2d45f67ac774bbe40bb93ee2f9ccb3e7846d9b75b8`. The core started at 2955.582 HP, and visible ram 127 started at 246 HP with the core as its target. Native mouse and Shift selection followed by right-click issued orders. Each variant ran 30 simulation seconds at 60 Hz. Actual HP loss, source ID, timestamp and lethal attribution were recorded. There were no page errors.

| Items | Player action | Directed hits / damage | Ram 127 outcome | Core loss / vs control |
| --- | --- | ---: | --- | ---: |
| 01–06 | Hold existing guards | — | Alive at 103 HP | 1352.405 / control |
| 07–12 | Mangonel 131 only | 6 / 108 | Archer 17 killed it at 473.183 | 1295.500 / 56.905 less |
| 13–18 | Mangonel and guard 70 | 24 / 126 | Spearman 72 killed it at 473.683 | 1356.100 / 3.695 more |
| 19–24 | Mangonel and all three guards | 59 / 161 | Spearman 72 killed it at 473.683 | 1363.420 / 11.015 more |

The six criteria per scenario are paired starting state, input and acceptance, guard assignment, effective damage, specified threat removal and cost to the core. The no-command input, direct commanded damage and baseline core comparison are CONTROL. The hold formation did not kill the target, and both reinforcement formations increased core damage, accounting for the three FAIL results. Rams 135, 150 and 151 survived every focused counterattack. The analyzer checks recorded impacts against net HP loss and distinguishes directed hits from the final blow by another unit. [Evaluation ledger](evaluation.json) · [Mangonel-only screenshot](siege-only.png)

**Improvement.** At this checkpoint, assign the mangonel to a separate counterattack group, keep the three guards in position, and verify both the ram kill and ongoing core damage using existing controls. A useful follow-up holds that composition constant and compares command timing. This is one saved run and a 30-second window. It does not establish whole-wave defense, ten-wave natural completion, human enjoyment or a globally optimal strategy. No game-code defect was established. This slice delivers test tooling and evidence. All 125 targeted Node regressions passed. Failed outcomes are retained.
