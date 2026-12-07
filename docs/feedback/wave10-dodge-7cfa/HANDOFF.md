# 第 10 波預警撤離與重新集火

**局部操作有效，雙線防守與戰役仍未通過。** 封存的第 9 波原生過關存檔在 Chromium 續玩。兩組同用 `158915b278bea7e0233337702d701895be0dc585`、首次可見即集火（第 36.02 秒）、「夜巡」、西南攔截、相同印記與修理條件。差異是看到本次危險圈後，將四輛投石車各自右鍵撤離，落地後將存活者重新集火。遊戲滑鼠輸入與命令路徑均照常。自動化固定模擬步進、攝影機與操作觸發時間，並透過地圖、命中判定及可行走地形挑選落點。四次點選在同一個模擬時刻完成，不能把反應時間當成人類可做到的證據。

- **預警與命中。** 第 73.62 秒在原測試攝影機可見紫圈及 `2.4s` 倒數。到第 76.00 秒受擊相隔約 2.38 個模擬秒。紫圈半徑 3.3 格；出現時四輛車距圓心約 0、0.79、0.79、1.25 格。事件讀回確定來源 Boss #395，傷害種類為 `zone`。聚焦視角的滑鼠提示會遮住倒數一帶，原視角畫面仍可辨識。未做真人可讀性驗收。
- **撤離與重接敵。** 第 73.92 秒四輛各自收令，第 76 秒原地組 0／4 存活，撤離組 2／4。#140 在第 75.92 秒曾到 3.45 格，命中時回到半徑內的約 3.29 格。原因待查，事件本身不足以判定是讓路、尋路、落點補正或其他移動行為。第 76.12 秒兩輛存活車都接受再集火，並於第 77.62、78.32 秒各自命中。最初共用落點試跑沒有找到四車可用的直達落點，未送出命令，另存原始結果。
- **防守結果。** 截至共同第 90 秒，四輛指定分隊對 Boss 實際傷害 1281.60 → 1420.80，城心累計失血（未扣修理）2601.00 → 2616.15。兩組都未擊破 Boss，西南分隊均擊破 1／3 輛衝車。城心受到的衝車傷害為 737.36 → 685.73，兩組都在第 97.00 秒失守。部分投石車成功活下來並恢復攻擊，整體防線未扳回。
- **SPEC_DECISION_REQUIRED。** 活躍候選倒數設定為 2.4 秒，正式 GDD 第 5.4 節寫至少 3 秒。保留兩者的差異，待正式規格裁決。本輪依授權未變更預告、移動、Boss 或傷害。
- **驗證。** Chromium 配對兩組無頁面錯誤。定向 Node 初次未載入 DOM fixture，5 個檔案在測試啟動時失敗，保存原輸出。加載專案既有 DOM fixture 後 33 PASS／0 FAIL。前輪全量 31 FAIL 原樣保留，未重跑。這是原生存檔的自動化續玩；未做全新十波、真人或實體 GPU 驗收。

[配對原始事件](result.json.gz)／[共用落點試跑](group-attempt.json.gz)／[原視角預警](warning-as-played.png)／[聚焦預警](warning-centered.png)／[撤離組結局](retreat-end.png)／[重跑腳本](run.py)／[Node 初次輸出](node-missing-dom.tap.gz)／[Node 加載 DOM 的輸出](node-with-dom.tap.gz)。

**下一步**　同原存檔優先試在預告前把集火分隊拆成兩翼。測量下一次紫圈內有幾輛、是否需要手忙腳亂逐輛下令、以及西南攔截與第 90 秒城心承傷。先用既有操作完成配對，再評估任何規格提案。

# Wave 10 warning retreat and renewed focus

The matched Chromium arms used the same native Wave 9 win save, sealed candidate `158915b278bea7e0233337702d701895be0dc585`, 36.02s manual focus, Night Watch, southwest crew, Mark and repair rules. The intervention was individual ground movement when the warning appeared and a renewed focus order after impact. Native mouse input issued orders. The script controlled the camera and simulation time and selected endpoints using map geometry, hit testing and walkability. Four move orders shared one simulated timestamp, so the reaction time is not a claim about human feasibility.

The original test view showed a purple hazard and a 2.4s countdown at 73.62s. The 3.3-tile radius zone hit at 76.00s, about 2.38 simulated seconds after the capture. The trace confirms boss #395 and zone damage. Hover text can obscure the countdown in the centered view. Human readability is untested. An initial shared-endpoint trial sent no order because it found no eligible shared direct destination; its original result is archived.

All four units accepted separate retreat orders at 73.92s. Two survived the 76s impact, versus none in the control. Mangonel #140 sampled at radius 3.45 near 75.92s and returned inside at approximately 3.29 when struck; the cause is unverified. Both survivors accepted renewed focus at 76.12s and hit at 77.62s and 78.32s. Assigned boss damage through the common 90s window rose from 1281.60 to 1420.80, while gross core HP loss increased from 2601.00 to 2616.15. Neither run killed the boss, both killed one of three rams, and both lost at 97.00s. Whole-run ram damage to the core was 737.36 versus 685.73.

SPEC_DECISION_REQUIRED tracks the 2.4s implemented delay versus the formal GDD §5.4 minimum of 3s. No warning, movement, boss or damage rules changed. No page errors occurred. The first Node invocation failed to load five files because the DOM fixture was absent; the fixture-backed targeted run passed all 33 tests. Both outputs and the previously archived 31 whole-suite failures are preserved. Fresh full-campaign, human and physical GPU acceptance remain untested.

Next, test splitting the focus group into two flanks before the warning from the same save. Compare exposure, necessary micro, southwest interception and core HP loss at the common 90s mark using existing controls.
