# 護衛接敵候選整合審查

判定為待整合審查。正式 Gameplay Integration 目標為 2cd6f099d72a980bfa24dd7ae0f79676918884e8，候選為 29f67c30823e490332b24c8fbd0533a4aefa4c1e。以遠端核實的 SHA 比較，前者是共同祖先。候選另有 814 個提交、7,896 個變動路徑，其中含 57 個 js 路徑及 108 個 assets 路徑。這是完整繼承鏈差異。

目標既缺少 408ba6e0da2e1ecf3cfbaed23c65a7b7078825c6，也沒有 ally-attack-detour.test.mjs。直接檢查目標 game.js，該段占位篩選只包含 idle、hold、gather。單獨移植新測試會要求目標尚未具有的已驗證接敵行為。整條繼承鏈也需要逐功能的來源與驗收審查，不能由候選 1,193 項 Node 通過推定整合目標已驗收。

依 SHARED-RULES 的功能驗收門檻，這輪只保存唯讀審查。正式 Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d 與 Issue 8 的明確指令優先規格沿用。起始 CAS v501，整合、前輪候選與 11 月 29 日修正的任務皆 RELEASED。本次獨立認領審查資料。基線 FAIL 與原始 Chromium 證據沿用。遊戲程式與正式整合目標維持原版。本輪未重跑瀏覽器或構建，也未建立合併結果。

# Attack detour candidate integration review

The candidate remains pending integration review. The verified Gameplay Integration target is 2cd6f099d72a980bfa24dd7ae0f79676918884e8 and the candidate is 29f67c30823e490332b24c8fbd0533a4aefa4c1e. The target is the merge base. The candidate adds 814 commits and changes 7,896 paths, including 57 under js and 108 under assets. These counts cover the full ancestry difference.

The target lacks both 408ba6e0da2e1ecf3cfbaed23c65a7b7078825c6 and ally-attack-detour.test.mjs. The actual target game.js only includes idle, hold and gather in this occupancy filter. Transplanting the new test on its own would require behavior the target lacks. The full chain also requires feature-specific provenance and gate review. The candidate's 1,193 Node passes cannot certify an integrated target.

This slice archives a read-only review under the feature gates in SHARED-RULES. Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d and the explicit command priority in Issue 8 still apply. Initial CAS v501 showed the integration, previous candidate, and November 29 correction tasks released. The review has independent ownership. Baseline failure and original Chromium evidence remain available. Gameplay and the integration target are unchanged. No browser rerun, build, or merge artifact was necessary for this review.
