# 移動提示存讀

一般右鍵移動仍在進行時存檔，讀回後保留尚未顯示的移動結果提示。同一編隊命令共用一次提示。已經顯示的提示、舊存檔及無效單位識別不會建立新提示。尋路、碰撞及護衛政策沿用原版。

Node 驗證編隊只顯示一次及舊存檔相容性。正式構建 172 檔與 Chromium 原生暫停存檔／繼續遊戲通過。投石車140在移動中存檔，讀回後照常於替代落點提示。原短測兩名工人死亡保留。

# Movement notice save and load

Saving while an ordinary right-click move is active preserves the pending notice on reload. Units in the same order share one notice. A notice already displayed, a legacy save or an invalid unit reference does not create a new notice. Routing, collision and guard policy retain their existing behavior.

Node verifies group deduplication and legacy saves. The 172-file build and native Chromium pause, save and continue checks passed. Mangonel 140 was saved mid-move and still emitted the substitute endpoint notice after reload. The two deaths in the original short case remain recorded.
