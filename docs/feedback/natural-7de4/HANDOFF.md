# 進度 2/31，待續

CAS v744 NATURAL-HUD-CAMPAIGN-7DE4。正式整合 2cd6f099d72a980bfa24dd7ae0f79676918884e8，HUD 候選 1065f23b7745db02e69d5cc66683f9132d4f2cc0。只提交驗收資料。下列路徑以本目錄為準。

## 1. 同一手動目標自然死亡後的 HUD 驗收 PASS

以 b5c04db9116632c7e17dde5ba48928e3eda2f9c3 的 docs/feedback/integration-hud-audit-641c/input.json.gz 續玩。以唯讀遊戲資料找出可點擊、血量低的敵人，滑鼠右鍵下令，遊戲原有傷害結算。Chromium 以 1/60 秒步進。主將 #431 指定刀盾兵 #410，119.200 秒剩 8 HP，119.217 秒死亡，主將改為自動鎖定 #395，選取欄即轉成「戰鬥中」。保留候選的手動與自動區分。逐幀依據 target.json；before.png 是下令後，after.png 是死亡後。未歸因擊殺者，未測真人辨識。舊 #418 案例維持未定。執行 python check.py 網站根目錄 原生存檔。

## 2. 戰役候選相依性盤點完成

執行 python dependencies.py。完整來源 SHA 及雙向檢查輸出見 dependencies.jsonl。33 個既有變更作為一項盤點。以整合基底靜態檔案在暫存目錄逐一執行 git apply --check，未套用任何變更。城心維修 91aa8e00、恩賜續玩 b0638854、指定目標 f3a66f0、戰時輪替文案 bc4f61c5 共四個變更可各自通過正向檢查。其餘 29 個需要檢視差異，條頓住房 f136f2b0 具體卡在 js/game.js:1069。反向無完整匹配。僅判定文字相容性，不能推斷功能缺失或組合驗收通過。優先比對城心維修與恩賜續玩的依賴，待授權才整合。這批資料與歷史 31 項 FAIL 是不同集合。

## 待續與限制

正式整合由第一波開局，條頓、灰燼地圖、Riftwatch7DE4，預設自動管理，戰鬥每十秒嘗試 Q/E，選第一張並確認。原腳本漏按領取，保留 missing-claim.json。修正後 python check.py 整合版網站根目錄，0.05 秒步進，第三波 179.4 秒敗北，campaign.json 與 campaign.png。未算完成。先定位第三波 110 至 130 秒城心從 2858.76 降到 724 的攻擊來源，建立新防守假說再測。下輪補原生存檔與逐擊資料。

兩個網站根目錄分別執行 node --experimental-vm-modules 本目錄/compile.mjs 暫存快取目錄，Node v24.19.0 靜態入口 20 模組編譯、V8 快取載入、連結通過，見 base-compile.log、compile.log。屬階段驗證。正式 Playtest 缺維護者指定 KNOWN-ISSUES.md 路徑、來源 SHA 與適用版本確認，RESUME_BLOCKED_APPROVAL。未合併、未發布。
