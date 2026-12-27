# RW-COORD-001 / VECTOR-RELEASE-62A9

**兩種網址都觀察到短期記憶體保留，是否持續累積仍為 INCONCLUSIVE。** 第三輪至第六輪，Blob 的兩組 PSS 都逐輪上升。資料網址第二組第四輪曾下降，兩組後段增幅分別高於與低於配對的 Blob。兩種方式延遲回收後仍高於第三輪，沒有足夠證據判定哪個方式長期累積較快。維持現行實作。

**Both methods retained memory over this short test. Sustained growth remains INCONCLUSIVE.** Both Blob runs increased at every step from cycle 3 to 6. The second data URL run dipped at cycle 4. Late growth for data URLs exceeded Blob in one pair and fell below it in the other. All delayed readings exceeded cycle 3. There is insufficient evidence to rank long-term growth. Keep the current implementation.

## 量測結果 / Measurements

單位為 MiB。各列使用全新瀏覽器。PSS 為 CDP 列出的七個程序加總，共用頁面按比例分攤。Δ3→6 比較兩次釋放後的值。延遲欄為第六輪釋放測量後再等 2 秒，重做垃圾回收與取樣。MemAvailable 是整個系統的可用記憶體，受其他工作影響。

Values in MiB. Each row uses a fresh browser. PSS sums seven CDP-reported processes, proportionally counting shared pages. Δ3→6 compares released values. Delayed readings repeat GC and sampling after an extra two seconds following cycle 6. System-wide MemAvailable includes unrelated activity.

| 方式 / Method | PSS 基準 / Before | PSS 第三輪 / C3 | PSS 第六輪 / C6 | PSS Δ3→6 | PSS 延遲 / Delayed | MemAvailable Δ3→6 | MemAvailable 延遲減基準 / Delayed minus before |
|---|---:|---:|---:|---:|---:|---:|---:|
| Blob 1 | 223.75 | 252.21 | 259.57 | +7.36 | 259.23 | +6.91 | −37.38 |
| Data 1 | 214.63 | 256.48 | 266.20 | +9.72 | 265.92 | +8.13 | −78.14 |
| Data 2 | 216.68 | 261.52 | 264.12 | +2.60 | 264.40 | +6.84 | −84.38 |
| Blob 2 | 216.50 | 252.53 | 260.66 | +8.13 | 260.40 | −27.33 | −74.40 |

- 四組後段增量主要出現在渲染程序。各組第三至第六輪回收後 JS 堆積僅增加 1,120 至 1,136 位元組。每輪釋放與最後延遲取樣，Blob 皆為 1 份文件、8 個節點，資料網址皆為 6 份文件、2,233 個節點。差異從首輪起就固定，無法由計數判定保留原因或洩漏。系統可用記憶體後段有升有降。
- The late PSS increase was concentrated in renderer processes. Released JS heap grew by only 1,120–1,136 bytes from cycle 3 to 6. After every release and at the delayed sample, Blob had 1 document and 8 nodes, data URLs had 6 documents and 2,233 nodes. This difference stayed constant from cycle 1. Counters cannot identify the cause or establish a leak. Late changes in system available memory had mixed signs.

## 驗證及邊界 / Verification and scope

- PASS。Node 24.19.0 語法與離線重算、獨立統計核對。Playwright 1.62.1、無頭 Chromium 154.0.8037.57、SwiftShader。四個隔離頁面各連續六輪，每輪按固定順序重用 64 格民兵 SVG，核對來源雜湊與尺寸。1,536 次解碼，768 個 Blob 網址解碼後撤銷。量測前保留 64 張，再清空為零。基準、持有、釋放、延遲各點都強制回收並等 250 ms。共 56 個測點，各組內程序清單固定，沒有像素讀回或清除瀏覽器快取。
- PASS. Node 24.19.0 syntax, offline recomputation and independent statistics checks. Playwright 1.62.1, headless Chromium 154.0.8037.57, SwiftShader. Four isolated pages ran six cycles each with the same 64 militia frames in fixed order. Source hashes and dimensions verified. All 1,536 decodes completed. All 768 Blob URLs were revoked after decode. Each cycle measured 64 retained images then zero after clearing. All 56 baseline, held, released and delayed samples used forced GC plus a 250 ms wait. Process membership stayed fixed per run. No pixel readback or browser cache clearing.
- 首次沙箱啟動 FAIL，setsockopt 遭拒，零輪。保留 launch-failed.json，分析器拒絕此檔。核准後在雲端環境完成上述測量。歷史 dense-overlap 退化 19.8% FAIL 保留。正式遊戲、完整十波、實體 GPU 與長期穩定性 NOT_TESTED。未動遊戲、圖集、快取、合併或部署。若另獲授權，下一步只執行共同的 SVG 解析與序列化，不建立 Image，以隔離後段 PSS 上升是否已在解碼前出現。
- Initial sandbox launch FAIL. A blocked setsockopt left zero cycles. The analyzer rejected the preserved launch-failed.json. The authorized cloud run completed as above. Historical dense-overlap regression of 19.8% remains FAIL. Production gameplay, ten waves, physical GPU and long-term stability NOT_TESTED. No game, atlas, cache, merge or deployment changes. If authorized separately, isolate SVG parsing and serialization without creating images to check for growth before decoding.

## 復原與交接 / Recovery and handoff

- #23 開啟、零留言。v847 認領，交接核實後釋放。復原紀錄指向已核實證據提交。下列指令只從原始樣本離線重算到新檔。
- Issue #23 was open with zero comments. Claimed at v847, release after handoff verification. Recovery points to the verified evidence commit. The command below recomputes from raw samples to a new file offline.

```text
branch codex/riftwatch-vector-url-91de
source be920ce37f8ad904b4b483ac07009a2e35023617
execution release-62a9-20261227-0349
claim 0afe74ab4f0d1193ac310be8fb06f2eede5f7c48
evidence 57304f137fbc26b7c8b3811a765f0c3b09fcdb6d
tools/qa/vector-release-62a9/cycles.cjs
docs/feedback/vector-release-62a9/{launch-failed.json,samples.json,analysis.json,RECOVERY.json,HANDOFF.md}
node tools/qa/vector-release-62a9/cycles.cjs analyze docs/feedback/vector-release-62a9/samples.json new-analysis.json
QUOTA_PERCENT_UNKNOWN
```
