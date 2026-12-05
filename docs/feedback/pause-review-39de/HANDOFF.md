# 暫停審查與戰鬥狀態存讀

核對基底 a591873d90019af0a20e2d461195b4ac98896ee5、正式整合 2cd6f099d72a980bfa24dd7ae0f79676918884e8、Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d、CAS v517。暫停候選相對語系基底只有一行應用差異，符合 Issue 8。準備期、戰鬥期、計時、收入、冷卻、RNG 及恢復對照可重現。正式整合仍保留原時鐘，較新 lineage ea296862 已在早退後累計時間，且已有 slowAmount，須審查來源才可移植。

延伸存讀驗證發現目標基底持久化 slowUntil 但未保存 slowAmount。測試以受控既有狀態重現。40% 減速讀回重墜為預設15%，完全暈眩也會讀回成15%減速。修正儲存強度，讀回只接受有限的0至1值；缺欄或無效時維持既有15%預設。原本遺失的強度無法推回。保留剩餘期限，效果到期恢復原速。未更動戰鬥數值、暫停邏輯或其他分支。初始失敗與通過後資料同時封存。候選待審。

# Pause review and combat save state

Verified candidate a591873d90019af0a20e2d461195b4ac98896ee5, formal integration 2cd6f099d72a980bfa24dd7ae0f79676918884e8, Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d and CAS v517. The pause candidate has one application line relative to the locale base and conforms to Issue 8. Targeted timing, income, cooldown, RNG and resumed progression reproduce. The newer ea296862 lineage already updates time after the pause return and saves slowAmount. Review lineage before an integration.

The old base saves slowUntil and omits slowAmount. In a controlled fixture, a 40% slow or complete stun reloaded as 15% slow. Save the magnitude and accept only finite 0 to 1 values on load. Missing or invalid values retain the historical fallback. Lost values cannot be inferred in old saves. The expiry is preserved and normal speed returns afterwards. No balance, pause logic or other branch changes. Initial failure and corrected results are archived. Candidate pending review.
