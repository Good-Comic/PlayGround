# 薩拉森逾期貸款清償後恢復借貸

## 繁體中文

續作第 28 件。已依 GDD Issue #8 修正借貸資格：有未清償本金時暫停借款，還清 115 金後恢復原有每波 100 金貸款。舊存檔可能仍保存逾期旗標，借貸現在直接依未清本金判斷，避免永久禁貸。

Chromium 受控前後比較涵蓋首次借款、金額不足與清償。在清償波次，舊版餘額 25 金且無新貸，修正版餘額 125 金並有 100 金新本金。Node 16 項定向及相關檢查通過，其中包含逾期存檔續玩與其他文明。自然戰役與真人遊玩未驗證。

## English

Task 28. Per Issue #8, outstanding debt pauses borrowing, and full repayment of 115 gold restores eligibility for the existing 100-gold wave loan. Eligibility now follows the actual outstanding debt, including legacy saves that retain the historical default flag.

Matched Chromium fixtures covered the initial loan, insufficient gold and eventual repayment. At repayment, the baseline ended at 25 gold with no new debt. The candidate ended at 125 gold with 100 gold of new principal. Sixteen focused and related Node checks passed, including a saved default and another civilization. Natural campaigns and human play were not tested.
