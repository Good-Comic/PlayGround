# 續玩入口的存檔預檢

## 繁體中文

第 5 件。從護衛候選 `8c9b46bf7ca0b4a6d44cd59c2e8fed4d2c023b44` 接續。基線只看版本、非空文明、非空地形與種子界線。已確認未知文明、未知地貌、不合格單位列表、損壞佇列仍顯示「繼續遊戲」。相容修正讓顯示與載入共用必要格式檢查，將既有合法恩賜候選驗證也納入，不會刪除存檔。

Chromium 使用同一合法原生存檔派生上述四種破損資料。舊版四種皆顯示入口，修正後四種皆隱藏、四份原始資料逐字保留。原來的合法種子 0 存檔可正常繼續。14 項資料入口判準與 53 項涉及護衛、NG+、軍務、戰術計畫及密集讀檔的 Node 回歸通過。測試原始 FAIL 保留。尚未驗證所有舊版本格式及逐幀讀檔等價。下一步回到玩家可操作的後續攻城，固定首兩輛的操作，檢查第三輛衝車與必要回防。

## English

Task 5. Continued from guard candidate `8c9b46bf7ca0b4a6d44cd59c2e8fed4d2c023b44`. The old menu checked version, seed bounds and nonempty civilization and biome IDs. Unknown civilization, unknown biome, a damaged unit list and a corrupt production queue still offered Continue. The same shape checks now gate the menu and loader, including the existing pending boon rules. Stored data is preserved.

Chromium derived all four corrupted samples from a native save. The baseline showed Continue for four of four. The candidate hid four of four, preserved the exact stored data and successfully loaded the original seed-zero run. Fourteen entry checks and 53 focused Node regressions passed. Original failures remain archived. This does not certify every historical format or frame-by-frame continuation. Next, return to active siege play, preserving the confirmed orders for the first two rams and testing the third and associated defense.
