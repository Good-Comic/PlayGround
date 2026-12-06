# 擊破後依城心實際受傷來源再次轉火

## 繁體中文

從候選 `1ce4c04c55bfd7886ecebf545520f6bcf4981999`、Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d`、GDD Issue #8 與獨立 CAS v538 接續。沿用第 4 波原生存檔 SHA-256 `bf1c56df685c793fb9485f2d45f67ac774bbe40bb93ee2f9ccb3e7846d9b75b8`。本輪完成三組配對比較，未重跑歷史 20 組或修改遊戲規則。

三組以 Chromium 原生選取投石車 131 與長槍兵 133，右鍵集火衝車 127。兩者都接令，投石車於載入後第 26.483 秒完成致命一擊。之後 0.783 秒，仍具 163 HP 的衝車 135 真正扣除城心 127.8 HP。三組在這個決策點以前的命中紀錄完全相同。轉火組選中投石車，使用 HUD 最新受傷列的「查看」與「反擊」，確認人工指令指向仍存活的 135，且護衛 16、24、70 的城心任務仍在。

| 組別 | 衝車 135 | 城心承傷 | 期末城心 HP | 修理 |
| --- | --- | ---: | ---: | --- |
| 維持分工對照 | 存活，66 HP | 2641.385 | 314.197 | 0 |
| HUD 轉火 | 投石車 5 次命中共 90 HP，第 49.100 秒致命 | 2257.985 | 697.597 | 0 |
| HUD 轉火並修理 | 同上，擊破時點相同 | 2257.985 | 727.597 | 3 木材補 30 HP |

觀察終點是第一次擊破後 30 個模擬秒（自續玩起約 56.483 秒）。本次為固定步長、受控的存檔續玩。轉火比對照少承受 383.4 HP，另外修理不影響承傷。衝車 150、151 仍存活，整波、自然十波、真人趣味與硬體效能未驗證。對照未能擊破 135 的原始證據及前輪 FAIL 保留。94 項相關 Node 回歸通過。下一步可在既有存檔比較對剩餘衝車的第二支反制隊與資源代價；不需更改目標優先級。

## English

Continued from candidate `1ce4c04c55bfd7886ecebf545520f6bcf4981999`, Strategy `e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d`, GDD Issue #8 and independent CAS v538. All variants used the native Wave 4 save, SHA-256 `bf1c56df685c793fb9485f2d45f67ac774bbe40bb93ee2f9ccb3e7846d9b75b8`. Three paired variants were completed. No prior 20-scenario batch was repeated and gameplay rules were not changed.

Native Chromium input selected mangonel 131 and spearman 133 and right-clicked ram 127. Both accepted. The mangonel delivered the lethal hit at 26.483 simulation seconds. After another 0.783 seconds, ram 135, still alive at 163 HP, dealt 127.8 actual HP loss to the core. All variants match up to that decision point. The retarget variants selected the mangonel and used View followed by Counterattack on the latest damage row. The accepted manual target was the living ram 135, and guards 16, 24 and 70 retained core guard orders.

| Variant | Ram 135 | Core damage | Ending core HP | Repair |
| --- | --- | ---: | ---: | --- |
| Keep assignments | Alive at 66 HP | 2641.385 | 314.197 | 0 |
| HUD retarget | Five mangonel hits for 90 HP, lethal at 49.100 | 2257.985 | 697.597 | 0 |
| HUD retarget with repair | Same kill timing and impacts | 2257.985 | 727.597 | 3 wood restored 30 HP |

The window ended 30 simulation seconds after the first kill, approximately 56.483 seconds after Continue. This is a controlled fixed-step replay of a native save. Retargeting reduced observed core damage by 383.4 HP against the paired control. Repair separately restored health. Rams 150 and 151 survived. Whole-wave defense, a fresh ten-wave run, human enjoyment and hardware performance were not tested. The control's surviving target and previous failures remain archived. All 94 focused Node regressions passed. A next scoped comparison can measure a second counterattack group against the remaining siege threats and its resource cost.
