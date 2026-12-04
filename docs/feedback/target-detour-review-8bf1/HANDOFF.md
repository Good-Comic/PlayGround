# 窄幅接敵候選驗收審查

核實正式目標 2cd6f099d72a980bfa24dd7ae0f79676918884e8、候選 28fbb43f76f3906188df72554bace24171179fe6、Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d、CAS 起始 v507。此候選只從正式基底帶入窄幅占位與捷徑修正。先前批准的一般移動等候功能在另一條候選繼承鏈，不能視為已移入。

一般移動與敵軍追擊各 270 幀，有實際位移，前後座標、狀態、目標與 RNG 逐幀一致。原受控接敵案例在 2.5 秒快照後讀檔，載入後保留目標；路徑從空狀態重建。後排民兵入射程並命中五次，扣 22 HP。每幀最多一次搜尋。最初一般移動驗證誤選穿過同組射手的目的地，未達「實際移動」門檻，保留 FAIL 並改用不同方向驗證。

候選的既有 Chromium 前後短測沿用。此輪新增為 Node 受控邊界驗證，未重建應用程式或重跑 Chromium。完整戰役、100／200 單位效能與合併狀態未驗證。依 SHARED-RULES 保持待審，這輪只有驗收測試與文件。

# Acceptance review for the narrow combat detour candidate

Verified formal target 2cd6f099d72a980bfa24dd7ae0f79676918884e8, candidate 28fbb43f76f3906188df72554bace24171179fe6, Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d and initial CAS v507. The candidate carries only the narrow occupancy and shortcut change. The approved ordinary-move waiting behavior is on a separate lineage and is outside this candidate.

Ordinary movement and enemy pursuit each showed real movement and identical coordinates, states, targets and RNG over 270 frames. The combat scenario retained its attack target after reloading at 2.5 seconds and rebuilt its missing route. The rear militia entered range and landed five hits for 22 HP, with at most one search per frame. The first movement fixture picked a route through the shooters and failed the meaningful-movement requirement. That failure is archived. The final case travels in a different direction.

Existing paired Chromium evidence remains applicable. The new evidence is targeted Node boundary coverage. There was no new application build or Chromium run. Full campaigns, 100/200 unit performance and merged behavior remain unverified. The candidate stays pending review under the feature gates. This slice contains QA and documentation only.
