# 內部候選 6/31

延續 b9fb9d083bf82fe8df166908dbf9ab3ecbb59cff 的四項。CAS v748 WAVE3-RESTORE-B3D7，程式 6a5382181a38fc3be871db46c6c40b61ed69814b。移植既有 020042a4 的交通狀態與 530b4ed2 的投射物、作用區存讀；補存 gatherSoundAt 與撤退入口。維持 v1，舊存檔只能使用既有資料。

## 5. 第三波存讀造成戰況分歧，已修正

Chromium 154，條頓灰燼地圖 Riftwatch7DE4，第一波開始，每十秒 Q/E，前兩波選火油罐、青銅誓約。第三波第 100 秒以遊戲原生快照分成持續與還原兩路，皆每幀 0.05 秒，後段同步呼叫相同 Q/E 技能。見 before、partial、after 的 JSON 與原始 gzip。舊版快照沒有 16 份路線和 3 枚飛行中的投射物，初始位置相同，#99 第一幀位移分歧，#117 第 7 幀生命分歧，城心第 14 幀分歧。before 的 RNG 第零幀只是 32 位元有號與無號表示差異，後續以 >>> 0 比對。兩路皆無排隊或作用區。

部分修正仍缺採集回饋計時，提前產生粒子使亂數序列第一幀分歧。regression.mjs 逐項移除狀態的結果見 regression.log。完整修正 600 幀監測的座標、目標、血量、冷卻、行為、受阻計時、亂數與城心無差異。第 130 秒持續遊玩 724，舊讀檔 2818.41，部分修正 707.86，新讀檔 724。menu.json 為主選單按繼續、鍵盤 Q/E 的獨立驗證。此結果限這 30 秒。下一步以修正後的 after.gz 重新設計第三波分兵，優先驗證提前接敵和遠近分配。

## 6. 首領打擊預警存讀時消失，已修正

第十波 b5c04db 的 docs/feedback/integration-hud-audit-641c/input.json.gz 自然產生 #395 預警。zones-before.log 保留原始失敗。zones-after.log 驗證 180 幀作用區、單位和城心生命，結算後讀檔不重複扣血。boss.json 及 boss.png 記錄另開 Chromium 分頁由主選單進入，已過 0.5333 秒保持原值，後續打擊已結算。沿用 2.4 秒，與 GDD 3 秒差異維持 SPEC_DECISION_REQUIRED。

## 重現

從根目錄設定 p=docs/feedback/restore-b3d7，input 為上列第十波存檔。輸出名稱請用新名稱。

- python "$p/replay.py" . verify
- python "$p/menu.py" . "$p/after.gz" verify-menu
- node "$p/regression.mjs"
- node "$p/zones.mjs" "$input"
- python "$p/menu.py" . "$input" boss
- node --experimental-vm-modules docs/feedback/natural-7de4/compile.mjs /tmp/b3d7-cache
- sha256sum --quiet -c "$p/resources.sha256"

實際由程式 SHA 匯出 index.html、styles.css、js、assets，以上輪 compile.mjs 副本編譯及連結 21 個模組，26 個資源符合。Recovery 採樣時有待提交的編譯紀錄與校驗清單。正式發布暫緩，正式封裝 BLOCKED_MAINTAINER_APPROVAL，待維護者指定適用版本及已知問題清單來源。剩餘 25 項，未驗收全十波。
