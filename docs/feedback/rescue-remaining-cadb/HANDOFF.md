# 分批救援時顯示尚待接應的人數

## 繁體中文

續作第 33 件。只剩一個經濟人口時，救援仍允許先接走一名工人。舊版地圖仍顯示「+2」，面板只說人口已滿。修正後標記依序顯示「+2」、「+1」並在兩人獲救後消失，四語人口已滿文字保留實際救援進度。沿用原有探索成本與獎勵。

受控 Chromium 以原生「開始」進入，安排只剩一個人口名額並讓英雄抵達，舊版仍顯示「+2」，新版顯示「+1」與「已救援 1/2」。Node 37 項定向及相關回歸通過，包含分批、讀檔和完成。最初測試器缺少瀏覽器視窗尺寸，已補上並保留原始日誌。未驗證真人遊玩。

## English

Task 33. With one economic slot available, the rescue can take the first villager. The map formerly still showed +2 while the panel only reported capacity. It now shows +2, then +1, then removes the marker when both are rescued. Capacity messaging retains the rescue progress in all four locales. Existing exploration costs and rewards are retained.

The controlled Chromium comparison used the native Start button, one free slot and a hero arrival. The baseline showed +2. The candidate showed +1 and the localized 1/2 counter. Thirty-seven focused and related Node checks passed, including partial rescue, save restore and completion. The initial test harness lacked viewport dimensions, and its original log was retained. Human play was not tested.
