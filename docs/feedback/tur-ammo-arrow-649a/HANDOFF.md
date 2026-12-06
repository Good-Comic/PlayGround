# 土耳其步弓的射擊間隔與舊存檔

## 繁體中文

續作第 25 件。GDD Issue #8 的未付彈藥費懲罰只適用火藥裝填。原程式誤以遠程兵種家族 R 當條件，舊存檔缺少繳費欄位時，土耳其步弓的冷卻由 1.8 秒變為 2.07 秒。已移除這個錯誤的條件與懲罰。保留存檔格式；目前候選沒有可供驗證的火藥兵種與彈藥補給流程，這部分仍未完成。

Chromium 使用相同版本格式的舊存檔受控重現，前後各發射一支箭，修正後維持 1.8 秒。Node 檢查缺少欄位與明確未支付，以及存檔、文明和遠程恩賜回歸，共 15 項通過。自然戰役及真人遊玩未驗證。

## English

Task 25. Issue #8 limits the ammunition reload penalty to gunpowder. The candidate incorrectly applied it to archers whose legacy saves omitted the ammunition flag, increasing cooldown from 1.8 to 2.07 seconds. Removed the incorrect ranged-family check and preserved the snapshot format. Gunpowder units and their ammunition supply flow remain unverified and are outside this repair.

Matched Chromium legacy-save fixtures each fired one arrow, with a 1.8-second cooldown on the candidate. Fifteen focused and related Node checks passed. Natural campaigns and human play were not tested.
