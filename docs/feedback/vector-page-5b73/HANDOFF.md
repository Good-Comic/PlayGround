# RW-COORD-001 / VECTOR-PAGE-5B73

**兩組私有髒頁的配對差都以測試頁所在的渲染程序最大。** 從第三輪到第六輪，XML 組各下降 280、352 KiB，空白組各下降 860、876 KiB。測試頁的正差表示少降，不能解讀成記憶體持續增加。其他兩個渲染程序在第一組抵銷 124 KiB，第二組則增加 376 KiB。兩組總差相差 444 KiB，其中其他程序相差 500 KiB，測試頁反而少 56 KiB。

**The renderer hosting the test page had the largest paired private dirty contrast in both pairs.** From cycle 3 to cycle 6 the XML runs fell by 280 and 352 KiB and the blanks by 860 and 876 KiB. The positive page contrast reflects a smaller decline. It does not establish sustained growth. The two other renderers offset 124 KiB in pair 1 and added 376 KiB in pair 2. The total contrast differed by 444 KiB across pairs, with +500 KiB from other processes and −56 KiB from the page.

## 量測 / Measurements

各欄以第三輪為基準，取 XML 變化減同組空白變化，單位 KiB。延遲欄為第六輪後再等兩秒並回收記憶體。Linux 私有髒頁、CDP 私有用量與比例分攤常駐記憶體（PSS）各自比較，三欄不可相加。

Each column shows XML change minus paired blank change relative to cycle 3, in KiB. Delayed sampling follows an extra two seconds and GC after cycle 6. Linux Private_Dirty, CDP private footprint and proportional set size (PSS) are separate measures. Do not add the columns.

| 組 / Pair | 渲染程序 / Renderers | C6 Dirty | C6 CDP | C6 PSS | 延遲 / Late Dirty | 延遲 / Late CDP | 延遲 / Late PSS |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 | 測試頁 / Page | +580 | +620 | +597 | +584 | +592 | +587 |
| 1 | 其他兩個 / Other two | -124 | -132 | -131 | -128 | -128 | -129 |
| 1 | 全部 / All | +456 | +488 | +466 | +456 | +464 | +458 |
| 2 | 測試頁 / Page | +524 | +544 | +546 | +520 | +532 | +532 |
| 2 | 其他兩個 / Other two | +376 | +372 | +373 | +368 | +372 | +371 |
| 2 | 全部 / All | +900 | +916 | +919 | +888 | +904 | +903 |

## 查核與限制 / Checks and limits

- PASS。四次獨立 Chromium 154.0.8037.57，依空白、XML、XML、空白順序，測試頁 PID 分別為 43984、44136、44278、44430。沿用完整民兵 SVG、每組六輪、每輪 64 次、1,800 ms 視窗、GC 後等 250 ms。空白組只讀字串長度。沒有超時或追蹤遺失。
- PASS. Four fresh Chromium 154.0.8037.57 instances in blank, XML, XML, blank order had page PIDs 43984, 44136, 44278 and 44430. Same complete militia SVG, six cycles of 64 operations per instance, 1,800 ms window and 250 ms settling after GC. Blanks only read string length. No overruns or trace loss.
- PASS。以主框架 loaderId 核對 56 個頁面標記的 navigationId、順序及穩定 PID。32 個取樣點按時間與 PID 匹配 96 筆渲染程序資料。獨立重算及離線重播一致。八種錯配副本均被拒絕，涵蓋標記重複、缺漏、換 PID、錯誤導覽、非渲染程序、錯序、缺少傾印與追蹤遺失。
- PASS. Main-frame loaderId matched navigationId on 56 ordered page marks with a stable PID per run. Timestamp and PID matched 96 renderer records at 32 sample points. Independent recomputation and offline replay agreed. The analyzer rejected copies with duplicate marks, missing marks, PID switch, wrong navigation, non-renderer, wrong order, missing dump or trace loss.
- INCONCLUSIVE。單一渲染程序也有其他工作。無法將全部差額歸給 SVG、推論長期洩漏，或回填前次未標記頁面的 PID。密集重疊 19.8% FAIL 保留。遊戲、圖集、快取與瀏覽器設定未改，戰役及實體 GPU 為 NOT_TESTED。下一步建議先核對既有第十波慢幀與實際操作延遲的關係。
- INCONCLUSIVE. A renderer does other work too. These data cannot attribute the entire difference to SVG, establish a long-term leak or recover unmarked page PIDs from past runs. Dense overlap 19.8% remains FAIL. Game, atlas, cache and browser settings unchanged. Campaign and physical GPU NOT_TESTED. Suggested next step is to compare existing wave 10 slow frames with input delay.

## 復原與離線重算 / Recovery and offline replay

```text
branch codex/riftwatch-vector-url-91de
previous_evidence cc6ec3ce7bbe2408eb97026d02cf2af8998f5a16
source 2639c816e6e1f307522e8453f805958cb8834860
execution page-5b73-20261227-1849
claim v853 e9a3d13ccdb1f0b21f66d911d9f8360e5ef717dc
evidence 7468fc4af9fdb3e45a3ce67a9a4fd414b7e8e996
docs/feedback/vector-page-5b73/{samples.json,analysis.json,RECOVERY.json,HANDOFF.md}
node tools/qa/vector-page-5b73/cycles.cjs analyze docs/feedback/vector-page-5b73/samples.json new-analysis.json
QUOTA_PERCENT_UNKNOWN
```
