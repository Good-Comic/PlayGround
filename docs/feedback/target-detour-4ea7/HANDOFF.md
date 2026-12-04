# 正式整合基底的接敵避讓候選

候選待審。正式基底 2cd6f099d72a980bfa24dd7ae0f79676918884e8；應用提交 207cce795c3012eb4edabab1e570d0dc7131d40f。依 Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d、Issue 8 明確命令優先與 11 月 29 日行為證據。此分支直接從正式基底建立，未接入 814 提交鏈。

僅改 game.js 的避讓重算占位與捷徑。攻擊時納入射程內原地交戰同陣營單位，並防止只檢查地形的捷徑跳過動態占位。沿用正式射程、硬碰撞、傷害與目標規則。定向 Node 驗證射程外、死亡目標、敵對單位排除。尋路本身不耗 RNG，固定輸入逐筆一致。前後都最多每幀 1 次搜尋。戰況不同，最終 RNG 不要求相同。

同一種子與人工布置，原生選兵及右鍵。Chromium 10 秒配對皆接受命令。基線 14 次避讓重算穿越友軍占位，後排未入射程或扣血；候選重算 1 次、穿越 0、地形違規 0，3.90 秒入射程，3.9167 秒首次扣血，5 次命中共 22 HP。敵屋未摧毀。場景屬受控短測。窄幅 Node 與 navigation-economy 通過。1,193 PASS 屬舊候選，不能轉作正式目標或本分支的整合驗收。

附原始 FAIL、觀測器誤把避讓窗外納入的失敗、初次相機取景錯誤，以及修正後的相同觀測器配對。新版建構器需要舊目標沒有的 KNOWN-ISSUES.md，因此改用兩個精確提交的 Git archive 作本機靜態構建。沒有合併、公開部署或完整戰役驗收。

# Attack-detour candidate on the formal integration base

Pending review. Formal base 2cd6f099d72a980bfa24dd7ae0f79676918884e8 and application commit 207cce795c3012eb4edabab1e570d0dc7131d40f. The active Strategy, Issue 8 explicit command priority and November 29 behavior evidence apply. The branch starts at the formal base without importing the 814-commit chain.

Only occupancy during combat detour replanning and waypoint shortcuts change in game.js. In-range stationary allies are included. Terrain-only shortcuts cannot discard the dynamic occupancy constraints. Existing range, collision, damage and targeting formulas remain. Directed Node checks exclude chasing allies, dead targets and opposing bodies. Path planning does not draw RNG and fixed input reproduces the same results. Both versions peak at one search per frame. End RNG can differ as combat changes.

The paired ten-second Chromium scenario used the same seed and controlled placement with native selection and right click. Both accepted the command. Baseline routes crossed allied occupancy on 14 replans and the rear unit never reached range or dealt damage. The candidate replanned once with zero body crossings and zero illegal terrain segments. It entered range at 3.90 seconds, first hit at 3.9167 seconds, and dealt 22 HP over five hits. The target survived. Directed Node and navigation-economy passed. The 1,193 passes are from the older candidate and do not certify this integration base.

Original failure and fixture issues remain archived. The modern builder requires KNOWN-ISSUES.md, absent from the older target, so both temporary local builds came from exact Git archives. No merge, public deployment or full campaign acceptance was performed.
