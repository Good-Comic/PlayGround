# 六項工作：四個控制缺陷修正與兩種部署驗證

SCHEDULED_RESUME_EXECUTED。從v463、1565e484137867b59e912ef560ed4c9649098327合法接續。本輪完成四個已重現的實際控制缺陷修正，以及「第二台出生前設側翼集結」與「前後批次分開集結」兩項戰術驗證；不是把六個測試或六次Commit當六個新功能。

## 四個修正

| 問題 | 原始證據 | 最終行為 |
|---|---|---|
| 選單Continue被全域Enter攔截 | 原生Tab移至Continue再Enter，newRun=1／restore=0，時間0而非470.2668 | 原生按鈕自己處理Enter，newRun=0／restore=1，恢復正確種子與存檔 |
| 活躍HUD的Space被全域暫停攔截 | 音效未切換、清除集結點未執行，或訓練雖付款但意外暫停 | 有焦點的可見原生控制項保有Space；訓練只扣100木80金一次、只加一張隊列；戰場焦點Space仍暫停 |
| 中文IME確認誤開新局 | Chromium原生CDP組字「裂境」後原生Enter，isComposing=true卻newRun=1 | 組字事件不執行遊戲快捷鍵，保持選單與文字，不誤開新局 |
| 隱藏Continue仍留焦點、戰中Enter重讀檔 | 鼠標Continue後前進0.05秒，隱藏按鈕仍為焦點；Enter造成restore第2次、470.3168回退470.2668 | 隱藏控制項不接Enter／Space並釋放焦點；Enter不回退，Space依戰場語義暫停 |

修改只在js/main.js的鍵盤事件入口，沒有新增按鈕／面板、修改索敵／碰撞／尋路／傷害或存檔規則。原生選單下拉、種子輸入Enter開新局、戰場Space、英雄Tab、Ctrl／Alt群組及Shift＋實體Digit批量訓練均保留。原生按鈕焦點下Space現在操作該按鈕；要使用戰場快捷鍵可先讓焦點回到戰場。

## 原生與定向驗證

keyboard-before/REPORT.json保留原版五條流程FAIL；keyboard-release最終五條全PASS：Continue、音效Space、按住Space訓練只付款一次、Space清除集結點、暫停儲存一次→Enter恢復→回選單→Enter繼續，維持470.2668、原資源與旗標。Continue使用原生Tab定位；其他指定HUD控制項由測試器focus後送原生按鍵，不冒稱全程純鍵盤巡航，Tab仍是英雄快捷鍵。

ime-before保留組字誤開新局FAIL，ime-release確認inMenu=true、newRun=0與isComposing=true。這是Chromium原生CDP組字／鍵盤，不是實體Windows或特定作業系統IME認證。

hidden-focus-original保留隱藏Enter回退。中間版本把Space交還原生控制項後，也暴露隱藏Continue的Space重讀檔回歸，hidden-focus-intermediate原樣保留；最後hidden-focus-after兩條均PASS，進度不回退且restore始終只有1次，不隱藏中間失敗。

hotkeys-final原生驗證已完成戰場Space按住只切換一次、英雄Tab按住只切換一次、Ctrl儲存／Alt取回130群組、Shift＋實體Digit按實際成本加兩台衝車。該報告接著因測試器種子預期錯誤停止，**整份pass仍是false，不改寫**。hotkeys-tail補驗正確的16字元輸入與三語選單：簡中1280×720、English1024×768、日本語1366×768，原生選語言Enter不開新局，再原生Continue Enter皆恢復470.2668。加上繁中1440×900主流程，四語／視口通過；不重複跑四套完整戰鬥。

Node22項既有引擎定向回歸PASS：native-save-pause2、rally-command12、rally8；鍵盤main事件整合則由上述實際Chromium驗證，沒有把Node當完整認證。最終應用3e2ab4a8c7455293e3a8a388baa23b350a93248e，正式本機構建172檔逐檔SHA-256及頁內校驗PASS，未部署。SOURCE-PINS依原始工具呼叫與構建metadata固定各報告來源，不將不同中間版混作同一PASS。

## 兩項部署驗證

1. **第二台出生前就設側翼**：從原417.2668秒來源，既有總管黃金優先＋保留80金，434.2668／440.2668秒各實付100木80金排兩台投石車；417秒先把工坊旗標設(21.5,27)。後續人工操作固定為449.2668秒130打134、461.2668秒151打134、478.2668秒130／151打150、486.2668秒154打150，與封存對照時刻一致。151於459.6668到位；460.0668的首次18HP是人工轉火前的**原生自動攻擊**。它於473.6168最後實扣3HP擊破城心傷害來源134，這一目標THREAT_REMOVED成立。154未真正抵達被占用的共同旗標，但486秒的合法人工命令覆蓋移動，仍能於487.0001首次對150實扣18HP；本段對150共54HP。不能把沒抵旗標當作不能下令或未接受指令。此場499.1501秒仍敗北，對照493.5168秒；不是通關或勝率證明。
2. **前後批次分開旗標**：直接用上項已保存的470.2668秒新存檔，只把後車旗標改(22,24)，不重跑417秒前段，保留同樣478／486秒人工轉火。154於484.4001秒真正到位、距旗標0.07951；484.6334秒先自動擊破受傷步兵141。人工集火後對150於489.5334／494.0501／498.4668各實扣18HP，合計仍54HP，HUD顯示最近命中−18。衝車150仍存活，仍499.1501秒敗北。相較共同旗標，本場到位更順，卻因先自動射擊步兵而較晚打中人工目標；沒有更早解除主要威脅，不能說分開旗標一定更好。

兩項皆用原地圖、原資源及原生HUD／鼠標，固定60Hz的自然來源受控續玩，非新自然場次、原C逐幀重播或真人趣味評價。比較保留不同介入時刻，沒有改兵種、經濟收入、Boss或自動索敵政策。若未來提議「新兵自動優先攻擊打城心者」，仍是未批准政策，SPEC_DECISION_REQUIRED，本輪未實作。

## 測試器限制與原始失敗

- early-rally-initial沿用每1秒輪詢到旗標才下令，漏掉154可被人工指揮的時機；保存原結果，不把測試器漏令當玩家失誤或遊戲拒令。early-rally-fixed改為固定時刻與逐幀到位觀察，才是有效控制比較。
- keyboard-final的儲存往返一度失敗；測試器在選單返回的可見／焦點尚未確認時就按Enter。keyboard-final-r2補上可見性與activeElement確認及事件記錄後完成。後續再發現真正隱藏焦點缺陷並在最終版獨立重測，不將兩者混為同一原因。
- hotkeys最初假設第一個指令必是訓練，卻遇到其他指令，unitCost收到不存在的兵種而TypeError；改依實際訓練槽使用實體Digit，未修改遊戲排版求PASS。
- hotkeys-final使用超過16字元的種子，卻以未截斷字串算expected，導致斷言FAIL；原輸入有正式maxlength=16，hotkeys-tail按實際可見文字「tactical-control」驗證，沒有放寬遊戲限制。

上述原報告／FAIL皆保留，不補造遺失資料。四張前後對照PNG提交Git，另補一張轉場後清晰畫面；其他圖仍在工作區，LOCAL-MEDIA列SHA，不假冒公開下載。無新影片。

本輪只改鍵盤事件，不改大型單位更新／渲染，未重跑100／200性能；先前回讀配置成本、P95尖峰、Windows GPU與長期性能限制保持。舊受困村民、NG+與完整十波未於本輪解決；兩個戰術場次均敗北，不能把局部擊破等同全局減傷。

## 所有權與接續

Task TACTICAL-CONTROLS-6D21E8A4；agent tactical-controls-6d21e8a4；execution tactical-controls-20261202-6d21e8a4；branch codex/riftwatch-tactical-controls-6d21e8a4。認領CAS v464，收據792d77721c6e09bfb065d611ae78ba00bb468227；Strategy仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。未接管其他Owner、Fun Lab／Feed或改main、Pages、RC、受保護Issue、公開版本。

下一項最高價值工作：在原資金與人口規則下，驗證提早增建第二工坊平行補兵，能否在多路衝車壓力前形成足夠反制；不再僅靠同一隊列與移動微調，也不削弱敵軍。停止、耗時範圍及遠端收據見RECOVERY。

補充視覺證據：keyboard-release的Continue截圖包含選單淡出轉場，保留原圖但不當作清晰戰場交付。clean-capture在同一最終構建以原生Enter繼續，確認470.2668秒與menuOpacity=0後另存清晰PNG，未再執行戰鬥。

遠端交付已核實13f1eebc7169b5bb7a73e33e2a263c57ab811957；Ownership v465 RELEASED，收據ca23751fae68da9f3e41ec542c6a06c55b43c855。最後提交保存收據與清晰畫面，不再更動遊戲。
