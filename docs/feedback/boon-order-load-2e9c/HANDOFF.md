# 恩賜歷程的讀檔順序

讀檔按存檔中的已領取卡片順序顯示，略過無效或重複 ID。修正不重新套用卡牌效果，不改未領取候選及重抽。若舊存檔早已被舊版重排，無法重建當初取得順序。

Chromium 載入同一份第 7 波原生結算。原本偏折盾錯列第三，修正後恢復為快照的第六張，整個列表逐項一致。Node 17 項 PASS。本輪第 24 項。

# Owned boon order on Continue

Continue restores owned cards in the saved order while ignoring invalid or duplicate IDs. It does not reapply effects or alter offers and rerolls. A save created after an older client already reordered its cards cannot reconstruct the earlier order.

In Chromium, the same native Wave 7 save previously displayed Deflecting Shields third; it now appears sixth, matching every position in the source snapshot. Seventeen targeted Node tests passed. This is task 24.
