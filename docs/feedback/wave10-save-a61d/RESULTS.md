# 第十波戰中存讀

基底 6ee51168e9080de4f4b5642efdb612c8428c7f89。沿用 6a5382181a38fc3be871db46c6c40b61ed69814b 的同版存讀修正，保留未設定的旗標與空移動狀態。未改動戰鬥、尋路或預警秒數。原檔不覆寫，缺少的歷史事件無法追補。

以 ad4badc2 的 docs/feedback/wave10-farwatch-split-e23f/wave9-native-end.json.gz 副本選破片彈。check.mjs 接收該壓縮檔，固定步長 0.05 秒。before.txt 原版在第 36.5 秒讀回遺失 5 枚投射物及預警，20 秒後地圖資源、戰損等分歧。初移植仍有旗標差異，見 port-failure.txt。after.txt 修正後六個時間點均一致，排除紀錄時間並統一亂數整數正負表示。因前一波的移動資料已能還原，兩版到達戰中時的場面不同。

同一幀對照使用 browser.py 的戰中副本 battle.json.gz。以 node paired.mjs battle.json.gz 遊戲根目錄絕對路徑 執行，old.txt 原版 FAIL，new.txt 修正版 PASS，另測缺漏及無效欄位。佇列當時為空。browser.py 接收站台目錄、原壓縮檔、輸出目錄，使用 Chromium 介面操作與受控時間。讀回保留 3 枚投射物、1 個預警、四資源、9 項恩賜和出兵狀態，預警完成旗標切換一次。非全戰役或通關證據。

恩賜回歸 4 項通過。以 bb2ab3ff 的 docs/feedback/natural-7de4/compile.mjs 編譯連結 21 個模組，26 項資源校驗通過。未測跨版本遷移或公開封裝。
