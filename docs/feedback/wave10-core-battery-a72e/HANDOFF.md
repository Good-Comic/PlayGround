# 法蘭克第十波：首領擊破與城心存活

從第九波結束的原生存檔選擇碎片砲彈，維持西南三砲攔截、雙工坊增援及城心維修。第 127.02 秒，復活主將以 E 取得 60 點神盾。相同基準原本首領剩 11.16 HP；這場第 150.77 秒由投石車 #142 擊破首領，衝車對城心傷害為零。但先前已預警的範圍攻擊於 151.17 秒結算，城心失守。配合另一組維修節奏能撐過這一擊，第 152.80 秒仍敗於騎射手 #421，殘軍 25。首領擊破 PASS，兩場戰役 FAIL。原始結果及截圖一併保存。

這是以同一遊戲版本用 Chromium 鼠鍵執行的自動操作，模擬時鐘以固定步長推進。選兵、指令及生產透過遊戲介面。這些結果不能衡量真人的操作負擔。screen-native 與 postboss-native 來自另一次讓村民移動牽制的自然存檔續玩；讀檔測試應與同場連續操作分別記錄。正式整合未變更。其他試驗的原始失敗證據保留於同目錄。

# Frankish Wave 10: boss kill and core survival

The native Wave 9 boon save, Fragment Shells, three southwest interceptors, two replacement workshops and normal repairs were retained. At 127.02s the revived hero activated 60 shield via E. The archived baseline left 11.16 boss HP; mangonel #142 killed the boss at 150.77s, with zero core damage from rams. The previously telegraphed strike resolved at 151.17s and destroyed the core. A different repair cadence survived that strike but horse archer #421 ended the run at 152.80s with 25 enemies remaining. Boss kill passed; both campaigns failed.

The Chromium runs used normal mouse/keyboard commands and deterministic simulation steps; human reaction difficulty was not measured. The screen and postboss native snapshots came from a separate run with a villager movement screen. Native reloads are distinct from uninterrupted combat. Original failed records are retained here. Formal gameplay integration is unchanged.

## 已驗證通關：保留兩門砲壓制騎射手

從本目錄的 `screen-native.json.gz`（第 118.02 秒，村民地面移動指令已送出）使用 Chromium 154.0.8037.57 正常讀檔。兩門西側增援投石車 #402、#430 先後接下六次騎射手集火命令；西南三砲保留攔截工作，到第 131.27 秒才轉向首領。持續一般維修，復活主將施放神盾。第 156.65 秒 #434 的砲擊擊破首領，剩餘砲隊依射程及敵軍密度分配目標，第 161.70 秒城心剩 106.15 HP，觸發第十波勝利。結算畫面顯示十波及 New Game+。仍有三名民兵與一名騎射手，符合正式殘餘威脅門檻。這組沒有在第 142 秒發出強制回頭命令，以實際收據為準。

證據：`native-victory.json.gz`、`native-victory.py`、`victory.png`。輸入原生 JSON 的 SHA-256 為 `eb7fd76841114c9d06e0ac3c811a58a946774812e77b0627296ed9eb36e5c0c0`。測試基底為 `f969a0778f9b8544d67eab46da980e91d4f929dc`。這證明原生讀檔可勝，未驗收真人反應時間。每約一個模擬秒維修仍是明顯的操作成本。

## Verified native-save victory

Chromium loaded the original snapshot at 118.02s. Western reserve mangonels #402 and #430 accepted six anti-rider assignments while the southwest section kept intercepting rams and transferred to the boss at 131.27s. Ordinary repairs and the revived hero's shield remained in use. Mangonel #434 killed the boss at 156.65s. The artillery then distributed targets by reach and density. At 161.70s the core had 106.15 HP and the ten-wave victory screen with New Game+ appeared. Three militia and one horse archer remained, within the game's final threat threshold. No explicit 142s rejoin order was recorded. See the archived raw trace and screenshot above. Fixed-step HUD automation did not measure human reaction time or establish that the repair workload is enjoyable.

## 從第九波結算連續打完第十波

同版本與相同戰術從封存的第九波恩賜畫面開始，中途未讀檔。第 156.65 秒由 #434 擊破首領，第 161.70 秒以 106.15 HP 城心完成十波；整個第十波衝車對城心傷害為 0。兩種進入方式的終局一致。證據為 continuous-victory.json.gz、continuous-victory.py 與 continuous-victory.png。

The full final wave also passed from the native Wave 9 boon screen without a mid-wave reload. Unit #434 killed the boss at 156.65s, the 10-wave victory occurred at 161.70s with 106.15 core HP, and no ram dealt core damage. Both entry points reached the same recorded outcome.
