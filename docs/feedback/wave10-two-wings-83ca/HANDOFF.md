# 第 10 波先分兩翼再集火

**操作局部有效，西南攔截及通關目標仍未達成。** 同一份[第 9 波原生過關存檔](../wave9-split-d8a6/wave9d8a6-1-save.json.gz)，以候選 `6782a1e7b51829527e7ef451f3655cd1f29d3833`、Chromium 154.0.8037.57、繁中 HUD、1440×900 續玩。兩組都以第 36.02 秒集火（4／4 接令）、「夜巡」、西南三車攔截及相同印記和修理條件開始。兩翼組額外在第 68.02 秒用滑鼠把四車分作兩隊移位，等第 76 秒攻擊落地後重新集火。程式用相同模擬步進並可調攝影機，按地形與遊戲命中判定核對地面點選。未調整遊戲本體。

| 量測 | 單團 | 預先兩翼 |
| --- | ---: | ---: |
| 第 73.62 秒預警出現時，圈內的存活投石車 | 4 | 1 |
| 第 76.00 秒攻擊後存活 | 0／4 | 2／4 |
| 指定分隊對 Boss 的失血貢獻（第 90 秒／全場） | 1281.60／1281.60 | 1281.60／1386.00 |
| Boss 擊破／衝車擊破 | 0／1 | 0／1 |
| 第 90 秒城心失血（未扣修理） | 2601.00 | 2606.72 |
| 城心全場受衝車傷害 | 737.36 | 754.52 |
| 城心失守 | 97.00 秒 | 97.00 秒 |

第 68.02 秒兩道地面移動命令都成功送出，四車接令。東翼先繞至目標附近，於警示出現前停止移動，兩輛都躲過第 76 秒傷害。西北翼 #161 移動途中先於第 68.48 秒死於前一個 Boss 範圍攻擊，#162 抵達原定落點附近，但第 76 秒仍在新圈內約 3.17 格（半徑 3.3），未生還。東翼兩車於第 76.12 秒均接受再集火，分別在 77.40、80.47 秒命中。這個案例能用兩道提前操作取代危急時逐車下令，但兩次提前指令仍是同一個模擬時間戳，未驗證真人時間。西南分隊首次命中及實際傷害相同，失守時間未延後。

**規格待決**　`SPEC_DECISION_REQUIRED`。本次再現實裝倒數 2.4 秒，第 73.62 秒取樣至第 76.00 秒中間約 2.38 模擬秒，正式 GDD §5.4 規定至少 3 秒。沿用既有警示、傷害及移動規則。本輪只驗證此局與選定位置，未證明兩翼路線普遍有效。

**驗證**　Chromium 兩組無頁面錯誤。定向 Node 22 PASS／0 FAIL。歷史全量 31 FAIL 及前次撤離失敗原樣保留，本輪未重跑全量。未驗證全新自然十波、真人操作或實體 GPU。[原始事件](result.json.gz)／[單團警示](control-warning-as-played.png)／[分兩翼下令](wings-orders.png)／[兩翼警示](wings-warning-as-played.png)／[兩翼結局](wings.png)／[回歸](node.tap.gz)／[重跑腳本](run.py)。

**下一步**　回到已實證衝車零承傷的第 45 秒集火基準，保留西南站位，配對驗證一條預警前可避開前次範圍技且仍能接敵的東翼路線；以共同第 90 秒城心承傷及投石車實際命中判定。

# Wave 10 pre-positioned wings

The same native Wave 9 victory save, sealed build `6782a1e7b51829527e7ef451f3655cd1f29d3833`, Traditional Chinese HUD at 1440×900, and Chromium 154.0.8037.57 were shared. The arms used the same 36.02s initial focus order (accepted by four), Night Watch, southwest ram crew, Mark and repair conditions. The treatment issued two native ground-move orders at 68.02s and renewed focus after impact. The runner controlled the camera and simulation clock and validated the move points using the game’s map and pick rules. Game code was unchanged.

Both moves were accepted by both requested units. The east pair found their positions before the warning and survived. Northwest #161 died in the previous zone at 68.48s while moving. #162 arrived near its destination but was still inside the next 3.3-tile radius, at roughly 3.17 tiles, and died at 76s. At the 73.62s warning, four living control units and one living treatment unit were inside their respective zones. The east pair accepted renewed focus at 76.12s and landed hits at 77.40s and 80.47s. This pair used two early orders in place of per-unit emergency actions, but both orders share a simulated timestamp; human action timing was not tested.

Common 90s assigned boss damage was 1281.60 in both arms; full-run values were 1281.60 and 1386.00. Neither arm killed the boss. Both killed one ram and lost at 97.00s. Core HP loss before repairs was 2601.00 versus 2606.72 at the common 90s mark, and lifetime ram damage to the core was 737.36 versus 754.52. Southwest crew damage and first hit were unchanged.

The current 2.4s warning still differs from the GDD §5.4 minimum of 3s, pending SPEC_DECISION_REQUIRED. Neither Chromium arm reported page errors. The targeted Node run passed all 22 tests. Historical whole-suite 31 failures and prior retreat failures remain archived. No fresh full campaign, human acceptance, or physical GPU acceptance was performed.

Next, return to the 45s focus baseline that already prevented all ram damage. Keep the southwest line and compare an east-wing route that starts before the warning, avoids the previous splash footprint and retains effective contact. Judge combat by assigned hits and core damage through the common 90s mark.
