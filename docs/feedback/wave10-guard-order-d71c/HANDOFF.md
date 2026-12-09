# 第 10 波護衛城心命令單因子對照

**護衛城心命令在本局改善防守，兩組仍未通關。** 兩組透過 Chromium 154.0.8037.57，從同一[第 9 波原生過關存檔](../wave10-reserve-05bc/reserved-save.json.gz)進入候選 `5a8491454796272d605206e1369a2be574d147ab`。同樣選救援敕令（`rescue_writ`），保留第 45 秒四車集火、西南攔截與修理條件，從 38／40 人口及空佇列訓練同一名護衛。唯一主動差異為其中一組對新護衛下達「護衛城心」。瀏覽器透過正式介面發令，測試程式控制攝影機與模擬步進。原始事件每 0.25 秒讀回位置，並逐幀記錄觀察到的目標切換。

| 實測 | 訓練護衛、未指定護衛城心 | 訓練護衛、指定護衛城心 |
| --- | ---: | ---: |
| 第 90 秒城心累計失血（未扣修理） | 3046.68 | 2375.28 |
| 第 90 秒城心受到衝車傷害 | 765.00 | 0 |
| 全場城心受到衝車傷害 | 1029.28 | 0 |
| 第 90 秒 Boss 失血 | 1324.32 | 1189.88 |
| Boss／衝車擊破 | 0／1 | 0／2 |
| 城心失守 | 93.13 秒 | 105.13 秒 |

- **意圖、送出及接受。** 兩組訓練皆扣 57 食物、41 金，排入 2 點人口，護衛 #369 於備戰 16.67 秒從相同位置出現。指定組的 HUD 命令讀回 `protectedId=1`，無指定組依預設行動。
- **執行及實際效果。** 無指定時，新護衛在第 55 秒前仍位於兵營出口附近 (16.50, 30.92)。指定組在開波前已移到 (24.25, 30.75) 並保留命令。兩組三輛衝車首次觀察到的目標皆為城心，後續都曾轉向其他單位。無指定時 #397 於第 76.23 秒首次命中城心，全場衝車承傷皆來自它。指定組此前後 #397 仍曾以城心為目標，未命中城心。第 74.92 秒 #397 位置分別為約 (22.92, 30.18) 及 (20.23, 31.62)，同一西南集火規則也選到了不同首戰衝車。護衛分別在第 61.53 與 65.97 秒首度實際命中，全場直接傷害為 19 與 23，皆未擊殺敵軍、皆存活。路徑與接戰差異有紀錄，尚未隔離碰撞、選敵或其他間接機制。
- **判定與保留。** 第 90 秒累計城心少失血 671.40、延後失守 12.00 秒；第 90 秒前對 Boss 少造成 134.44 傷害。這是單一存檔的一組配對，未驗證其他種子、真人操作、完整戰役或 GPU。無遊戲程式或規格變更。2.4 秒預警與 GDD 至少 3 秒仍為 `SPEC_DECISION_REQUIRED`。

Chromium 無頁面錯誤，定向 Node 40 PASS／0 FAIL。先前戰役 FAIL 與歷史全量 31 FAIL 保留，未重跑整套。[原始配對、路徑與目標](result.json.gz)／[未指定畫面](unassigned-assigned.png)／[護衛城心畫面](guard-core-assigned.png)／[西南接敵](guard-core-contact.png)／[護衛組結局](guard-core.png)／[定向 TAP](node.tap.gz)／[重跑腳本](pair.py)。

**下一步**　保留這份原生存檔、護衛城心和西南攔截，先從已封存的承傷事件找出最後失守的 Boss 普攻或範圍技壓力，再選一項既有介面可執行的反制。

# Wave 10 guard-core order, matched single-variable comparison

Both Chromium 154.0.8037.57 arms used the same native Wave 9 victory save, candidate `5a8491454796272d605206e1369a2be574d147ab`, Rescue Writ, 45s four-mangonel focus, southwestern interception and repair conditions. With 38/40 military population and an empty queue, each paid 57 food and 41 gold for the same guard. Unit #369 spawned at the same point and 16.67s into preparation in both arms. The one assigned difference was the native guard-core command. The runner controlled camera and stepping and recorded position every quarter second and observed target changes every frame.

The guard-core command was accepted with protectedId 1. Before the wave, the ordered guard reached approximately (24.25, 30.75), while the unordered guard remained near (16.50, 30.92) until contact. All three rams initially targeted the core in both arms. Later targeting and paths diverged. At 74.92s ram #397 was at roughly (22.92, 30.18) versus (20.23, 31.62). It was the sole source of ram damage to the unordered core and first hit at 76.23s. It also targeted the core in the ordered run but did not hit it. The same southwest algorithm engaged a different first ram. First direct guard hits were 61.53s versus 65.97s, and lifetime damage was 19 versus 23. Both guards survived and secured no kills. The run does not isolate an underlying collision or AI mechanism.

Gross core loss by 90s was 3046.68 versus 2375.28; ram damage was 765 versus zero by 90s and 1029.28 versus zero overall. By 90s boss HP loss was 1324.32 versus 1189.88. Neither killed the boss. One versus two rams were removed. Both runs lost, at 93.13 versus 105.13 seconds. This was one paired native-save continuation, without other seeds, human evaluation, a fresh campaign or hardware GPU testing. No gameplay rules changed. The 2.4s warning versus the formal 3s minimum remains SPEC_DECISION_REQUIRED.

Chromium reported no page errors; 40 targeted Node checks passed. Earlier battle failures and 31 historical whole-suite failures remain archived. Next, retain the core-guard and southwest line, inspect recorded boss damage near defeat, and select a single counterplay through the existing UI.
