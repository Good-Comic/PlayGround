# 一般右鍵移動的落點回饋

投石車140停在尋路替代落點時，原先沒有告知玩家。現在一般右鍵移動若停在指定點前，會提示可以重新指定目的地。無法規劃路線時顯示另一則提示。每次點擊至多顯示一則，避免多單位編隊同時刷出訊息。提示只追蹤本次載入後下達的新指令。

基底為 82d5ff53b9a4da669a4e8fddaf8ccc7ec99edf25。遠端 Strategy 為 e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。沿用 GDD 操作表的一般移動指令。護衛與戰術指令是既有 Owner 的範圍。

正式建構來源 d0758bf2eee6042a128fbaa4cd27cc795ba0100d。172 檔校驗、8 個 Node 回歸測試檔和四語 Chromium 12 秒重播通過。四語皆在 609.2668 秒收到一次替代落點提示。逐步位移、傷害與死亡和 v485 診斷相同。兩名工人死亡的 FAIL 保留。不可達提示、編隊多單位提示與跨存讀提示未做 Chromium 驗收。本輪一項獨立改善，未達十項。

最高價值待辦是從原生救援存檔驗證另一條正式指揮方案能否在工人死亡前造成有效戰果。避免再次重播相同的移車落點。停止紀錄 AGENT_EARLY_STOP，完整執行時間未量測，AUTO_RESUME_AVAILABLE=false。

# Ordinary right-click movement feedback

Mangonel 140 used to stop at a substitute endpoint without informing the player. An ordinary right-click order now suggests choosing another destination when a unit stops short. An unreachable route has a separate notice. Each click can show at most one notice to avoid flooding the player during group movement. This feedback tracks new orders issued after the current load.

The base is 82d5ff53b9a4da669a4e8fddaf8ccc7ec99edf25, with remote Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d. This uses the ordinary move command in the GDD controls table. Guard and tactical commands fall under existing owners.

The formal build source is d0758bf2eee6042a128fbaa4cd27cc795ba0100d. All 172 resource hashes, eight Node regression files and four 12-second Chromium replays passed. Each locale received one alternate endpoint notice at 609.2668 seconds. Movement, damage and deaths matched the v485 diagnosis step for step. The two worker deaths remain an explicit failure. Chromium did not cover unreachable, multi-unit or save/load notices. This delivery contains one independent improvement, below the requested ten.

The highest-value follow-up is to test whether a different existing command strategy can affect combat before the workers die in the original save. Avoid replaying the same mangonel destination. Stop reason AGENT_EARLY_STOP. Full execution duration was not measured and AUTO_RESUME_AVAILABLE=false.
