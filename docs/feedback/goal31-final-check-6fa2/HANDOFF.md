# 本輪 31 項最終核實

[31 項各自的過程、判定、改善與原始證據](../wave10-strike-44b7/riftwatch-31-summary.md)

用同一參數比較起點及末版 Node 全量測試。起點 1147 PASS、31 FAIL。候選 1178 PASS、31 FAIL。失敗名稱完全相同。紀錄包括稀疏工作區缺少歷史重播存檔，以及語系與測試環境相關失敗。不能據此宣稱全量測試通過。原始輸出與比對資料均保留。驗證不另計件。

最後正式候選建置校驗由 build_playtest.py 與交接工具核對。受控測試與原生戰役續玩分開。原生法蘭克戰役從第 6 波結算往後已完成至第 9 波，第 10 波仍失敗。沒有真人驗收或實體 GPU 效能結論。倒鉤繩索延續時間尚待規格決定，尚未變動。

- STOP_REASON — GOAL_COMPLETED
- EXECUTION_DURATION — 跨續作未單獨量測
- CHECKPOINT_SHA — 依同目錄 Recovery 與 Git 最終交接
- NEXT_AUTHORIZED_TASK — 備戰期預置反重甲分隊，驗證第 10 波雙線
- AUTO_RESUME_AVAILABLE — 未驗證

# Final verification of 31 tasks

[Per-task procedure, judgment, improvement and original evidence](../wave10-strike-44b7/riftwatch-31-summary.md)

The same whole-suite Node invocation produced 1147 passes and 31 failures at the starting source, and 1178 passes and 31 failures in the candidate. All failing test names matched. Logs include missing historical replay inputs in the sparse worktree and issues involving locales and the test environment. The whole suite does not pass. Original outputs and the comparison are archived. Verification is excluded from the 31-task count.

The delivery helper checks the final candidate built by build_playtest.py. Controlled trials and native-save campaign continuation are reported separately. The native Franks campaign continued from Wave 6 settlement through Wave 9 but still failed Wave 10. Human play and physical GPU performance were not verified. Hooked Lines duration remains an open design decision.

The goal is complete. Elapsed work across continuations was not measured separately. See the adjacent Recovery record and final Git handoff for the checkpoint. Next authorized work is preparing anti-armor squads before Wave 10 and testing the two defensive lines. Automatic resume remains unverified.
