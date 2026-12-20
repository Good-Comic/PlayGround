# 付款後的出兵阻塞

基底 396401a311ee5b5b0b01ba5e4fb5d5814795fe78。NEXT-TASKS 的 B1-RALLY 指向 2a0da8a7。該候選已證明右鍵、旗標、清除、資源採集與新兵抵達，見 docs/STRATEGY-V2-EXECUTION.md 第 66 行。docs/reviews/B1-RALLY-01.md 仍待整合，舊混合效能 89.659% FAIL 保留。正式 Gameplay Integration 2cd6f099 及本基底只有集結點欄位，未合併 B1，未接管其他生產視覺任務。

重用 B1 受阻測試及 55e2f278 的先檢查部署位置做法。保留既有半徑、位置搜尋與隨機出口方向，成功後才分配編號與初始化單位。受阻時隊首維持零秒，原有倒數列改顯示等待，避免第二處靜態倒數誤導。另修復薩拉森市場產金後跳過整個訓練佇列。未改成本、人口、尋路或集結規則。

- baseline.mjs 原版 FAIL 見 before.txt.gz。browser.py before 使用隔離 Chromium 及真實訓練按鈕，封閉地形後沒有新兵，隊首消失且誤計一次。browser.py after 四語各連續阻擋 30 次，無新增編號或誤計。解除後只出一人，另測市場產金與訓練並行。first-fail.txt 及 resource-probe.txt 保留資源比對失敗，原始餘額相等為 False，農田收入正好 9.6，最終逐項核對收入及其他資源不變。
- paid.mjs 受控兵營、城心、市場。market-before.txt.gz 初始測試移除人口容量導致無法付款，復原城心住房後 market-base.txt.gz 顯示市場倒數卡在 8 秒，修正後見 paid.txt。regression.txt 含 B1 阻塞、戰鬥、導航經濟及恩賜回歸。
- stress.mjs 在 100／200 個單位中以 64 人封鎖狹窄可部署區，300 次單棟重試後移開，僅部署一次。water.mjs 為全水地形控制組。僅 Node 建築更新時間，非整幀、Windows GPU 或 B1 正式效能驗收。沿用 bb2ab3ff 的 docs/feedback/natural-7de4/compile.mjs。
