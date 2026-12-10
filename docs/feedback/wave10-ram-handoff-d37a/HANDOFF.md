# 第 10 波西南攔截：提早轉火

**資料配對 PASS，戰術 FAIL。** 以已封存的補投石車場次作對照。新場次讀同一原生存檔，直到第 99.02 秒前，受傷、死亡、路線與目標切換軌跡逐事件吻合。測試只把西南三門投石車的轉火命令從第 100.02 秒提前到 99.02 秒。原零衝車承傷場次另作參照。沒有重跑兩個封存場次，也沒有更改遊戲程式或規則。

- 補兵組的衝車 #397 於第 97.77 秒短暫瞄向護衛 #369，約 0.10 秒後改回城心。第 98.02 秒衝車 #398 陣亡，護衛 #369 隨即換打 #397，牠從約 (22.2,32.3) 往城心推進。第 99.02 秒，#397 距城心約 2.34 格，西南三門投石車仍在 x=14.71–15.93。
- 以實際滑鼠選取 #137、#142、#206 並點擊可見衝車 #397，三門均接受命令。#137、#206 在下一秒已有位置變化，#206 對該目標的確認首發仍於第 101.98 秒命中，與封存補兵組相同。城心已於第 100.58 秒受衝車傷害 153。單次配對不能把突破歸因到某一項碰撞或索敵規則。
- 第 90 秒城心累計失血都是 2415.32。兩組均於第 102.03 秒失守，Boss 尚有 3021.92 HP，擊破衝車兩輛。提早 1 秒接令有效，但沒有提早造成傷害。真實玩家是否能在提示後完成同樣操作尚未測試。

Chromium 配對無頁面錯誤，Node 定向回歸 70 PASS／0 FAIL（手動攻擊、集火效果、射程、護衛恢復及衝車點選）。歷史 31 項 FAIL 盤點照舊，未重跑全量。正式 Gameplay Integration 未合併，Boss 預警差異維持 SPEC_DECISION_REQUIRED。

下一步若要測戰術，優先找有射界、能事先部署單一預備隊的位置，保留其餘西南火力持續打 #398 與城心附近補訓投石車對 Boss 的輸出。只在既有地圖確有這種位置、早一個射擊週期有機會在漏防前造成有效傷害時才開新配對。提早 1 秒轉火的方案已有足夠反證。

[配對核對數據](metrics.json)／[原始事件](result.json.gz)／[實際轉火](ram-handoff.png)／[Node](node-regression.tap)

# Wave 10 southwestern screen: earlier retarget

Valid matched evidence, tactical FAIL. The new run uses the same native save as the archived replacement run, with identical damage, deaths, sampled routes and target changes through 99.02s. Its sole tactical change was ordering the three southwestern mangonels to ram #397 at 99.02s instead of 100.02s. The previously archived zero-ram-damage run remains a reference. Neither completed archive was repeated. Game code and rules are unchanged.

Ram #397 briefly targeted guard #369 at 97.77s and returned to the core after about 0.10s. Guard #369 switched to #397 at 98.02s, just after #398 died. Ram #397 advanced from roughly (22.2,32.3) and was within 2.34 tiles of the core by 99.02s while the southwestern artillery remained between x=14.71 and 15.93. Native mouse input visibly selected all three artillery pieces and delivered the new target. Two pieces changed positions within the next second. The first confirmed focused hit still came from #206 at 101.98s, after the ram dealt 153 to the core at 100.58s. This pair does not isolate the breakthrough to a specific collision or targeting mechanism.

Both runs recorded 2415.32 gross core damage at 90s, defeat at 102.03s, Boss HP 3021.92, and two ram kills. Earlier acceptance did not advance damage. Human response remains untested. Chromium recorded no page errors. Targeted Node manual attack, focus effects, range, guard return and ram picking checks passed 70/70. Historical full-suite failures remain archived. Formal integration was not merged, and the warning remains SPEC_DECISION_REQUIRED.

The next candidate tactic is an advance position for one reserve unit that has a firing lane while the rest of the southwestern force finishes #398 and the replacement continues its Boss attack. Validate that position on the existing map before replay. Repeat only if an earlier firing cycle plausibly deals useful damage before the breakthrough.
