# 馬扎爾軍事建築生命值一致性

## 繁體中文

續作第 26 件。依 GDD Issue #8，馬扎爾軍事建築生命值為基準的 85%。原版選取攻城數學等恩賜後，舊兵營錯升到 720 HP，新兵營為 612 HP。修正後建立與重算共用原有分類和倍率，兩者同為 612 HP。只修正符合已知舊版誤算的馬扎爾軍事建築存檔資料，保留當時的生命值比例。範例從 360／720 更正成 306／612。

Chromium 新舊版本對照重現上述數值。Node 定向及相關回歸共 16 項通過，包含民用建築與已受傷軍事建築。自然戰役與真人遊玩未驗證。

## English

Task 26. Under Issue #8, Magyar military buildings use 85% of base health. Siege Mathematics and other health recalculations previously increased existing barracks to 720 HP while newly built ones had 612 HP. Both paths now retain the established classification and multiplier, yielding 612 HP. Migration only adjusts known incorrect Magyar military building values, preserving the hit-point percentage. A 360/720 barracks becomes 306/612.

Matched Chromium fixtures reproduced the before and after values. Sixteen focused and related Node checks passed, including civilian buildings and pre-existing building damage. Natural campaigns and human play were not tested.
