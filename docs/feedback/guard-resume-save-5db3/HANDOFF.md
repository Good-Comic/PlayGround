# 集火擊破當幀的護衛存檔恢復

## 繁體中文

**重現與修正。** 合法基底 `41085369c647dad028e4e6d4b3e061ff271bb034` 含既有的護衛續接功能。遊戲修正 `4697a3f09f7f615d8392c77c26d0f88980dc9240`。上輪恩賜候選屬於另一條繼承鏈，本輪未合併分支。擊破人工集火目標會立即清除集火旗標，護衛則於下一個模擬步恢復。舊版讀檔只在集火旗標存在時保留暫存護衛，因而在這個時間點漏掉指令。修正後，仍存活的己方單位若未接到新的戰術指令，讀回合法的暫存護衛並走原有接續流程。傷害、Boss、索敵優先、尋路和護衛半徑沿用。

**因果驗證。** 使用 SHA-256 `77691c0d04f6f35d75ffdf076c55f1a23aa219415fc28d0912fd24f69b935e17` 的既有自然戰鬥封存檔。從 417.0001 模擬秒接續，意圖是暫調護衛 16、24、70 攔截衝車 128。Chromium 以滑鼠和 Shift 選取，右鍵送出，三人皆以人工集火接受。三人確實造成傷害，衝車在 444.7001 模擬秒被擊破。在擊破完成的模擬步使用原生暫停與儲存，再重新載入按「繼續遊戲」。基線 0／3 保留城心護衛，候選在下一步 3／3 恢復。擊破的是指定衝車，其他敵軍仍在。本輪未再驗收到護衛實際移抵防守半徑或城心整波減傷，也未重跑自然十波。[讀回畫面](resumed.png)

**回歸與限制。** 定向 Node 基線 2 PASS／3 FAIL，候選 5 PASS。定向與既有集火、護衛、戰術及指令列回歸共 92 PASS／0 FAIL。保留原始 FAIL。無公開部署、無合併。進度 Feed 有其他所有者，保留本分支交接。下一步可用同場後續封存點核對復歸後的移動與有效攔截。

## English

**Reproduction and fix.** The authorized base `41085369c647dad028e4e6d4b3e061ff271bb034` contains the existing guard-resume rule. Application commit `4697a3f09f7f615d8392c77c26d0f88980dc9240`. The previous reward candidate belongs to a separate lineage. No branch was merged. Killing a manual focus target immediately clears the focus flag. Guard resumes on the next simulation step. The old loader required the focus flag, so a save between those steps discarded the order. The loader now retains a valid suspended guard for living friendly units without a new tactical order. Existing damage, bosses, target priority, navigation and guard radius apply.

**End-to-end evidence.** The archived natural battle has SHA-256 `77691c0d04f6f35d75ffdf076c55f1a23aa219415fc28d0912fd24f69b935e17`. The intent at simulation time 417.0001 was to divert guards 16, 24 and 70 to intercept ram 128. Native Chromium shift-clicks selected the guards, and a right click submitted the manual focus command. All three accepted and inflicted damage. The ram died at 444.7001. Native pause, save, reload and Continue were used immediately after the lethal step. The baseline recovered 0 of 3 core guard orders. The candidate recovered all 3 on the first step. Other enemies remained. This run did not verify physical arrival, wave-wide core damage reduction or a new ten-wave campaign. [Reloaded battle screenshot](resumed.png)

**Regression and limits.** Five targeted Node cases moved from 2 PASS and 3 FAIL to 5 PASS. The focused and existing focus, guard, tactical and readback checks totaled 92 PASS and 0 FAIL. Raw failures are retained. No merge or deployment. The progress feed has a separate owner. The next scoped check can use a subsequent archive to observe movement and effective interception under the restored order.
