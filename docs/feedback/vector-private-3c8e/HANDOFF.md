# RW-COORD-001 / VECTOR-PRIVATE-3C8E

**共用頁面分攤無法單獨解釋這次的 PSS 差異。** 從第三輪到第六輪，兩組 XML 的渲染程序 PSS 都下降，但比配對空白組少降 1,112 和 165 KiB。私有常駐頁分別解釋其中 1,108 和 160 KiB。第四到第五輪四組都下降，第六輪又回升。這次不能回推前次 +925、+560 KiB 的精確組成，當時沒有量測私有頁面。

**Shared-page accounting alone cannot explain the new PSS contrasts.** Renderer PSS fell in both XML runs from cycle 3 to 6, by 1,112 and 165 KiB less than in paired blanks. Private resident pages account for 1,108 and 160 KiB of those differences. All four runs dropped from cycle 4 to 5 and rose at cycle 6. The previous +925 and +560 KiB cannot be retrospectively decomposed because private pages were not measured.

## 配對變化 / Paired changes

單位 KiB。每列為 XML 相對第三輪的變化減去同組空白的變化。延遲取樣在第六輪後多等 2 秒並再次執行 GC。CDP 私有記憶體獨立列示，只有中間兩欄相加等於 PSS。
Values in KiB. Each row subtracts the matched blank change from the XML change relative to cycle 3. Delayed sampling adds two seconds and a further GC after cycle 6. The CDP footprint is separate. Only the two middle components sum to PSS.

| 配對 / Pair | CDP private footprint | Linux 私有常駐 / Private resident | 共用分攤 / Shared PSS | PSS |
|---|---:|---:|---:|---:|
| 1 第六輪 / C6 | +1144 | +1108 | +4 | +1112 |
| 2 第六輪 / C6 | +172 | +160 | +5 | +165 |
| 1 延遲 / Delayed | +1132 | +1116 | +4 | +1120 |
| 2 延遲 / Delayed | +144 | +136 | +5 | +141 |

- 第六輪減第三輪的原始 PSS 變化按空白、XML、XML、空白順序為 −3,054、−1,942、−2,260、−2,425 KiB。私有髒頁配對差為 +1,112、+164 KiB，私有乾淨頁皆為 −4 KiB。四組目標頁 JS heap 都增加 1,780 bytes，配對差為零。32 個測點均為 1 份文件、6 個 DOM 節點。系統 MemAvailable 受其他程式影響，未用於歸因。
- Raw cycle 6 minus cycle 3 PSS in blank, XML, XML, blank order was −3,054, −1,942, −2,260 and −2,425 KiB. Paired private dirty deltas were +1,112 and +164 KiB. Both private clean deltas were −4 KiB. Target-page JS heap grew by 1,780 bytes in every run, a zero paired contrast. All 32 samples had one document and six DOM nodes. System MemAvailable reflects other processes and was excluded from attribution.

## 驗證與限制 / Checks and limits

- PASS。沿用 VECTOR-XML-7D3F 的圖集雜湊與同一解析函式。四個全新無頭 Chromium 154.0.8037.57，各六輪，每輪 64 次。工作窗 1,800 ms，GC 後等 250 ms。空白只讀來源長度。兩次 XML 共 768 次完整 SVG 解析與序列化。無超時、程序更換或追蹤遺失。
- PASS. Same atlas hash and batch function as VECTOR-XML-7D3F. Four fresh headless Chromium 154.0.8037.57 instances ran six cycles of 64 iterations with a 1,800 ms work window and 250 ms post-GC wait. Blanks only read source length. The two XML runs completed 768 full SVG parse and serialize operations. No overruns, process changes or trace loss.
- 每點加總 CDP 列出的三個 renderer，未逐一歸屬到分頁。每個 PID 從同一次 smaps_rollup 讀取 Pss、Private_Clean、Private_Dirty，後兩項之和為私有常駐量，餘數是共用分攤估計。未見交換或 HugeTLB。隨後用背景傾印另量 private_footprint_bytes，按時鐘標記和 PID 唯一配對 96 筆，十六進位轉 bytes。CDP 與 Linux 的定義及取樣時點有別。只存界標和程序總量，未保存完整追蹤。
- Each point sums three CDP renderer processes without attributing individual PIDs to tabs. For each PID a single smaps_rollup read supplied Pss, Private_Clean and Private_Dirty. The last two sum to private resident memory. The remainder estimates shared PSS. No swap or HugeTLB was observed. A subsequent background dump provided separate private_footprint_bytes, converted from hex, with 96 unique clock-window and PID matches. CDP and Linux differ in definition and timing. Only markers and process totals were kept from the trace.
- Node 語法、離線重算及獨立數值核對 PASS。合成缺欄、重複、缺界標、缺私有頁、追蹤遺失均遭拒收。兩對樣本差距大，追蹤也有成本，長期累積與洩漏 INCONCLUSIVE。保留 dense-overlap 退化 19.8% FAIL。正式遊戲、十波、實體 GPU 與長期觀察 NOT_TESTED。未變更遊戲、圖集、快取，未合併或部署。若另獲授權，優先區分實際測試頁與其他 renderer 的私有髒頁變化。
- Node syntax, offline recomputation and independent checks passed. Synthetic missing fields, duplicate records, missing markers, missing private pages and trace loss were rejected. With two disparate pairs and tracing overhead, long-term growth and leakage remain INCONCLUSIVE. Historical dense-overlap regression of 19.8% remains FAIL. Production gameplay, ten waves, physical GPU and prolonged testing are NOT_TESTED. No game, atlas, cache, merge or deployment changes. If separately authorized, isolate the test page's private dirty changes from other renderers.

## 交接 / Handoff

#23 開啟、零留言。v851 認領，交接核實後釋放。RECOVERY.json 指向已核實的證據提交。以下指令只離線重算。
Issue #23 open with no comments. Claimed at v851, release after verification. RECOVERY.json points to the verified evidence. The command below only reanalyzes stored samples.

```text
branch codex/riftwatch-vector-url-91de
previous_evidence a283d313dcf0b539e74b56c279c88f3c2c98778b
source 9a4d878df09c97e30c2255c1e85b63b7090efb58
execution private-3c8e-20261227-1345
claim ec144b46f9b88b46843bd84af0f016da73841793
evidence cc6ec3ce7bbe2408eb97026d02cf2af8998f5a16
tools/qa/vector-private-3c8e/cycles.cjs
docs/feedback/vector-private-3c8e/{samples.json,analysis.json,RECOVERY.json,HANDOFF.md}
node tools/qa/vector-private-3c8e/cycles.cjs analyze docs/feedback/vector-private-3c8e/samples.json new-analysis.json
QUOTA_PERCENT_UNKNOWN
```
