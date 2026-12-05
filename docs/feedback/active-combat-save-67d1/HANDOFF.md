# 戰鬥暫態存讀

正式基底 2cd6f099d72a980bfa24dd7ae0f79676918884e8，上一候選 08236bce7c1cc7820b94366b84eef1c968b2ec00，Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d，CAS 起始 v523。依 Issue 8 戰鬥存檔要求，目標版保存飛行物及既有區域。參考較新繼承鏈的快照欄位。透過單位或建築 ID 回接來源及目標，保留進度、區域期限與已結算狀態。攻擊、碰撞、時間與傷害規則沿用現行版本。

十項通過：飛行進度與命中時序、射手署名、建築目標、失去目標排除、射手死亡後既有飛行物、區域剩餘警示時間及傷害、已結算區域不重複傷害、煙霧效果與到期、舊存檔相容、無效紀錄不影響合法記錄。精準 Node 10 項、目標全套 44 項通過。初次煙霧測試英雄已達射程下限，原 FAIL 保留。後改用弓兵量到原有煙霧射程效果。Chromium 用受控攻擊狀態搭配原生暫停／儲存／重載／繼續。基線缺少兩類資料，修正後各保存一筆並實際扣血。第一輪仍有新箭射出，另存該觀察值。定案案例停用射手的新攻擊，排除新投射物。

此相容擴充不復原舊檔早已遺失的效果，也未認證全局逐幀存讀等價或自然十波。候選待審，沒有部署。

# Combat transient save and load

Formal base 2cd6f099d72a980bfa24dd7ae0f79676918884e8, previous candidate 08236bce7c1cc7820b94366b84eef1c968b2ec00, Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d and initial CAS v523. The target now saves in-flight projectiles and existing hazard zones per Issue 8, using the newer lineage's snapshot fields as reference. References resolve against restored unit or building IDs. Progress, expiry and resolved state are retained. Attack, collision, timing and damage rules remain the same.

Ten passing cases cover flight and hit timing, shooter attribution, building targets, removing lost targets, keeping flight after shooter death, remaining hazard warning and damage, preventing duplicate damage after resolution, smoke and expiry, legacy saves, and invalid-record isolation. Ten focused Node checks and 44 target regressions passed. The first smoke fixture selected an already range-limited hero. This failure is retained. An archer verified the existing smoke effect. Chromium used a controlled combat setup and native pause, save, reload and Continue. Baseline saved neither record. The candidate saved one of each and dealt damage. A first sample with new shots was preserved. The final fixture prevented additional shots.

The extension cannot reconstruct effects already absent from older saves. It does not certify full simulation equivalence or a natural campaign. Candidate pending review. No deployment.
