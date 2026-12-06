# 戰時輪替四語卡面與實際折扣

## 繁體中文

續作目標第 13 件。玩家選擇「保留目前折扣，同步更新卡面」，已解決前輪 `SPEC_DECISION_REQUIRED`。現有步兵 +12% HP 及訓練資源成本乘 0.9 的效果照舊；四語說明改為訓練成本而非只寫食物。未領卡的存檔讀回時呈現新文字；已領卡的正常存檔沿用先前效果。

條頓受控 Node 測試確認長槍兵同時少付食物與木材，精銳衛兵同時少付食物與黃金，騎兵、投石車價格維持。四語 Chromium 以同一原生恩賜存檔讀回、查看與領取，全部顯示對應文字，領取後同一長槍兵在已有效果加乘下仍需 28 食、12 木。原始文字測試失敗及候選結果均保留。下一件工作回到第 5 波戰鬥命令與威脅，避免反覆測同張卡。

## English

Current goal task 13. The user chose to keep the existing discount and update the card copy. This resolves the prior SPEC_DECISION_REQUIRED item. The existing 12% infantry health bonus and 0.9 training-cost multiplier still apply. Localized descriptions now cover training cost. An unclaimed card in a native save shows the new text; claimed effects follow existing save data.

A Teuton Node fixture showed that spearmen spend less food and wood, and elite guards spend less food and gold. Cavalry and mangonel costs are preserved. Chromium used the same native boon checkpoint in all four locales, displayed the corrected card and claimed it. After applicable existing modifiers the same spearman still costs 28 food and 12 wood. Original text failure and candidate outcomes are archived. The next work returns to the first actionable Wave 5 threat.
