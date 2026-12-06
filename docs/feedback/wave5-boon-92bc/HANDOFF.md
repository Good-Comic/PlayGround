# 從第 4 波獎勵接續第 5 波

## 繁體中文

續作目標第 10–12 件。從 `224d0458e707401a7aad386cd639b00831a444d6` 接續，CAS v548。在相同原生恩賜存檔各自選一張、領取、透過兵營付款補同一名長槍兵，再正常經過準備期與首 25 模擬秒的第 5 波。存檔 SHA-256 `c65268145c7ab5609c3658c99d1899c4798048ae7e8cf5748ff9698f31f2b5ee`。三組都正常出牌、付款、開波，無頁面錯誤，20 項定向回歸通過。

| 任務 | 原生可見效果 | 第 5 波前 25 秒 |
| --- | --- | --- |
| 10 戰時輪替 | 長槍兵實付 28 食、12 木，8 秒；同一民兵最大 HP 81，另外兩組為 72。 | 承傷 82.68，城心期末 1027.117。卡面只載食物折扣，實際木材由對照的 14 減至 12。 |
| 11 撤退旗 | 實付 32 食、14 木，8 秒。於領取後 50.35 模擬秒啟用一次回復。 | 承傷仍為 82.68；城心額外回 360，期末 1387.117。 |
| 12 輕軸 | 實付 32 食、14 木，訓練 7.407 秒，投石車行軍參數 1.802 對 1.7。 | 承傷 68.34，城心期末 1041.457；全局已訓練計數為 43，另外兩組為 41。 |

撤退旗在這個低血量存檔提供緩衝，未驗證整波或完整戰役。戰時輪替的卡文與木材行為差異已提出正式規則選項，標記 SPEC_DECISION_REQUIRED，規則保持原樣並繼續不相依工作。下一批可驗證第 5 波首個具名威脅及可操作的反制時機，並查核撤退旗觸發後的指令與結算。

## English

Current goal tasks 10–12, based on `224d0458e707401a7aad386cd639b00831a444d6`, CAS v548. Each isolated browser continued the same native boon save, claimed one different card, purchased one spearman in the barracks and naturally progressed through preparation into the first 25 simulation seconds of Wave 5. Save SHA-256 `c65268145c7ab5609c3658c99d1899c4798048ae7e8cf5748ff9698f31f2b5ee`. All three reached the wave with no page errors. Twenty targeted regressions passed.

| Task | Native outcome | First 25 seconds |
| --- | --- | --- |
| 10 Wartime Rotation | Paid 28 food and 12 wood for an 8-second recruit. The same militia reached 81 maximum HP, versus 72 with other cards. | 82.68 damage to core, ending at 1027.117 HP. Wood cost also fell from 14 to 12 although the card mentions food only. |
| 11 Retreat Standard | Paid 32 food and 14 wood for an 8-second recruit. One activation at 50.35 seconds after claim. | 82.68 damage, separately restored 360 core HP, ending at 1387.117. |
| 12 Light Axles | Paid 32 food and 14 wood. Training took 7.407 seconds, siege speed parameter was 1.802 versus 1.7. | 68.34 core damage, ending at 1041.457 HP. Total trained count 43 versus 41. |

Retreat Standard provides a buffer in this low-health save. The full wave and campaign remain untested. The card text and wood cost discrepancy is SPEC_DECISION_REQUIRED and pending user choice, with independent work continuing. The next batch can isolate the first identifiable Wave 5 threat and test a player response, as well as check orders after Retreat Standard activation.
