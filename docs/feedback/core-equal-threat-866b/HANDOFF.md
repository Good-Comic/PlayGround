# 城心同額受傷時保留可分辨的來源

## 繁體中文

續作第 44 件。兩筆城心實損數字相同，但可見來源不同時，原版合併顯示，玩家無法直接對先前攻擊者發出反擊。原有最近與最大一擊兩列現在保留不同的可見來源；同來源重複數字仍合併。迷霧、事件有效性與人工選兵規則沿用。

受控 Chromium 讓衝車及刀盾兵各扣城心 32 HP，原版只顯示最後一筆刀盾兵；修正版並列兩個來源。玩家透過原生「查看」及「反擊」將弓兵指向先前的衝車，造成 1 點有效傷害，未擊破。Node 103 項定向及相關回歸通過。局部測試證實可指定不同威脅，未量測自然防守承傷。

## English

Task 44. Equal core damage from different visible sources was collapsed into one row, preventing direct retaliation against the earlier attacker. The existing latest-hit and largest-hit rows now keep distinct actionable visible sources. Duplicate values from the same source are still collapsed. Existing visibility, event validity and manual selection rules are retained.

In controlled Chromium, a ram and infantry each dealt 32 core HP. The baseline only showed the latest infantry. The candidate displayed both. Native View and Attack controls directed an archer to the earlier ram, resulting in one HP of verified damage without a kill. One hundred and three targeted and related Node checks passed. Natural defensive damage was not measured.
