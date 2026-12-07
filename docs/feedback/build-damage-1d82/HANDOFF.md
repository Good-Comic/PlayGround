# 施工不再抹除敵軍造成的傷害

## 繁體中文

本輪第 2 件，累計第 51 件。施工現在只增加進度新增的生命值。受傷房屋完工後保留傷害，無工人施工的地基維持目前生命值。估算沿用原版地基起始生命與原本完工生命上限。

Chromium 中同一擊扣除 18.4 HP。原版閒置一秒便自行回復 15 HP，完工清空剩餘損失。新版閒置無回復，完工仍少 18.4 HP。Node 16 項相關回歸通過，含受傷地基讀檔、建造、修理、巡防車和馬扎爾建築。局部測試並未證明自然防守難度。

## English

Current batch task 2, cumulative 51. Construction now grants only the health earned by the added progress. Damage persists after completion. Unattended foundations retain their current health. Initial health and final maximum stay the same.

An identical Chromium strike deducted 18.4 HP. The baseline recovered 15 while idle for one second and erased the surviving damage on completion. The candidate recovered none while idle and remained 18.4 HP below its final maximum. Sixteen related Node checks passed, covering saved foundations, construction, repairs, Korean cart completion and Magyar building health. Natural defense balance was not measured.
