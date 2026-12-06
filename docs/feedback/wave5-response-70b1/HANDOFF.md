# 第 5 波應對城心實際受傷

## 繁體中文

續作第 14–17 件，基底 `bf3f7da797e300a5d9cd9faa4001d3e66cba7abb`，CAS v552。沿用同一原生第 4 波恩賜檔，在 Chromium 全部選撤退旗、正常補一名長槍兵，進入第 5 波。旗啟用時四組同時達到 1439.137 HP。HUD 確認仍活的弓兵 163剛對城心造成 3.18 HP，之後以原生操作比較 30 模擬秒。

| 件次 | 決策 | 觀察結果 |
| --- | --- | --- |
| 14 | 維持原分工 | 城心承傷 1249.56、剩 189.577；弓兵活著。 |
| 15 | 選投石車後從 HUD 查看並反擊 | 命令接受，投石車於 3.983 秒完成致命一擊，城心承傷 790.68、剩 648.457。 |
| 16 | 原生修理城心 | 實付 3 木、補 30 HP，城心承傷仍為 1249.56，剩 219.577。 |
| 17 | 原生神佑 | 命令接受，城心承傷 1211.4、剩 227.737，弓兵活著。 |

就此 30 秒窗口，反擊組較對照少承傷 458.88。這是整體交戰分支差異，不能把差額全算成弓兵單獨的輸出。所有組別仍在第 5 波。36 項定向回歸 PASS、零頁面錯誤，未改遊戲規則。下一步從同檔延伸已實證的投石反擊，確認第 5 波是否能到 Boss 或恩賜。

## English

Current goal tasks 14–17. Base `bf3f7da797e300a5d9cd9faa4001d3e66cba7abb`, CAS v552. Each Chromium variant selected Retreat Standard from the same native boon save, paid for one spearman and entered Wave 5. The trigger was the once-per-run heal, with all variants at 1439.137 core HP. The in-game HUD identified living archer 163's 3.18 HP hit. Each decision was measured over the next 30 simulation seconds.

| Item | Decision | Result |
| --- | --- | --- |
| 14 | Keep assignments | 1249.56 damage, 189.577 core HP, archer survives. |
| 15 | Use the HUD View and Counterattack with the mangonel | Accepted. Mangonel lethally hits at 3.983 seconds. 790.68 damage, 648.457 core HP. |
| 16 | Native core repair | Paid 3 wood for 30 HP. 1249.56 damage, 219.577 core HP. |
| 17 | Native Aegis | Accepted. 1211.4 damage, 227.737 core HP, archer survives. |

The counterattack reduced total observed core damage by 458.88 against its matched control. That is a different combat trajectory, not an estimate of the archer's standalone damage. All variants remained in Wave 5. There were 36 focused regression passes, no page errors and no rule changes. Next, extend the verified counterattack to determine whether the same save can reach the Wave 5 Boss or boon phase.
