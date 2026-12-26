# RW-COORD-001 / VISION-FRAMES-4DB6

#23 無留言。CAS v837，vision-4db6-20261226，認領 ec990411a7f8e8eef70afad069c71e3a5a86e896。分支 codex/riftwatch-vision-frames-4db6。來源 6a320d52f3e23538c011db67dc65fb1caf87c5fc，已核實量測提交 7fd994a2b3703dc8eeeb3c0875f67a020222df06。檔案為 tools/qa/vision-frames-4db6/capture.cjs 與 docs/feedback/vision-frames-4db6/ 下的 sample.json、RECOVERY.json、HANDOFF.md。

本機以 tools/qa/build_playtest.py 匯出來源提交，從專案根目錄執行 node tools/qa/vision-frames-4db6/capture.cjs <構建目錄> <新輸出檔>。Node 語法與投影核對 PASS。Chromium 154 無頭 SwiftShader，172 個構建檔案 SHA-256 核對 PASS，無頁面例外。空白設定檔載入 wave10-core-battery-a72e/screen-native.json.gz 原文，點選「繼續」，未改規則、遊戲時鐘、資源或操作。暖機 2243 毫秒，量測 8057.5 毫秒，52 個完整區間。視口 1440×900，DPR 1。

幀號從暖機後第一個遊戲 frame 回呼起算。gapMs 為該次回呼開始至下次開始的牆鐘間隔，並非螢幕呈現時間。callbackMs 包含同步更新、繪製和介面，visionMs 是其中 drawVisibility 的耗時，不能相加。每幀恰有一次視野呼叫。保留首幀、間隔前三名及視野耗時最高幀。raw 各列是螢幕圓心 x、y 和橢圓半徑 rx、ry。以同版 clipVisionCircles 及 pruneVisionCircles 重算五張投影，逐一比對瀏覽器快取的座標、數量、順序後只留原始投影及數量。只保存這五幀的幾何，其餘僅留排名核對所需時間序列。

| 幀號 | 間隔 ms | 回呼 ms | 視野 ms | 原始／裁後／保留 |
|---|---:|---:|---:|---|
| 1 | 207.3 | 116.4 | 20.7 | 29／29／19 |
| 3 | 353.6 | 295.2 | 39.7 | 29／29／19 |
| 44 | 345.9 | 122.8 | 21.0 | 29／29／18 |
| 49 | 330.5 | 260.5 | 28.7 | 30／30／20 |
| 18 | 280.7 | 231.3 | 44.0 | 29／29／18 |

以最近秩計算，幀間隔 P50／P95 為 137.6／330.5 ms，視野耗時為 15.0／35.9 ms。第 44 幀與第 18 幀的保留圓數相同，但間隔較長且視野耗時較短。慢幀原因 INCONCLUSIVE。第 44 幀有約 223.1 ms 在遊戲回呼外，無法從這份計量區分瀏覽器排程、合成或主機競爭。若另獲指派，先核 #23 與 CAS，再以同幀瀏覽器追蹤辨別這段時間。

先前 200 圓密集退化 19.8% FAIL 保留，未重跑。實體 Windows GPU、完整戰役與效能改善 NOT_TESTED。未改遊戲、未合流、未部署。QUOTA_PERCENT_UNKNOWN。核實交接後釋放。
