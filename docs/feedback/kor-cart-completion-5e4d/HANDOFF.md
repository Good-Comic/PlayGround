# 高麗巡防車在第三座塔完工時派出

## 繁體中文

續作第 27 件。高麗依每三座存活且完工的己方塔派一台巡防車，沿用最多四台的既有上限。舊版放下第三座塔基就派車；修正後等到第三座完工。若車輛未能生成，不會消耗名額。舊存檔內已派出的車保留，完成對應塔時不會重複派出。本切片處理派出時機，GDD 所列戰損重建冷卻仍未實作。

Chromium 受控前後對照在放置兩座塔基、完成第二座及第三座時，巡防車數由 1／1／1 改為 0／0／1。Node 定向及相關回歸共 16 項通過，包含存檔恢復與四台上限。自然戰役與真人遊玩未驗證。

## English

Task 27. Korea receives one cart for every three living and completed allied towers, subject to the existing cap of four. Placing the third foundation no longer awards the cart before completion. An unsuccessful spawn does not consume the slot. Existing carts in older saves remain, without a duplicate when the associated tower finishes. This addresses initial deployment timing. The GDD replacement cooldown after losing a cart remains unimplemented.

In matched controlled Chromium scenarios, cart counts after both foundations were placed and after the second and third towers finished changed from 1/1/1 to 0/0/1. Sixteen focused and related Node checks passed, including save restore and the four-cart cap. Natural campaigns and human play were not tested.
