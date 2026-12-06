# 馬扎爾輕騎的折扣與偵查範圍

## 繁體中文

續作第 48 件。依 Issue #8 的馬扎爾規格，成本八折與視野 +2 屬於輕騎。修正前，弓騎兵與同類騎兵也受加成。修正後，地圖視野和自動索敵共用輕騎視野基準；弓騎恢復原價與原視野。

Chromium 原生馬廄操作驗證弓騎前後皆能訓練。費用由 28 食／20 木／32 金回到 35 食／25 木／40 金；輕騎維持 52 食／16 金。距離約 9 格的敵人，前版兩種騎兵都能看見，新版只有輕騎能看見。Node 共 48 項定向與相關回歸通過，含自動索敵與原有美術。自然戰役未驗證。

## English

Task 48. Issue #8 grants a 20% cost discount and +2 sight to Magyar light cavalry. The candidate previously extended those bonuses to mounted archers and other cavalry. Map sight and automatic acquisition now share the light-cavalry scope. Horse archers retain their regular price and vision.

Native stable input in Chromium verified that horse archers still train. Their price returned from 28 food / 20 wood / 32 gold to 35 food / 25 wood / 40 gold. Light cavalry remained at 52 food / 16 gold. Previously both riders saw the enemy about nine cells away; now only the scout does. Forty-eight targeted and related Node checks passed, including automatic acquisition and existing art. A full natural campaign was not tested.
