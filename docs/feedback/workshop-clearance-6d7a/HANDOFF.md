# 工坊部署空間提示

- 英雄已抵達且可以付費，但工坊找不到既有合法落點時，明確提示玩家讓出空地。沿用原有攻城器選擇、借用時間、費用與落點規則。
- Chromium 實際點擊借用衝車。受阻時兩版均保留 180 木與借用機會。修正後顯示補救動作，讓出空間再點擊才扣 80 木並部署。瀏覽器只驗證英文，四語字串已加入。
- Node 24 項 PASS。保留舊版未提示的 FAIL 與單獨啟動缺 window 的既有測試包裝錯誤。
- 本輪第 11 項。

# Workshop deployment clearance

When an affordable siege loan cannot deploy, the workshop asks players to clear nearby ground before trying again. The loan rules are unchanged. Chromium clicked the actual ram button: both builds kept 180 wood and the available loan while blocked. Only the patched build showed the remedy. Clearing space and clicking again deployed the ram for 80 wood. The Chromium comparison ran in English. There were 24 passing targeted checks with the existing test bootstrap.
