# 標記按鈕即時顯示下一個目標

## 繁體中文

續作第 45 件。依第 5 波證據，英雄原地按 Q 可能標記近處雜兵，玩家原先只看見「可施放」。既有 HUD 在標記可用時改顯示當下將被標記的可見敵軍名稱，對應實際技能使用的索敵函式。冷卻、無目標及護盾提示沿用原行為。沒有增加按鈕或改動索敵優先級。

1280×720 Chromium 受控場景將刀盾兵從最近位置移開，提示由「Q · 刀盾兵」更新為首領名稱，按 Q 後該首領獲 6 秒標記。舊版在相同兩狀態均只顯示「可施放」。Node 33 項定向及相關回歸通過。局部證據驗證標記命中對象，未量測完整戰役通關。

## English

Task 45. Wave 5 evidence showed that Q can mark a nearby regular enemy while the button only reports that the ability is ready. The existing HUD now names the currently visible target when Mark is ready, using the same lookup as the ability. Cooldown, no-target and Aegis messaging retain their existing behavior. No control or targeting priority was added.

The controlled 1280×720 Chromium fixture moved the nearest infantry farther away. The label changed from the infantry to the Boss, and native Q applied a six-second mark to the Boss. The baseline showed only ready in both states. Thirty-three focused and related Node checks passed. The fixture validates the marked target and does not measure natural campaign completion.
