# 維京漁棚的生產上限

## 繁體中文

續作第 24 件。GDD Issue #8 規定每座維京漁棚每秒產出 0.5 食物，最多四座。修正前，第五座存在時全部停產，連未完工的第五座也會造成停產。修正後依既有建築順序使用最前四座存活且完工的己方漁棚，失去一座時順延，讓額外建築可作為備援。

同種子 Chromium 受控場景，五座在前版十個模擬秒共產出 0 食物，修正後產出 20。摧毀其中一座後五座降為四座，仍產出 20。Node 定向與相關回歸共 11 項通過，包含施工中的漁棚及其他文明原有近水限制。自然戰役與真人遊玩未驗證。

## English

Task 24. Issue #8 permits four Viking fishing huts to produce 0.5 food per second each. The fifth hut, including an unfinished one, previously halted all fishing. The first four completed, living allied huts in existing building order now produce, with later huts available to substitute after a loss.

In a matched controlled Chromium fixture, five huts produced zero food per ten simulation seconds before and 20 after. Removing one preserves a total of 20. Eleven focused and related Node checks passed, covering construction and ordinary civilizations' water requirement. Natural campaigns and human play were not tested.
