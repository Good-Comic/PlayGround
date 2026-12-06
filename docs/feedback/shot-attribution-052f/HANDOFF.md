# 集火戰果只歸因於帶有對應指令的彈道

## 繁體中文

續作第 36 件。原版以命中當下的單位指令歸因。先自動射出的箭若在玩家補下集火命令後才命中，仍會被顯示為該集火選兵的戰果。修正後，彈道發射時記錄集火或護衛狀態，命中時對照目前有效指令與可見目標。存檔保留新欄位，舊存檔中發射來源無法查證的彈道仍造成實際傷害。

Chromium 四組受控案例皆以原生右鍵下令，命令皆接受，每箭均實扣 1 HP。舊版兩個發射順序都顯示命中；修正版只為命令後發射的箭顯示命中。Node 共 47 項定向及相關回歸通過，含新版存檔的飛行中箭矢與護衛擊殺。測試器的初次誤判與原始失敗都保留。

## English

Task 36. Previously, hit attribution used only the order at impact. An automatic arrow already in flight could be presented as the result of a focus order issued later. Projectiles now record focus or guard intent at launch and check it against a valid current order and visible target at impact. Saves preserve the new field. Projectiles with unknown launch intent in older saves still deal damage.

Four controlled Chromium scenarios used native right-click focus. Every order was accepted and every arrow dealt 1 HP. The baseline showed a result for both launch orders. The candidate showed a result only when the shot followed the order. Forty-seven focused and related Node checks passed, including in-flight save restore and guard kills. Preliminary harness errors and the original failure were preserved.
