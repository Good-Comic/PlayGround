# 第四波補兵成本與防守結果

## 繁體中文

從 `0a9c811ff8087f56ec529081d65b88b733363969` 接續。本批三件，分別為投石車補兵、單名長槍兵補兵及批量長槍兵補兵的真實操作比較。固定同一份原生存檔，SHA-256 `bf1c56df685c793fb9485f2d45f67ac774bbe40bb93ee2f9ccb3e7846d9b75b8`。每組原生訓練按鈕後使用同一套首輛集火及第二輛 HUD 轉火指令。上限為首輛擊破後 30 模擬秒，若敗北則停止。50 項 Node 定向回歸通過。

| 任務 | 付款與出兵 | 實際結果 |
| --- | --- | --- |
| 1 工坊投石車 | 缺 58.92 金，未付款或進隊 | 舊投石車依原流程擊破第二輛，截止城心 697.597 HP。以此組為未補兵參考。 |
| 2 兵營補一名長槍兵 | 32 食、14 木，13.80 秒出生 | 新兵對衝車造成 21 HP 傷害；第二輛擊破後，衝車 150 於 54.817 秒攻破城心。 |
| 3 兵營批量長槍兵 | 128 食、56 木，四名分別於 13.80、21.817、29.833、37.85 秒出生 | 新兵共對衝車造成 33 HP 傷害；衝車 150 於 43.183 秒攻破城心，第二輛未擊破。 |

命令接受、付費、出生與命中都有獨立證據。援軍改變整體交戰進程，這份配對單獨無法定位敗北由隊伍阻擋、接敵重排或其他機制所致。保留敗北、付款拒絕及原始每次命中。這份存檔中，優先維持既有投石車轉火較可靠，黃金不足時不把長槍兵當成等效攻城反制。未測整個十波、真人遊玩、GPU 或其他存檔。未改平衡或遊戲本體。下一步是核對同候選分支是否仍有密集部隊讀檔時重新找落點的已知缺陷，再選擇合法修正。

## English

Continued from `0a9c811ff8087f56ec529081d65b88b733363969`. This batch contains three separate comparisons: one mangonel, one spearman, and a spearman batch. All used the same native save, SHA-256 `bf1c56df685c793fb9485f2d45f67ac774bbe40bb93ee2f9ccb3e7846d9b75b8`. Each used native production input followed by the same initial focus on the first ram and HUD counterattack against the second. The endpoint was 30 simulation seconds after the first kill or earlier defeat. Fifty focused Node checks passed.

| Task | Payment and production | Outcome |
| --- | --- | --- |
| 1 Workshop mangonel | Gold shortfall of 58.92. No payment or queue entry. | The existing mangonel removed the second ram and core HP ended at 697.597, serving as the no-recruit reference. |
| 2 One barracks spearman | 32 food and 14 wood, birth at 13.80. | The recruit hit rams for 21 HP. The second ram was killed, and ram 150 destroyed the core at 54.817. |
| 3 Batched spearmen | 128 food and 56 wood. Births at 13.80, 21.817, 29.833 and 37.85. | Recruits hit rams for 33 HP. Ram 150 destroyed the core at 43.183, with the second ram alive. |

Acceptance, payment, births and damage are independently recorded. Reinforcements changed the fight trajectory. This replay does not attribute defeat to obstruction, changed engagement order, or another single mechanism. Both defeats, the purchase refusal and actual impacts remain archived. In this save the existing mangonel retarget was more reliable than substituting spearmen when gold was short. Other saves, the full campaign, human play and GPU performance are outside the evidence. No gameplay or balance edits. Next, verify whether this candidate still reproduces the known dense-unit placement issue at load and scope a fix accordingly.
