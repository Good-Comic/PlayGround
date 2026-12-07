# 第 10 波備戰預置攔截

**判定：雙線攔截具體有效，戰役驗收仍為 FAIL。** 同一份[第 9 波原生過關存檔](../wave9-split-d8a6/wave9d8a6-1-save.json.gz)，使用候選 `157d0fa52c7ec2a648c1cee82f834befa8a19d02`、實際 Chromium 154、繁中 HUD、1440×900。兩組都從遊戲的繼續按鈕進入，選「夜巡」、以滑鼠點選同一支 Boss 分隊和同一支衝車分隊，並採用相同的索敵、印記、修理判斷。僅預置組在第 10 波的 30 秒備戰期按右鍵，把三輛投石車命令移向城心西南方 (15.5, 30.5)。程式控制模擬步進與攝影機，讀回事件及執行狀態。兵力、遊戲規則和數值均由原生遊戲處理。

| 實測 | 原位 | 備戰預置 |
| --- | ---: | ---: |
| 首次對衝車發令、三輛投石車接令 | 59.02 秒 | 57.02 秒 |
| 分隊首次造成衝車失血 | 63.50 秒 | 58.83 秒 |
| 三輛分隊投石車對衝車造成的實際失血 | 342.60 | 561.80 |
| 首輛衝車擊破、其餘結果 | 88.75 秒；共 1／3 輛 | 80.43 秒；101.87 秒再擊破一輛，共 2／3 輛 |
| 城心實際受衝車傷害 | 1184.12 | 0 |
| 城心實際受兩名 Boss 合計傷害 | 1854.56 | 2531.00 |
| 城心總失血（計入多承受一段時間的傷害，修理另計） | 3582.08 | 3612.08 |
| 城心累計修理 | 60.00 | 90.00 |
| 結局 | 93.48 秒，失守 | 105.88 秒，失守 |

兩組均觀察到三輛分隊投石車命中衝車；分隊傷害是來源歸因，含範圍傷害。集火接受時先記錄人工攻擊目標，命中時才計入造成的傷害。預置組開波時 206 抵達目標附近且結束移動，137 在目標附近仍有重試，142 離自己的陣形點約 1.67 格並仍在移動。三輛已在西南側，但三輛精確抵達的判定為 FAIL。戰役沒有勝利，對照組剩兩輛衝車、預置組剩一輛；兩組都未擊破 Boss。較長的存活時間讓預置組遇到額外攻勢，因此全段總承傷不能用來解讀個別敵人的即時傷害率。

**證據**：[原始配對事件](result.json.gz)／[重跑腳本](run.py)／[原位接敵](control-contact.png)／[備戰下令](intercept-prep.png)／[預置後接敵](intercept-contact.png)／[預置組失守](intercept.png)。首次試跑的集結點未通過空地點選檢查，該次試跑未納入配對；正式場次的兩組都使用點選驗證後的同一腳本。Chromium 頁面錯誤 0。定向 Node 75 PASS／0 FAIL（[原始 TAP](node.tap.gz)）。先前全量 31 項失敗沿用原始封存，這輪未重跑。未做人類或實體 GPU 驗收。

**下一步**　沿用有效的西南預置和同一份存檔，在第 30 秒 Boss 首次出現至第 45 秒間，以現有操作提早集中火力。配對檢查兩名 Boss 的累積承傷、首個擊破時間和投石車存活數，同時確認西南攔截仍有效。

# Wave 10 staging and interception

Both Chromium trials used the same native Wave 9 victory save, candidate commit, Night Watch, manual selection groups and action rules. The only assigned intervention was moving three mangonels southwest during preparation. Browser automation controlled the camera and time step. Actual orders used the game's mouse and keyboard routes. No live game rules or balance changed.

The staged crew delivered first damage at 58.83s versus 63.50s, removed two rams versus one, and kept ram damage to the core at 0 versus 1184.12. Both arms lost at 105.88s and 93.48s respectively. The two bosses were never killed and remained the largest source of core damage. Only one staged unit had settled near its formation destination by the start. All three dealt ram damage later. Totals over different survival windows cannot establish a change in enemy damage rate.

The initial input attempt failed the ground-pick check and was excluded. The valid browser pair had zero page errors. The targeted Node run passed 75 tests. The previously archived whole-suite failures, human play, and physical GPU acceptance remain outside this run.

Next, keep the effective southwest staging and use existing controls to focus a boss between its 30s arrival and the previous 45s focus, checking boss removal, the siege crew's survival and retained ram interception.
