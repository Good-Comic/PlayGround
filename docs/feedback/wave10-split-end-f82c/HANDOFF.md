# 整合候選第十波實戰

基底 e0cf8be1a660204ad610efe22705be4ff8dee4d2，承接正式整合 2cd6f099d72a980bfa24dd7ae0f79676918884e8。兩份原生存檔取自 ad4badc260ab94a37e7e71f3230c7523d0c10976，分別為 wave10-core-battery-a72e/screen-native.json.gz、wave10-farwatch-split-e23f/wave9-native-end.json.gz（均在 docs/feedback 下）。每場以獨立 Chromium 設定檔載入唯讀複本，只在整合鍵放置原始 JSON。play.py 的三個參數依序為網站根目錄、壓縮存檔、證據輸出目錄。遊戲按固定步長推進，戰術命令以滑鼠、鍵盤及 HUD 發出。沒有調整遊戲規則。

第 118 秒續玩，兩門增援砲在第 118 至 142 秒之間對騎射手命中 11 筆，共 289.40 HP；衝車對城心零傷害，仍於 173.10 秒失守。從第九波選破片彈開戰，首次沿用舊增援編號，在觀察窗口沒有對應命中。保留該場；辨識改用西側在場增援、同時最多兩門後，在該窗口命中 19 筆，共 413.40 HP，但衝車對城心造成 1377 傷害，城心於 176.63 秒失守，首領剩 3368.40 HP。兩種存檔起點皆有實際敗北畫面。本輪只代表所測打法。精確原打法還依賴此候選未提供的護衛命令與維修入口。

候選 UI 的建築指令清單沒有城心維修；原通關交接的完整波次有 124 次有效維修。本候選底層維修另外經 Node 受控重現：城心缺 2000 HP，木材 500，呼叫一次扣 200 木卻只恢復 30 HP。這筆扣款沒有發生於上述實戰。修正整合依賴後應用同存檔驗證；目前不能將任一落差單獨視為敗因。恩賜回歸 2/2 PASS。完整戰果 FAIL。

## Integration candidate, Wave 10

Two isolated Chromium contexts loaded exact copies of the archived native saves under the integration storage key. The 118s resume produced 11 reserve battery hits on horse archers (289.40 HP during 118–142s) and no ram damage to the core, but ended in defeat at 173.10s. A continuous wave starting from the Wave 9 boon initially used archived reserve IDs, which yielded no corresponding hits in the window; that run remains archived. Selecting up to two live western reinforcements by position produced 19 hits and 413.40 HP of rider damage, but rams dealt 1377 core damage. Defeat came at 176.63s with 3368.40 boss HP. The original winning policy's guard and repair controls are unavailable here. These results do not establish impossibility. The executable repair probe separately confirms a 200 wood debit for only 30 HP when the core lacks 2000 HP. That charge was not incurred in these HUD runs. Boon regression passed 2/2. No runtime or public branch changes.
