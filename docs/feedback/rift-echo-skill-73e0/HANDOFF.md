# 裂界回聲確實縮短英雄技能冷卻

## 繁體中文

續作第 38 件。依候選卡牌既有 0.75 技能冷卻倍率，裂界回聲取得後，下一次標記與神佑使用較短冷卻。既已開始的倒數保留原剩餘時間，存檔保留每次施放的冷卻基準供施法動畫使用。修正誤套到普通攻擊的反向倍率。四語技能提示顯示實際冷卻。

Chromium 透過原生恩賜卡與 Q／E 重現，標記從 30 秒降到 22.5 秒，神佑從 60 秒降到 45 秒；普攻間隔由誤增的 1.267 秒恢復 0.95 秒。6 秒標記、60 點護盾和施法動畫均有確認。Node 27 項定向與相關回歸通過，含作用中倒數與存檔。完整戰役與真人遊玩未驗證。

## English

Task 38. Rift Echo's existing 0.75 ability cooldown multiplier applies to the next Mark and Aegis cast. Already-running countdowns keep their remaining time. Saves preserve the per-cast cooldown baseline for the animation. Removed the incorrect inverse modifier from ordinary attacks. The four localized tooltips reflect the actual cooldowns.

Chromium used the native boon card and Q/E hotkeys. Mark cooldown went from 30 to 22.5 seconds and Aegis from 60 to 45. The erroneously inflated 1.267-second ordinary attack interval returned to 0.95 seconds. Six seconds of Mark, the 60-point shield and cast animation were verified. Twenty-seven focused and related Node checks passed, including pending cooldown and save restoration. Full campaigns and human play were not tested.
