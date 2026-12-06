# 維京步兵確實等滿五秒脫戰後才回復

## 繁體中文

續作第 49 件。依 Issue #8，維京步兵需要五秒脫戰才能按每秒 1% 回復。原版將零秒受擊視為未曾交戰，護盾全吸收也不更新交戰時間。現已記錄兩種情況，並只以跨過冷卻門檻的時間計回復。原有盾量、傷害與每秒回復比例維持。

Chromium 以原生 E 裝上 60 盾，受擊後盾剩 52。舊版於擊中後下一幀就回復 0.06 HP，新版這時不回復，直到五秒經過後才回復 0.06。Node 31 項定向與相關回歸通過，另確認開局零秒與護盾受擊後的存檔續玩。

## English

Task 49. Issue #8 grants Viking infantry one percent health regeneration per second after five seconds out of combat. A hit at time zero and a fully shielded hit previously failed to start this wait. Both now count as combat, and recovery only uses the part of a frame beyond the threshold. Shield strength, damage and regeneration rate are retained.

Native E in Chromium gave the infantry 60 shield, eight of which the hit absorbed. The baseline recovered 0.06 HP on the next frame. The candidate recovered none there and then recovered 0.06 after the five-second break. Thirty-one focused and related Node checks passed, including a hit at time zero and restoring a save after a shielded hit.
