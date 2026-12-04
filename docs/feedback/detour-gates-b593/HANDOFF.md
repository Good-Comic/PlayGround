# 接敵候選十項驗收交付

正式基底 2cd6f099d72a980bfa24dd7ae0f79676918884e8，原應用提交 207cce795c3012eb4edabab1e570d0dc7131d40f。前輪交接 873f2f125bd4f09d0147bf6445f20fb6bf2cb96e，Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。候選維持待審。本輪交付是驗收與工具，沒有新增玩法。

| 項 | 交付 | 結果 |
|---|---|---|
| 1 | 100 單位集火負載 | 三組基線／候選配對。全數接受命令並保留100存活單位 |
| 2 | 200 單位集火負載 | 三組配對。全數接受命令並保留200存活單位 |
| 3 | 避讓中改打新目標 | 清除舊路線，新的命令造成實際傷害 |
| 4 | 避讓中目標死亡 | 清除人工目標，未保留死亡目標參照 |
| 5 | 存檔邊界 | 保留人工集火目標與 RNG。不保存暫態避讓路線 |
| 6 | 目標版本的 Node 回歸 | 舊基底的5份應用測試檔全通過 |
| 7 | 舊基底的可重現建構工具 | 指定完整 SHA，從 Git archive 建構，JavaScript 語法檢查通過 |
| 8 | 建構資源完整性 | 25 檔 SHA-256 逐檔驗證通過，附清單 |
| 9 | 1440×900 原生 Chromium 驗收 | 0頁面錯誤，3.90秒入射程，5次命中扣22HP |
| 10 | 1024×700 原生 Chromium 驗收 | 較小視窗仍可完成同一選兵與右鍵流程，結果一致 |

100 單位 P50／P95 的三輪中位數從1.181／8.934 ms到1.101／8.021 ms。200 單位從1.558／10.016 ms到1.607／8.875 ms。每幀搜尋最多2次。兩組皆造成300總傷害，目標血量形成上限。100單位有傷害來源22→23，200單位34→34。每一版三次結束快照雜湊一致。這是12秒受控 Node 模擬 CPU 資料，不含渲染、迷霧、DOM、記憶體趨勢或實體 GPU。全面效能 INCONCLUSIVE。

原始基線 FAIL 與前輪資料完整保留。改打目標的第一次選點沒有在時窗內命中，保留原始 FAIL。成功案例改用受控場景較近的目標，不能把原失敗重判 PASS。構建來源 90111f751e8c1ab3d82d59c203b94e99f9680075，後續提交只加入證據。本輪未合併、發布或做整波驗收。

# Ten acceptance deliverables for the detour candidate

Formal base 2cd6f099d72a980bfa24dd7ae0f79676918884e8, application change 207cce795c3012eb4edabab1e570d0dc7131d40f and previous handoff 873f2f125bd4f09d0147bf6445f20fb6bf2cb96e. The candidate remains pending integration. This batch delivers verification and tooling.

1. Paired 100-unit combat load. Three pairs retained all commanded units.
2. Paired 200-unit combat load. Three pairs retained all commanded units.
3. Manual retargeting during detour clears the old route and deals damage to the new target.
4. Target death clears the manual order and dead reference.
5. Save and load retain manual target and RNG. Transient detours stay out of saves.
6. All five application Node test files on the formal lineage passed.
7. Legacy static build from an exact Git archive passed JavaScript syntax checks.
8. All 25 build resource hashes were verified and archived.
9. Native 1440×900 Chromium reached range at 3.90 seconds and dealt 22 HP over five hits.
10. Native 1024×700 Chromium reproduced selection, attack and damage with zero page errors.

Median paired P50/P95 were 1.181/8.934 → 1.101/8.021 ms for 100 and 1.558/10.016 → 1.607/8.875 ms for 200. At most two searches per frame. Damage was capped by the unmodified 300 HP target. Damage contributors were 22→23 and 34→34 respectively. Each version reproduced its final hash in all three samples. This is a twelve-second controlled Node simulation with overall performance INCONCLUSIVE outside the measured update scope.

Original failures remain archived. The first retarget fixture did not produce a hit inside its window. The successful fixture selects a closer valid target. Build source is 90111f751e8c1ab3d82d59c203b94e99f9680075. Subsequent commits add evidence. No integration, release or full-wave validation was performed.
