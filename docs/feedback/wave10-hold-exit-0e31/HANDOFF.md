# 第 10 波以「固守」維持撤離後站位

**現有 HUD 可以讓主將留在圈外。兩組仍在同一秒失守。** 正式 GDD 的自動軍務規定明確移動與攻擊優先，完成後依玩家設定回守或待命。現行 `commandMove` 清除先前守護命令和暫時的 `hold` 旗標，但保留 `stance`。移動到點後可回到 `idle`。防禦姿態能自動接敵並追擊，固守姿態只取得已在攻擊射程內的目標，自動攻擊也不會追出射程。HUD 的「停止」會停止當前行為，但保留原姿態，不能單獨保證不追擊。姿態切換另有被動。這次驗證可單擊的「固守」。

從[原生存檔](../wave10-reserve-05bc/reserved-save.json.gz)在 Chromium 154 載入候選 `a6c31d8b9b49369fe616c0d4f4e56f411afcd860`。兩組使用相同恩賜、護衛城心、西南攔截、第 45 秒集火與修理條件。原視角第 43.62 秒看到預警，兩組都在第 44.02 秒選取主將 #19、第 44.42 秒右鍵到相同落點 (23.95, 18.25)。唯一額外操作是其中一組在兩者之間的第 44.22 秒點選「固守」。每次操作有獨立模擬時間戳；測試程式控制攝影機、模擬步進和落點查詢，真人完成三步所需時間未驗證。

| 實測 | 直接移動 | 先固守再移動 |
| --- | ---: | ---: |
| 第 45.92 秒距半徑 3.3 格的危險圈圓心 | 2.65 格 | 3.59 格 |
| 第 45.93 秒主將範圍傷害 | 100.20 | 0 |
| 主將結果 | 第 83.52 秒陣亡 | 終局仍存活 |
| 第 90 秒城心失血（未扣修理） | 3015.88 | 3004.44 |
| 第 90 秒城心受到的 Boss 普攻／範圍傷害 | 1453.92／475.20 | 1453.92／475.20 |
| 全場城心受到衝車傷害／擊破衝車 | 765／1 | 765／1 |
| 第 90 秒 Boss 失血 | 919.88 | 715.40 |
| 失守 | 94.60 秒 | 94.60 秒 |

兩組移動均接令，固守組也讀回 `stance=hold`。第 45.67 秒取樣時直接移動已進入攻擊，固守組留在落點；第 45.92 秒兩組 Boss 目標皆為城心 #1。固守組未受 Boss 範圍傷害，但兩組皆未擊破 Boss。既有做法可避免自動追擊折返；本次保住主將並未解除城心壓力，且在共同第 90 秒對 Boss 少造成 204.48 傷害。

定向 Node 35 PASS／0 FAIL，Chromium 無頁面錯誤。無正式遊戲規則、AI 或數值變更。歷史戰役 FAIL 及全量 31 FAIL 保留。真人、其他種子、完整十波與實體 GPU 未驗證。現行 2.4 秒對正式 GDD 至少 3 秒仍為 `SPEC_DECISION_REQUIRED`。[事件與路徑](result.json.gz)／[預警](move-only-warning.png)／[直接移動](move-only-order.png)／[固守後移動](hold-move-order.png)／[結局](hold-move.png)／[定向 TAP](node.tap.gz)／[重跑腳本](pair.py)。

**下一步**　若再測主將用途，先用已封存的護衛城心零衝車承傷對照，挑一個能保留有效輸出且不離開西南防線配置的既有操作。固守已驗證能維持安全站位，無須重跑相同撤離條件。

# Wave 10 exit using the existing Hold stance

The formal GDD gives explicit move and attack orders priority, then defers to the player's posture. `commandMove` clears tactical guard and the transient `hold` flag while retaining `stance`. A defensive unit can reacquire and pursue after reaching the destination. Hold restricts acquisition to actual attack range and prevents automatic pursuit outside it. Stop clears the current command while leaving the underlying stance, so it does not independently suppress later pursuit. Passive also exists. This run tested the one-click Hold command.

Both Chromium 154 arms used the same native save, candidate, boon, core guard, southwest line, 45s focus and repair conditions. The same hero selection at 44.02s and right-click at 44.42s followed the on-screen warning at 43.62s. The only extra input was Hold at 44.22s. Both moves used (23.95, 18.25). Inputs had separate simulation timestamps. The script stepped simulation, positioned the camera and checked destinations; human timing was not validated.

Both movement orders were accepted. The Hold stance persisted after the move. At 45.92s the direct-move hero was back inside at 2.65 tiles while the held hero remained outside at 3.59 tiles. The boss still targeted the core. The direct mover took 100.20 at 45.93s and died at 83.52s. The held commander took no boss zone damage and survived to defeat. By 90s, core gross loss was 3015.88 versus 3004.44; boss melee and zone contributions were 1453.92 and 475.20 in both arms. Both received 765 lifetime ram damage, killed one ram and lost at 94.60s. Boss damage by 90s declined from 919.88 to 715.40, with no boss kill.

Targeted Node was 35 pass and zero fail, with zero Chromium page errors. Game code, movement and AI rules, timing and balance were not changed. Historical failures remain. Human, other seeds, fresh full campaign and hardware GPU are untested. The existing 2.4s warning versus the GDD's minimum of 3s remains SPEC_DECISION_REQUIRED.

If continuing commander counterplay, start from the archived zero-ram-damage defense and compare a single existing action that preserves effective offense and that defense. The same exit-and-hold conditions need no rerun.
