# 友軍讓出落點後完成原移動命令

依本對話正式選擇，友軍占住一般右鍵的合法落點時，單位在替代位置等待。原落點保留。讓出後使用既有碰撞規則與路徑規劃重新尋路。若玩家另行下令，新命令優先。靜態地形、敵軍與戰術命令沿用既有規則。使用現行尋路器，未額外驗證連續幾何下的全域最短。

等待提示四語齊備，每道命令最多一次。已知落點仍被占用時，重查不消耗 A* 配額。存讀可保存等待及原目的地。

正式構建172檔，Chromium 以原生右鍵成功從距原落點0.705格的等待位置繼續，最後距原點0.065格且命令完成。位置構造為受控場景。Node涵蓋堵塞解除、改點、存讀、尋路配額和既有碰撞回歸。

# Finish the original move after an ally clears the destination

The user's approved rule preserves a legal right-click destination when a friendly unit occupies it. The mover waits at the substitute point and replans using existing collision rules once the destination is clear. A new command takes precedence. Static terrain, hostile units and tactical orders retain existing rules. The implementation uses the existing planner. Global shortest paths in continuous geometry were not verified.

The waiting message is available in four languages and appears at most once per order. Rechecking an occupied destination consumes no A* slot. Save/load preserves the pending destination.

The formal build includes 172 files. Chromium issued native right clicks in a controlled fixture. The mover waited 0.705 tiles from the destination, resumed after its ally moved, and finished within 0.065 tiles. Node covers clearance, replacement orders, restore, search budget and existing collision regressions.
