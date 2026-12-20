# 啟動時存檔分類

基底 680feb8bd763f741b1112657cc7b505b54b57a96。沿用 C821、A93E 的基本結構檢查與四語訊息。原候選不支援待選，現行分支能還原，因此以實際選項驗證分類。未知卡牌列為不支援，缺漏、重複、已領取或格式錯誤列為損毀。未知文明或地貌沿用 B4C7 的讀檔失敗流程。未移植覆寫政策，未變更儲存鍵或格式。

以 git show ad4badc2:docs/feedback/wave10-farwatch-split-e23f/wave9-native-end.json.gz 取得原檔副本。browser.py 參數為站台、該副本、輸出目錄。修改前截斷副本的繼續按鈕與提示皆隱藏，見 before.txt。修改後 Chromium 1280×720 四語提示可見，空選項拒絕，完整檔可繼續，三張牌順序與原始字串不變。詳見 after.txt 與 damaged.png。

check.mjs 參數為第九波副本及 docs/feedback/wave10-save-a61d/battle.json.gz。依 A93E 已有清單僅加驗 10ec9278 的第一、二、六波待選副本。本版皆能還原選牌與順序。隔離注入不代表已核准跨版本搬移或完整戰況相容。另執行 tests/boon-restore.test.mjs、bb2ab3ff 的 docs/feedback/natural-7de4/compile.mjs 及資源校驗。未重跑戰役。
