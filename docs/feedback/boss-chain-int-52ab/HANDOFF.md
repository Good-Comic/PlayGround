# 第 10 波 Boss 部署與存讀檔整合候選

**獨立候選已從正式 Gameplay Integration 基底整合部署相依鏈。** 基底 `2cd6f099d72a980bfa24dd7ae0f79676918884e8`，正式 Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d`。已驗證行為來源取自 `43bf42700731ea4ba71ed2163c51d769d3ca4781`（重新載入原位置）、`55e2f278b683c553e3ede26583edd26780c4dd78`（先查放置再消耗單位亂數與 ID）、`44aa18a0c8af8d5f45f782a4e9978f59eef40cdd`（Boss 待部署與重試）。將這三項行為套入較早的基底實作，並補齊失敗 Boss 的刷怪落點亂數回復。保留原成功部署的取樣及一般敵軍行為。受阻 Boss 停留在待部署，不觸發結算；仍保有第 240 秒失敗時限。存檔記錄待部署計數、下一次重試時點，讀檔不把已存在的單位重新當新部署。混編群組只重試未到場的 Boss。

| 驗證 | 結果 |
| --- | --- |
| 同一組聚焦回歸，正式整合基底 | 0 PASS／5 FAIL |
| 獨立候選回歸（部署、戰鬥、導航／經濟、固定步進） | 32 PASS／0 FAIL |
| 受控 Chromium，建立兩次受阻、Pause → Save → Reload → Continue | 保留亂數、下一個 ID、13 個單位位置及待部署群組。提早半秒不生成，解除阻擋後一次且僅一個 Boss，頁面錯誤 0 |
| 自然十波、真人、硬體 GPU、全量測試、正式整合驗收 | NOT_TESTED |

Chromium 首次比較把同一 32 位元狀態的有號與無號整數表示視為不同，原值為 −1146773567／3148193729。改以無號位元比較後，同一建置與操作流程通過。部署關閉與重開使用受控條件；存檔與繼續是正常按鈕。上一輪的[歷史 31 FAIL 及整合盤點](https://github.com/Good-Comic/PlayGround/blob/1f34285633683f8424b78beb2a6ad704ed58f88a/docs/feedback/wave10-completion-e344/HANDOFF.md)原樣保留。因正式整合基底沒有現行 Playtest 包裝，從明確候選 SHA 匯出原生靜態資產並個別校驗，未替換公開或 immutable 建置。正式整合、本機外部署與其他 Owner 的分支均未修改。

`SPEC_DECISION_REQUIRED` 仍開放。預警 2.4 秒與 GDD §5.4 至少 3 秒的差異未更改。這項修正讓受阻時不會誤判通關，沒有驗證第 10 波正常通關。

[原始 Chromium 紀錄](browser.json)／[存檔畫面](pending-saved.png)／[續玩部署畫面](deployed-after-continue.png)／[基底五項 FAIL](base-fail.tap.gz)／[候選 32 項定向回歸](candidate.tap.gz)。

**下一步**　依正式流程用同一獨立整合候選驗證真實原生存檔在舊存檔格式下可續玩，再評估其他已驗證功能的整合相依性。

# Wave 10 blocked Boss deployment integration candidate

Based directly on formal Gameplay Integration at `2cd6f099d72a980bfa24dd7ae0f79676918884e8`, this independent branch ports the verified exact-restoration, placement-before-ID/RNG and blocked-Boss retry behavior. It additionally restores the placement RNG after a failed Boss attempt. Successful and ordinary group spawning retains its prior behavior. Pending count and retry time are stored, existing saved units retain their admitted positions, mixed groups do not spawn the ordinary members again, and a blocked or living Boss still respects the 240-second defeat limit. The formal integration branch was left alone.

The identical focused test suite failed all five cases on the formal base. The candidate passed all 32 focused deployment, combat, navigation/economy and fixed-step cases. A controlled Chromium fixture blocked two attempts. The actual Pause, Save, reload and Continue controls preserved the group, RNG, ID and 13 unit positions, and reopening spawned exactly one Boss at the scheduled retry, with zero page errors. The first harness incorrectly compared signed and unsigned representations of identical 32-bit state. Normalizing the representations resolved it on the same build. The blocked fixture is not a ten-wave campaign or human/GPU acceptance.

Export and hashes use the exact candidate commit with the original static assets, since the formal base does not have the newer Playtest wrapper. The archived 31 historical failures remain in the linked source and no new full-suite claim is made. The 2.4s warning versus the 3s GDD minimum remains SPEC_DECISION_REQUIRED. Next, validate continuation of a native earlier-format save on this independent candidate before considering more gameplay integration.
