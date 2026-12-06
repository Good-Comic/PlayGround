# 護衛讀檔後的回防與攔截

## 繁體中文

基底 `28bdf59e4a344a03cba0d7b8d40d4a7b00f43df4`。核對 Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d`、Issue #8、CAS 與前輪交接。首次 CAS 認領因既有護衛回饋工作仍為 IN_PROGRESS 被自動審查拒絕。核對 Owner 遠端 `2d226a694c40b42af1210703720c28b113a0ab2d` 的交接，確認其任務為無效目標、混選提示與音效。另行認領獨立的唯讀封存重播證據任務，不動遊戲程式或其他分支。

Chromium 重用封存第 4 波戰鬥（原壓縮檔 SHA-256 `77691c0d04f6f35d75ffdf076c55f1a23aa219415fc28d0912fd24f69b935e17`）。以 Shift 選取 16、24、70，右鍵集火衝車 128。三人接受命令、造成傷害，衝車於 444.7001 模擬秒被擊破。以遊戲選單存檔、重新載入並繼續後，3／3 恢復城心 1 的護衛命令。以固定 60 Hz 執行後續 20 模擬秒，每步累計路程與命中、每 0.25 秒留存世界座標。三人先移動，約 0.27 秒後在既有護衛命令下分別接敵。

| 單位 | 實際移動格數 | 離城心中心最近 | 有效命中／傷害 | 接敵 |
| --- | ---: | ---: | ---: | --- |
| 16 | 1.96 | 4.17 | 13／15.6 | 116、127 |
| 24 | 0.52 | 6.03 | 11／11.0 | 127 |
| 70 | 7.40 | 4.07 | 10／12.6 | 116、127 |

護衛半徑 3.8284 格，三人均未進入，且保持護衛指令、無尋路失敗碼。接敵與傷害共 34 次／39.2 點，未擊破這兩名敵軍。城心由 2955.582 降至 2110.262，本次是觀察值，沒有反事實減傷結論。程式在確認進入防區前就會按原規則掃描並接敵，與現場觀察一致，未發現需要修改的缺陷。[自然戰鬥 20 秒末畫面](natural-20s.png)

既有單一敵軍場景 Chromium 正向對照通過：擊破後護衛走到距中心 3.80 格。在同一受控場景再做 Node 擊破當步存讀，距中心 8.84 格的護衛於 2.40 秒後抵達 3.80 格。定向 Node 回歸 92 PASS／0 FAIL。未驗證整波減傷、真人趣味或新開局完整十波。依續作排序，下一個合法證據工作可驗證同波次第二道防線是否能透過玩家再分兵解除剩餘衝車威脅，需避開現有 Owner。

## English

Base `28bdf59e4a344a03cba0d7b8d40d4a7b00f43df4`. Verified Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d`, Issue #8, CAS and the previous handoff. Automatic review initially rejected the claim because guard feedback remains in progress. The separate owner's handoff at `2d226a694c40b42af1210703720c28b113a0ab2d` covers invalid targeting, mixed selections and cues. The confirmed new claim is for read-only archived replay evidence. Game source and other branches are untouched.

Chromium reused the archived natural Wave 4 combat save with compressed SHA-256 `77691c0d04f6f35d75ffdf076c55f1a23aa219415fc28d0912fd24f69b935e17`. Native Shift-click selected guards 16, 24 and 70, and a right-click sent focus fire against ram 128. Each accepted and inflicted damage. The ram died at simulation time 444.7001. Native save, reload and Continue restored all three core guard orders. In the following 20 simulation seconds at 60 Hz, travel and impacts were sampled every step, with world coordinates retained every 0.25 seconds. Each guard began moving and intercepted under the existing order about 0.27 seconds later.

| Unit | Distance traveled | Closest to core center | Hits / damage | Enemies engaged |
| --- | ---: | ---: | ---: | --- |
| 16 | 1.96 | 4.17 | 13 / 15.6 | 116, 127 |
| 24 | 0.52 | 6.03 | 11 / 11.0 | 127 |
| 70 | 7.40 | 4.07 | 10 / 12.6 | 116, 127 |

No guard crossed the 3.8284 radius. All retained their orders, with no path-failure code. They recorded 34 effective hits for 39.2 damage without defeating either enemy. Core HP changed from 2955.582 to 2110.262. This observation does not establish counterfactual damage reduction. Guard scans can acquire an enemy before physical arrival under the existing rules. The trace matched that behavior and did not establish a defect. [Battle at the end of the 20-second window](natural-20s.png)

The existing one-enemy Chromium control reached 3.80 tiles after the kill. A bounded Node check using the same controlled scene saved on the lethal step and reloaded. The guard traveled from 8.84 tiles out to 3.80 tiles within 2.40 seconds. Focused Node regression recorded 92 PASS and 0 FAIL. Wave-wide damage reduction, human enjoyment and a fresh ten-wave campaign were not tested. The next potential evidence slice is a player split to stop the remaining ram in the same wave, subject to ownership.
