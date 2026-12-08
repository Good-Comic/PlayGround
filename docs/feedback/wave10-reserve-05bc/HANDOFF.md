# 第 10 波備戰前保留人口與護衛配對

**成功重建原生對照；單名護衛改善防守，兩組仍未通關。** 從同一戰役[第 9 波第 45 秒原生存檔](../wave9-defense-b170/checkpoint45.json.gz)接續。透過暫停選單關閉軍事總管，沿用城心防禦及兩隊混編集火，於第 103.13 秒過關，城心 3522.08 HP，保留原七輛投石車、軍事人口 38／40、軍事佇列 0。用結算介面的存檔按鈕留下[新原生存檔](reserved-save.json.gz)。原本滿人口存檔保留。

以候選 `00e76b0db5110b0397353ba088b19e62e262e10b`、Chromium、自動步進與一般滑鼠鍵盤，從新存檔分兩組。新結算的選項沒有「夜巡」，兩組都選 `rescue_writ`，沿用第 45.02 秒四車集火、備戰西南三車與相同反應式攔截及修理條件。新基準和舊「夜巡」基準的兵力與恩賜不同，僅比較本輪兩組。

- **意圖 → 送出 → 接受。** 增援組以兵營訓練一名護衛支援城心。備戰起點兩組各有約 170.33 食物、2833.14 木、2285.65 金、2042.43 石。正式命令扣 57 食物、41 金，佇列增加 2 點軍事人口。
- **執行 → 效果。** 第 16.67 秒，護衛 #369 完成，離開波約 13.33 秒，場上軍事人口達 40。用 HUD 指定護衛城心 #1，實測接令且開波時仍有該命令。第 65.97 秒首次有效命中衝車。全場 23 次直接命中合計 23 點傷害，護衛存活，無直接擊殺。兵力變化後衝車的接戰與目標也不同，這個單局對照不足以將承傷差額歸因於護衛傷害或單一 AI 行為。

| 量測 | 無增援 | 加一名護衛 |
| --- | ---: | ---: |
| 至第 90 秒城心失血，未扣修理 | 3582.08 | 2375.28 |
| 至第 90 秒 Boss 失血，全部來源 | 967.88 | 1189.88 |
| 至第 90 秒城心受到衝車傷害 | 1377.00 | 0 |
| 全場城心受到衝車傷害 | 1377.00 | 0 |
| 全場 Boss 擊破／衝車擊破 | 0／1 | 0／2 |
| 城心失守 | 90.00 秒 | 105.13 秒 |

**驗證與限制**　相同存檔單次配對，兩組未通關且無 Chromium 頁面錯誤。Node 定向 29 PASS／0 FAIL。保留歷史戰役失敗與全量 31 FAIL，未重跑整套。未做真人或實體 GPU 驗收。實裝預警 2.4 秒與 GDD 至少 3 秒仍為 `SPEC_DECISION_REQUIRED`。程式、資源規則、人口上限、兵種與預警未變更。

[第 9 波事件](wave9-result.json.gz)／[第 10 波原始配對](wave10-result.json.gz)／[軍事總管關閉畫面](steward-off.png)／[訓練佇列](guard-queued.png)／[護衛城心命令](guard-assigned.png)／[護衛組結局](guard.png)／[定向 TAP](node.tap.gz)／[重建腳本](reserve.py)／[配對腳本](pair.py)。

**下一個接續點**　沿用這份 38／40 原生存檔，把「訓練同一護衛後是否下令護衛城心」作獨立配對，查看首批衝車目標與城心承傷能否解釋本輪差異。

# Wave 10 population reservation and guard comparison

The archived native Wave 9 at 45s checkpoint was continued through Chromium. The military steward was turned off with the pause menu, and the established two mixed squads and core defense cleared the wave at 103.13s. The core retained 3522.08 HP, the seven mangonels survived, and military population and queue were 38/40 and zero. The normal settlement save button produced the new shared archive. The original full-population archive is preserved.

Both arms used candidate `00e76b0db5110b0397353ba088b19e62e262e10b`, native mouse/keyboard commands and fixed stepping. The new settlement did not offer Night Watch; both arms chose Rescue Writ, issued the 45.02s focus order and staged the southwestern crew. They shared the same reactive interception and repair rules. Compare these two arms rather than the earlier Night Watch baseline.

Training one Elite Guard cost 57 food and 41 gold and reserved two military slots, from common starting resources of about 170.33 food, 2833.14 wood, 2285.65 gold and 2042.43 stone. Unit #369 completed at 16.67s into preparation with 13.33s remaining. It accepted the native guard-core order, held that order at wave start, and did first actual damage to a ram at 65.97s. It survived, with 23 damage from 23 direct hits and no credited kills. Changes to enemy contact and targets accompanied the additional unit; this single pair does not attribute the full observed reduction to direct guard damage or a specific AI interaction.

Gross core HP loss by 90s was 3582.08 versus 2375.28. Boss damage from all sources was 967.88 versus 1189.88. Ram damage to the core was 1377.00 versus zero at 90s and for the whole run. One versus two rams were killed. Both arms lost and neither killed the boss. Survival was 90.00s versus 105.13s.

Chromium reported no page errors. All 29 targeted Node checks passed; prior battle failures and historical whole-suite 31 failures remain archived. Human and physical GPU acceptance were not performed. The 2.4s warning versus the GDD's 3s minimum remains SPEC_DECISION_REQUIRED. Game code, economy rules, population, unit balance and warnings were unchanged. The archived raw traces, input, screenshots and commands are linked above.

Next, reuse this 38/40 save and compare training the same guard with versus without the guard-core order, examining early ram target selection and core damage.
