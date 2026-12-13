# 第十波改令與目標失效驗收

整合版 2cd6f099d72a980bfa24dd7ae0f79676918884e8。候選 0e9451a62683d777efa8208a16ce0472fc5ef847 繼承該基底。核對 v2.4 Strategy e77e0a3、基底的 GDD Issue 8 主將規則，以及 v741 認領表後，以獨立 CAS v742 認領 HUD-REORDER-QA-C472，只新增 QA 證據。

- 同一個第十波存檔、相同座標，以 Chromium 繁中介面操作。主將 #431 在 120.100 秒指定弓騎兵 #418。120.117 秒改令固守的第一個更新幀，目標清空，畫面回到「固守陣地」。敵軍仍存活。再按右鍵，同一敵軍的名稱重新出現。PASS。
- 觀察 20 模擬秒後，#418 還有 93.4 HP。自然死亡 INCONCLUSIVE。初版腳本誤以為必定取得死亡前一幀，產生 KeyError，保存 natural-only.json 與原始錯誤末段。
- 獨立重播在相同觀測窗口後對 #418 呼叫既有 applyDamage 產生受控死亡。主將仍被選取，當次 HUD 更新已顯示「戰鬥中」，引擎自動鎖定另一名同兵種 #414，manual=false。下一幀顯示「固守陣地」。受控失效 PASS。未判定自然擊殺者、城心減傷或真人反應時間。執行 replay.py 的參數是 b5c04db 的 docs/feedback/integration-hud-audit-641c/input.json.gz。
- 整合版與候選樹均無根目錄 KNOWN-ISSUES.md。整合版 docs/GAMEPLAY-ACCEPTANCE.md 及 docs/evidence/strategy-v2/acceptance.json 可追溯歷史失敗與樣本限制。3779c5d50876cb2e28590b9d250fb355fc0f8e38 及 2f475e2fac1d3b98e01a6292021d76420312da41 的同名文件明載僅限各自實驗版。本輪查到的文件中，沒有將這些清單指定給本候選正式打包的核准紀錄。保留既有打包 FAIL，分類為基底檔案與工具輸入不相符。沒有複製或補造檔案。
- 下一步由整合維護者指定正式打包應引用的已知問題清單及適用版本。現有兩項 HUD 修正的整合與正式 Playtest 仍待驗收。
