# 裂界原型的部署候補

領取裂界原型後若無合法部署點，保留其部署資格與存檔資料，每個模擬秒重試。原型真正生成後清除待部署，無阻擋時依舊立刻出現。舊存檔若沒有待部署旗標，無法確定原型曾經出現或已陣亡。

Chromium 透過正式恩賜領取，封住部署區再清出空間。修正前卡牌已領但原型永遠未生，修正後出現提示並恰好補發一台。Node 14 項 PASS，含讀檔、即時部署及 NG+。本輪第 29 項。

# Deferred Rift Prototype deployment

A claimed Prototype waits when no legal placement exists and retries once per simulation second. The pending entitlement survives save/load and clears only after deployment. Unblocked claims still deploy immediately. Older saves lacking the pending marker do not reveal whether a missing Prototype was lost or never spawned.

Chromium claimed the actual card with the deployment area blocked. After clearing space, the original produced no unit and the patched build produced exactly one. The pending warning was visible. Fourteen targeted Node tests passed, including save/load, immediate deployment and NG+. This is task 29.
