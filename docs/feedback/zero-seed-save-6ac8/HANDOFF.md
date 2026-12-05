# 繼承審查與種子 0 存檔

以遠端核實的正式目標 2cd6f099d72a980bfa24dd7ae0f79676918884e8、舊基底候選 d428bc007769de568c0ab35965694d764b91ac96 與較新候選 29f67c30823e490332b24c8fbd0533a4aefa4c1e 審查。兩候選的共同祖先是正式目標，沒有互相繼承。Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d，CAS 起始 v519。正式目標的原版應用重現六秒暫停走時及減速強度遺失，FAIL 附後。較新候選的有效暫停與減速強度已具相應程式。該正常玩法修正不適用於較新繼承鏈的重複移植。這次未將較新分支畸形存檔防護列為通過。

依 Issue 8 固定種子與繼續遊戲要求、既有整合待辦的逐功能驗收範圍，另修主選單把合法的數字 0 誤判成缺失。開局本來接受 0，暫停也存成功，但 hasSavedRun 的真值檢查使「繼續」隱藏。改用種子產生器既有的 uint32 數值範圍。未改地圖、存檔版本、暫停或 AI。原生 Chromium 基線 FAIL，修正後重載看得到繼續，並以種子0、準備期、原13個單位續玩。Node 44項通過。定向另驗證 0、1、uint32 上界及拒絕畸形資料。舊兩項 FAIL、原種子0 FAIL均保留。未做整波或整合驗收，候選待審。

# Lineage review and seed-zero saves

Reviewed verified integration target 2cd6f099d72a980bfa24dd7ae0f79676918884e8, older-base candidate d428bc007769de568c0ab35965694d764b91ac96 and newer candidate 29f67c30823e490332b24c8fbd0533a4aefa4c1e. Both candidates share the formal target as merge base. Neither contains the other. Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d and initial CAS v519 were checked. The exact target application reproduced pause drift and lost slow magnitude. The newer candidate has the normal pause and valid-magnitude behavior in source, so it does not need those fixes transplanted. Malformed-save handling of that candidate was not verified.

Under Issue 8 fixed-seed and resume requirements and the integration queue's per-feature gates, fixed Continue hiding a valid seed-zero save. Start and Save already accepted 0, while hasSavedRun rejected it as falsy. The check now follows the existing uint32 seed domain. Map generation, save version, pause and AI are unchanged. Native Chromium reproduced the baseline and verified reload with seed 0, the preparation phase and all thirteen units. Node passed 44 checks. Directed seed checks cover both boundaries and malformed values. All original failures are retained. Full-wave and merged acceptance remain outside this candidate.
