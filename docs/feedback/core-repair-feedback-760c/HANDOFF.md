# 城心維修顯示木材缺口與再次可用時間

## 繁體中文

續作第 43 件。城心維修按鈕在木材不足時直接顯示缺口，剩餘冷卻以可讀的亞秒數字顯示；說明保留該次維修量和費用。四語同步，不改維修規則、扣款與補量。

受控 Chromium 用原生滑鼠選城心，只有 1 木、需要 3 木時，舊版顯示「3木」，新版顯示「缺 2 木」。資源恢復後真實按下維修，前後都扣 3 木並補 30 HP。經過 0.4 秒後，冷卻由舊版「1s」改為實際剩餘「0.6s」。Node 50 項相關回歸通過，保留畫面欄位的原始讀值。

## English

Task 43. The core repair control shows the wood shortage and the remaining cooldown with sub-second precision. The description retains the repair amount and price. All four locales are covered without changing repair eligibility, charges or healing.

In matched Chromium runs with native core selection, one wood was available and three were needed. The old label showed the total cost, while the new label showed that two wood were missing. After providing wood, clicking repaired 30 HP at a cost of three wood in both builds. At 0.4 seconds after the action, the actual 0.6-second remaining cooldown replaced the prior 1-second label. Fifty related Node tests passed. Raw browser field values are archived.
