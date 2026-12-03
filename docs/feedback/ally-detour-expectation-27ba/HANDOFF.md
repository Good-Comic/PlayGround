# 校正接敵避讓測試

分類為過時測試預期。11 月 29 日修正 408ba6e0da2e1ecf3cfbaed23c65a7b7078825c6 讓既已啟動的避讓重算採計射程內原地交戰友軍，即使該友軍不在上次碰撞名單。原斷言源於 11 月 7 日只採碰撞名單的實作。GDD issue 8 的操作表仍要求玩家明確攻擊指令優先。已驗證的密集接敵規格與實機資料見 docs/feedback/tactical-resume-6e42a9c1/HANDOFF.md。

新測試先驗證兩名友軍正在攻擊且處於射程內，再以空碰撞名單觸發重算。檢查路線每段地形合法且避開兩名友軍的實際身體，終點在攻擊射程，暫態碰撞名單也不進入存檔。只在隔離暫存目錄還原舊名單條件，測試會失敗。七筆既有接敵結果與封存逐筆相同。遊戲應用版本維持原樣，既有基線 FAIL 仍存 docs/feedback/integrated-node-gate-a913。

整合判定為候選待審。遠端 Gameplay Integration 2cd6f099d72a980bfa24dd7ae0f79676918884e8 不包含此批基底 ea296862b6622e35d303974ac98cbbb1685f7abb。依 SHARED-RULES 的功能門檻保留獨立候選。原遊戲的 Chromium 證據沿用，這輪沒有重新驗收整合目標的合併結果。保護分支與公開環境維持原狀。

# Update the attack detour test expectation

The assertion predates the November 29 fix, 408ba6e0da2e1ecf3cfbaed23c65a7b7078825c6. Once crowd-aware replanning has already started, nearby allies fighting in range count as obstacles even if they are absent from the previous collision list. The old assertion encoded the November 7 rule. The Issue 8 GDD continues to prioritize explicit player attack orders. The accepted implementation and browser data are in docs/feedback/tactical-resume-6e42a9c1/HANDOFF.md.

The revised test confirms both allies are attacking within range and starts replanning with an empty collision list. It verifies every segment against terrain and both bodies, verifies that the endpoint is within attack range, and checks that the transient collision list stays out of saves. Restoring the previous filter in a temporary directory makes the test fail. All seven existing combat outcome records match the original archive. The application is unchanged and the original failure remains in docs/feedback/integrated-node-gate-a913.

The independent candidate remains pending review. Remote Gameplay Integration 2cd6f099d72a980bfa24dd7ae0f79676918884e8 does not contain batch base ea296862b6622e35d303974ac98cbbb1685f7abb. SHARED-RULES requires feature gates before integration. Existing application Chromium evidence remains applicable. The integrated target was not retested after a merge. Protected branches and public deployment retain their current state.
