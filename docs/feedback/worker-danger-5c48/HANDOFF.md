# 真實村民遇襲提示

村民被敵方打掉生命時，小地圖在我方受擊位置顯示短暫橘圈並沿用既有訊息列。每五個模擬秒最多一次，完全被護盾吸收不提示。原生存檔續玩時不重播存檔前警示。

從第 6 波原生結算存檔接續，第 7 波第一次提示比首名工人原本陣亡早約 1.72 個模擬秒。藉小地圖原生滑鼠定位、選取和右鍵撤離，113 號抵達城心後方並保住 38.34 HP。對照中 113 號死亡。另兩名村民仍死，未宣稱整場免傷，測試腳本未量測真人反應時間。Node 30 項 PASS。本輪第 21 項。

# Actual worker-attack warning

Enemy damage that reaches a worker's HP now marks the friendly impact location on the minimap and uses the existing toast stack. There is one warning per five simulation seconds. A fully absorbed hit does not trigger it, and pre-save alerts are not replayed.

For the native Wave 7 continuation, the first warning preceded the original death by approximately 1.72 simulation seconds. Clicking the minimap, selecting the worker and issuing a move delivered worker 113 behind the Town Center at 38.34 HP. The control worker died. Two other workers still died. The browser script did not measure human reaction time. Thirty targeted Node checks passed. This is task 21.
