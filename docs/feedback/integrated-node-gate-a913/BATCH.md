# 本批十項工作

| # | 交付 | 驗證 |
|---|---|---|
| 1 | 一般移動提示可跨存讀 | 原生存讀後提示一次 |
| 2 | 主將反擊矛兵200的戰果 | 擊殺矛兵。兩名工人死亡 |
| 3 | 主將反擊敵軍193的戰果 | 造成33傷害。工人115活至12秒 |
| 4 | 撤回92並反擊193的取捨 | 工人92活至12秒，115死亡 |
| 5 | 友軍離開後走往最初指定落點 | Chromium 原生右鍵，終點誤差0.065格 |
| 6 | 等待中的命令跨存讀，且受新命令取代 | Node 驗證存讀、改點及抵達 |
| 7 | 友軍堵塞等待提示 | 四語字串，Chromium 繁中顯示一次 |
| 8 | 整合 Node 啟動器 | 載入共享 DOM fixture 與七文明矩陣 |
| 9 | sparse 工作區可重播兩份歷史輸入 | 從 HEAD 取回原封存，八人通過窄道、射箭場自然存檔驗收 |
| 10 | 定位既有接敵斷言失敗 | 變更前後同一處失敗，七筆接敵結果完全一致 |

新移動規則的正式構建來源 a137c310f607c3281555679cee060eb64f4cbd6c。原始失敗均保留。繞行規則沿用既有正式尋路器。未證明連續幾何的全域最短或完整戰役通過。測試啟動器位於 tools/qa/run_integrated_node.py。

# Ten completed work items

| # | Delivery | Evidence |
|---|---|---|
| 1 | Save/load persistence for movement notices | One notice after native restore |
| 2 | Focus fire on spearman 200 | Spearman killed. Both workers died |
| 3 | Focus fire on enemy 193 | 33 damage. Worker 115 survived twelve seconds |
| 4 | Withdraw 92 and counterattack 193 | Worker 92 survived twelve seconds. Worker 115 died |
| 5 | Resume toward the original destination after ally clearance | Native Chromium right click. Finished within 0.065 tiles |
| 6 | Restore a pending order and allow explicit replacement | Node verifies restore, replacement and arrival |
| 7 | Feedback while waiting for an ally | Four translations and one visible notice in Traditional Chinese Chromium |
| 8 | Integrated Node runner | Shared DOM fixture and seven-civilization matrix |
| 9 | Load two archived fixtures in sparse checkouts | Original inputs from HEAD. Eight units cleared the passage and the original range-planning save passed |
| 10 | Diagnose an existing ally-detour assertion | Same failure before and after. Seven combat result records matched exactly |

The formal build source for the new rule is a137c310f607c3281555679cee060eb64f4cbd6c. Original failures are preserved. The movement rule uses the existing planner. Continuous global shortest paths and complete campaign outcomes remain unverified. The test entry point is tools/qa/run_integrated_node.py.
