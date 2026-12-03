# 投石車停止與護衛停滯診斷

以 v483 交接的同存檔、同落點、同一組原生指令做12秒定向重播。十項驗證見 audit.txt，包含初始狀態、命令、每秒狀態、抵達判定、阻擋來源、傷害和死亡。這是一項診斷工作及十項驗證。原兩名工人死亡 FAIL 保留。

609.2668秒，投石車140在距點擊位置0.697格時回報 arrived。距尋路器替代終點(21.5,25)約0.075格，符合0.08格抵達門檻。162出現在115次投石車靜止步進的碰撞紀錄。護衛157靜止步進時最常記到133與111，140仍有出現。原因可定位為替代終點判定及持續的動態占位。替代點是現行程式接受的結果。仍需在正式移動規格下釐清這類重新規劃後的終點是否符合玩家承諾，再決定是否修正。應用程式維持原版。

# Mangonel stop and guard stall diagnosis

Replayed 12 seconds from the v483 handoff using the same save, destination and native commands. The ten checks in audit.txt cover initial state, commands, per-second state, arrival, blockers, damage and deaths. This is one investigation with ten checks. The original two-worker rescue failure remains.

At 609.2668 seconds mangonel 140 reported arrival 0.697 tiles from the clicked point. It was about 0.075 tiles from the planner's alternate endpoint (21.5,25), inside its 0.08-tile arrival threshold. Unit 162 appeared in 115 stationary movement attempts by the mangonel. Units 133 and 111 were the most frequent recorded blockers for stationary guard 157, with 140 also present. The evidence identifies arrival at a substitute endpoint and persistent dynamic occupancy. The current code accepts this substitute. A future change should first establish the expected destination contract after replanning. The application remains unchanged.
