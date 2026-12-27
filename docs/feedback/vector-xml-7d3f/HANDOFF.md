# RW-COORD-001 / VECTOR-XML-7D3F

**INCONCLUSIVE。** 純 XML 組未重現回收後渲染程序 PSS 逐輪上升。四組都在第五輪下降，三個渲染程序各自都下降。比較第六輪與第三輪，扣掉各自空白組的變化後，兩組 XML 仍分別相差 +925、+560 KiB。延遲回收後相對第三輪的配對差為 +905、+544 KiB。這是短期相對差，兩對獨立樣本不足以判定長期累積、洩漏或先前圖片測試的根因。

**INCONCLUSIVE.** Released renderer PSS did not rise monotonically with XML alone. All three renderers declined in every run at cycle 5. Subtracting the matched blank change from the XML change between cycles 3 and 6 gives +925 and +560 KiB. The delayed changes relative to cycle 3 differ by +905 and +544 KiB. Two short pairs cannot establish sustained growth, a leak or the cause of the earlier image results.

## 回收後變化 / Changes after GC

下表依執行順序列出相對第三輪的差值，單位 MiB。渲染程序為 CDP 列出的三個 renderer 的 PSS 總和。瀏覽器合計涵蓋七個程序。系統 MemAvailable 受其他程序影響。
Rows follow execution order. Changes in MiB are relative to cycle 3. Renderer PSS sums three CDP renderers. Browser PSS covers all seven processes. System MemAvailable includes unrelated activity.

| 組別 / Run | 渲染第六輪 / Renderer C6 | 渲染延遲 / Renderer delayed | 瀏覽器第六輪 / Browser C6 | 系統可用第六輪 / Available C6 |
|---|---:|---:|---:|---:|
| 空白 Blank 1 | -3.319 | -3.296 | -3.293 | -0.430 |
| XML 1 | -2.416 | -2.412 | -2.402 | +2.336 |
| XML 2 | -2.693 | -2.682 | -2.672 | -16.398 |
| 空白 Blank 2 | -3.240 | -3.213 | -3.218 | 0.000 |

- 第三至第六輪間的三次渲染 PSS 變化分別扣掉同組空白值，得到 +268、+421、+236 KiB 與 +264、+104、+192 KiB。四組 JS heap 淨變化皆為 +1,780 bytes。所有測點均為 1 份文件、6 個 DOM 節點。系統可用記憶體方向不一致。
- Subtracting blank from XML for each renderer PSS step from cycle 3 through 6 gives +268, +421, +236 KiB and +264, +104, +192 KiB. All four JS heaps grew by 1,780 bytes net. Every measurement showed 1 document and 6 DOM nodes. System available memory varied in direction.

## 方法及限制 / Method and limits

- PASS。Chromium 154.0.8037.57 無頭 SwiftShader，四個全新瀏覽器各六輪。每輪 64 次，XML 組以 DOMParser 解析完整民兵圖集、XMLSerializer 序列化根節點，共 768 次。空白組只讀同一來源字串長度。函式返回只傳次數與長度。每輪開始約 1.8 秒後要求 GC，等 250 ms 取樣。第六輪後再等 2 秒，重做 GC 與取樣。32 個測點的程序清單在各組內固定，均無超時。Node 語法、離線重算、缺輪拒收及獨立數值核對通過。
- PASS. Four fresh Chromium 154.0.8037.57 headless SwiftShader instances each ran six cycles of 64 iterations. XML runs parsed the full militia atlas with DOMParser and serialized the root with XMLSerializer 768 times in total. Blank runs only read the same input length. Only counts and lengths returned. GC was requested about 1.8 seconds after cycle start, followed by 250 ms before sampling. An additional two seconds preceded a final GC and sample. Each run kept stable process membership across its readings, with 32 samples overall and no overruns. Node syntax, offline recomputation, rejection of an incomplete run and independent numerical checks passed.
- 保留 dense-overlap 退化 19.8% FAIL。裁切、圖片建立、解碼、Blob、網址、像素讀回、實戰、長期與實體 GPU 均為 NOT_TESTED。完整圖集與前次裁切輸出不同，不能跨測試相減推估解碼成本。未修改遊戲、圖集或快取，未合併或發布。若另獲授權，可用相同空白對照及現有取樣節奏，補量渲染程序私有記憶體，釐清共用頁面分攤的影響。
- Historical dense-overlap regression of 19.8% remains FAIL. Cropping, image creation, decode, Blob, URLs, pixel readback, gameplay, long duration and physical GPU are NOT_TESTED. Full atlas output differs from the previous cropped output. Subtraction across tests cannot estimate decode cost. No game, atlas, cache, merge or deployment changes. If separately authorized, measure private renderer memory with the same controls and cadence to assess shared-page effects.

## 復原與交接 / Recovery and handoff

#23 開啟且零留言。核實前次交接直接繼承前次證據。v849 認領，核實交接後釋放。RECOVERY.json 指向本次已核實證據。下列指令只重算原始樣本。
Issue #23 was open without comments. The prior evidence is the verified direct parent of the starting commit. Claimed at v849, release after verification. RECOVERY.json records this run's verified evidence commit. The command below reanalyzes saved samples only.

```text
branch codex/riftwatch-vector-url-91de
previous_evidence 57304f137fbc26b7c8b3811a765f0c3b09fcdb6d
source 5434c740a2865528f7754c301754193a8e939573
execution xml-7d3f-20261227-0850
claim 82be6dffe1f934c19eb13354addb159b4e72f643
evidence a283d313dcf0b539e74b56c279c88f3c2c98778b
tools/qa/vector-xml-7d3f/cycles.cjs
docs/feedback/vector-xml-7d3f/{samples.json,analysis.json,RECOVERY.json,HANDOFF.md}
node tools/qa/vector-xml-7d3f/cycles.cjs analyze docs/feedback/vector-xml-7d3f/samples.json new-analysis.json
QUOTA_PERCENT_UNKNOWN
```
