# 全軍護城對齊敵人攻擊城心的射程

## 繁體中文

續作第 35 件。原版全軍護城用近接尋路的 0.1 格餘裕篩選敵人，會漏判已能直接打到城心的射程邊緣敵軍。現在援護捷徑沿用敵軍攻擊建築的實際判定，保留可見性、攻擊對象、敵軍狀態及既有威脅排序。

Chromium 受控案例中，敵步兵在 1 格射程的 0.95 格處實扣城心 3.2 HP。舊版按鈕送出護衛，修正版接受對真正攻擊者的集火。後續投石車前後均曾造成 34 點傷害，觀察窗內都未擊殺，不能據此宣稱提高傷害或解除威脅。Node 共 60 項定向與相關回歸通過。原始失敗與最初測試器方法名錯誤均保留。

## English

Task 35. Army-wide defense used the 0.1-cell movement approach margin to identify attackers, omitting foes already able to damage the core at the edge of their real range. The shortcut now matches the enemy building-attack range, retaining visibility, target, attack state and existing ordering.

In the controlled Chromium scenario, infantry at 0.95 cells of a 1-cell attack range dealt 3.2 core damage. The baseline button issued guard; the candidate accepted focus against the actual attacker. A mangonel subsequently dealt 34 damage in both runs without a kill. This proves correct assignment, with no demonstrated damage or threat-removal improvement in the observation window. Sixty focused and related Node checks passed. The original regression failure and the preliminary harness method-name error are retained.
