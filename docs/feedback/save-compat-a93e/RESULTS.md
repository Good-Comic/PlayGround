# 歷史 v1 存檔相容性

基底 30aa34b6cf7329d6fbf518ed74defc25d8086c38。最初 52eb7f15 與本分支均禁止選恩賜時手動存檔。另一測試分支 10ec9278f6528a2e6786243015de8e5178fd0a93 允許此操作，還原時會重新顯示原選項。它使用 riftwatch.playtest.v227.run.v1，本版使用 riftwatch.run.v1。僅在隔離副本驗證跨版資料，不讀取或搬移玩家其他儲存區。

- before.txt 保留三份恩賜檔誤判 FAIL。原測試版 Game.restore 成功還原第一、二、六波的待選恩賜及順序。本版無法恢復選擇，改為 unsupported，繼續阻止直接載入、未確認覆蓋及跳過選擇。選項結構檢查不判定跨版卡牌 ID 是否存在。未增加存檔格式或卡牌效果。
- after.txt 含九份解壓內容 SHA-256。兩份準備期、四份戰鬥期在本版載入、核對種子與波次並推進一個模擬步長。未證明跨版本的長期戰況相同。另測七種異常選項。regression.txt 原辨識回歸 17 例通過。sandbox.txt 是測試器啟動 Git 遭拒，改用核准的唯讀存取後通過。
- Chromium 1024×600 四語提示可見。繁中另驗取消覆蓋與第三波續玩，波次計時超過 100 秒，儲存內容逐字未變。所有操作均使用 Git 封存副本。Node 21 模組編譯連結、26 檔校驗通過，僅 js/save.js 雜湊變更。無完整戰役、封裝或公開部署。

重現方式，需兩個來源提交的 Git 物件

```
p=docs/feedback/save-compat-a93e
d=$(mktemp -d)
git archive 10ec9278 js $(git ls-tree -r --name-only 10ec9278 assets | grep '\.js$') | tar -xC "$d"
node "$p/compat.mjs" "$d"
python "$p/browser.py" . unused replay
sha256sum -c "$p/resources.sha256"
```
