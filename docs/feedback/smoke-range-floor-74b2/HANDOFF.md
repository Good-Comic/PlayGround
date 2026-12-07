# 煙幕不會反向增加近戰射程

## 繁體中文

本輪第 5 件，累計第 54 件。Issue #8 將煙幕設為射程減益。原先減益下限會把原射程低於兩格的單位反向拉到兩格。新版只讓原本超過兩格的射程下降，下降後仍以兩格為底線。煙幕外、傷害和目標選擇依原有規則。

Chromium 的兩版均接受原生集火。距離 1.7 格時，舊版刀盾兵立即扣敵人 2 HP；新版第一幀無損傷，需實際接近。弓兵在兩版煙幕內皆維持減為 4 格。43 項 Node 相關檢查通過。自然全波未驗證。

## English

Current batch task 5, cumulative 54. Issue #8 defines smoke as a range penalty. The old floor raised units with shorter ranges to two tiles. Only ranges above two are now reduced, with a floor of two. Existing behavior outside smoke, damage and targeting policy are retained.

Both Chromium builds accepted native focus at a distance of 1.7 tiles. The baseline melee attacker immediately dealt two HP. The candidate dealt none on the first frame and must approach. Archer range inside smoke remained four in both builds. Forty-three related Node checks passed. A natural full wave was not tested.
