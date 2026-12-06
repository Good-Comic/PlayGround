# 分兵、出手時機與種子 0 續玩

## 繁體中文

上輪經使用者更正後列為 4 件戰術比較，24 項判準留存為證據。本輪另外完成 **21 件**，即 20 種各自實際執行的戰術配置及 1 項種子 0 續玩修正。回歸案例、輸入階段和建置不另計件。基底 `9788a0d1158052e4b68ded87f76932eaba9a240d`，應用修正 `0954f8a460deaa16dd18db96b6e9dd573ba0d4fb`，已核實 Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d` 與 CAS v536。已批准的既有護衛、尋路、傷害與優先順序規則沿用。

戰術組各以同一份原生第四波存檔（SHA-256 `bf1c56df685c793fb9485f2d45f67ac774bbe40bb93ee2f9ccb3e7846d9b75b8`）續玩 30 模擬秒。用原生滑鼠、鍵盤和 HUD 下令，已送出的指令均核對實際接受。與上一輪同檔「立即只派投石車」的城心 1660.082 HP 比較。若城心期末 HP 不低於基準，且有指定衝車的方案至少解除其中一個目標，該方案達標。每組實際傷害、最後一擊、木材費、城心期末生命及後續措施，見 [逐件紀錄](results.json)。

| 本輪件次 | 玩家決策 | 判定與改善 |
| --- | --- | --- |
| 1–4 | 延後 2／5／8／12 秒出擊 | 2 秒持平。5 秒仍擊破但受傷增加。8／12 秒未及時擊破。原先的立即下令可保留。 |
| 5–7 | 優先打側翼或新出現的三輛衝車 | 三組皆未解除指定目標。此起點先處理正面 127 較有效。 |
| 8–12 | 弓兵、長槍兵或英雄加入投石車 | 133 與投石車擊破最快，約 26.48 秒，城心少受 4.04 HP。弓兵加入提前擊破卻使城心多受 39.26 HP。其他三組的城心結果持平。 |
| 13–16 | 搭配神佑、標記、先修或中途修理 | 神佑與標記的城心結果持平。兩個修理時機都花 3 木材補 30 HP，實際承傷與基準相同。 |
| 17–20 | 援護按鈕或分階段換目標 | 四組均未擊破指定衝車，或援護分支未擊破任何衝車。先把正面威脅處理完再轉火，值得另做配對。 |
| 21 | 種子 0 續玩入口 | 以原生 UI 用 0 開局，暫停、存檔、重載並繼續。基線寫得出檔但隱藏入口。修正後可見、讀回 13 個單位並繼續準備期。候選採用已交付的數值種子相容規則，保留正常 uint32 種子。 |

戰術 9 PASS／11 FAIL，無頁面錯誤。FAIL 是情境目標未達，所有原始輸入及命中事件保留。種子 0 程式缺陷修正後 PASS，Node 125 項回歸通過。零種子邊界檢查在修正前失敗、修正後通過。本輪沒有新開完整自然十波、硬體效能或真人趣味的結論。下一項最有價值的配對為同一波中保留已有效的陣容，追查第二次轉火的時機和實際解除威脅。

## English

The user's correction counts the prior four strategy comparisons as four tasks. Their 24 criteria remain evaluation evidence. This slice adds **21 tasks**, comprising 20 independently executed strategy configurations and one zero-seed Continue fix. Tests, command phases and builds are not extra tasks. Base `9788a0d1158052e4b68ded87f76932eaba9a240d`, application `0954f8a460deaa16dd18db96b6e9dd573ba0d4fb`, verified Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d`, CAS v536. Existing guard, pathing, damage and priority rules apply.

Every strategy ran for 30 simulation seconds from the same native Wave 4 save, SHA-256 `bf1c56df685c793fb9485f2d45f67ac774bbe40bb93ee2f9ccb3e7846d9b75b8`. Native mouse, keyboard and HUD actions were verified as accepted. A strategy passed if it ended at or above the earlier immediate mangonel-only reference of 1660.082 core HP and, where it specified targets, defeated at least one. The [individual ledger](results.json) includes accepted inputs, damage, lethal attribution, repair cost and next measures.

| Items | Player decision | Evaluation and improvement |
| --- | --- | --- |
| 1–4 | Wait 2, 5, 8 or 12 seconds | Two seconds matched the reference. Five still defeated the target but took more damage. Eight and twelve ran out of time. |
| 5–7 | Prioritize a flank or newly arriving ram | None defeated its designated target. Ram 127 remains the effective initial target here. |
| 8–12 | Add an archer, spearman or hero | Spearman 133 produced the fastest kill, at about 26.48 seconds, and 4.04 less core damage. Adding the archer sped up the kill but added 39.26 core damage. The other three matched the reference. |
| 13–16 | Aegis, Mark, early or mid-window repair | The abilities matched reference core HP. Both repairs cost 3 wood and restored 30 HP. Cumulative incoming damage matched the reference. |
| 17–20 | Defend Core or staged target switching | None defeated the intended target, and Defend Core did not defeat a ram here. Follow-up should compare switching only after the frontal threat is removed. |
| 21 | Seed-zero Continue gate | Native setup, pause, save and reload reproduced a hidden Continue button. The fix restored the button and loaded all 13 units into the preserved preparation phase. It applies the established numeric seed boundary to this candidate. |

Strategy outcomes were 9 PASS and 11 FAIL, with zero page errors. Failed tactical outcomes and actual hits are preserved. The zero-seed correction passed, as did 125 focused Node regressions. This is not a fresh ten-wave campaign, hardware benchmark or human enjoyment study. A follow-up should hold the effective composition fixed and test the timing and effect of the second target switch.
