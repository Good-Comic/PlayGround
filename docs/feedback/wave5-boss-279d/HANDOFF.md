# 第 5 波 Boss 在場時的防守取捨

## 繁體中文

續作第 18–22 件。本輪只讀證據，基底 `6608aaea5382f2d94df050696316bfcd66b297b0`，CAS v554。用前輪已實證的反擊策略接續至 Boss 在場，透過原生存檔建立起點 SHA-256 `e8f337cc9192a2178935345064ad331fd1acc5bef217cb596f9529db41aab2c5`，城心 648.457 HP。五組 Chromium 原生配置同樣觀察 30 模擬秒。

| 件次 | 玩家操作 | 達成結果 | 城心剩餘 HP |
| --- | --- | --- | ---: |
| 18 | 維持原防線 | 三個具名威脅仍活，Boss 1502.4 HP | 55.897 |
| 19 | 投石車集火 Boss | 投石車實扣 Boss 294 HP，期末 Boss 1208.4 HP，進入下一階段 | 49.777 |
| 20 | 投石車先打護衛 160 | 投石車擊破指定護衛，城心承傷最低 | 122.857 |
| 21 | 投石車先打護衛 161 | 投石車擊破指定護衛，城心承傷比原防線高 18.48 | 37.417 |
| 22 | 城心修理＋神佑 | 花 3 木補 30 HP，另觀測承傷比原防線少 17.28 | 103.177 |

全部在截止時仍是第 5 波，不能稱為 Boss 擊殺或過關。壓制護衛 160 在這個戰局購得較長的防守餘裕，下一步在適合時驗證後續轉火。49 項相關 Node 回歸通過，無頁面錯誤，原始未擊破與較差承傷保留。

同時發現條頓九座住房在受控場景都會射擊，GDD 所寫「最近八座」未定距離基準。已提出選擇，尚未修改或計入完成數。可先推進不依賴該選擇的文明機制與戰鬥操作診斷。

## English

Current goal tasks 18–22. Read-only evidence based on `6608aaea5382f2d94df050696316bfcd66b297b0`, CAS v554. Continued the previously verified counterattack until the Boss was present and recorded a native save with SHA-256 `e8f337cc9192a2178935345064ad331fd1acc5bef217cb596f9529db41aab2c5` at 648.457 core HP. The five native Chromium strategies each ran for 30 simulation seconds.

| Item | Player action | Result | Remaining core HP |
| --- | --- | --- | ---: |
| 18 | Keep defensive positions | All three named threats survived, Boss at 1502.4 HP | 55.897 |
| 19 | Focus the Boss with the mangonel | 294 effective damage from the mangonel, Boss ends at 1208.4 in the next phase | 49.777 |
| 20 | Focus guard 160 | Mangonel killed the target, lowest observed core loss | 122.857 |
| 21 | Focus guard 161 | Mangonel killed the target, 18.48 more core damage than keeping positions | 37.417 |
| 22 | Repair the core and use Aegis | Three wood restored 30 HP, observed damage fell by 17.28 versus keeping positions | 103.177 |

Every branch remained in Wave 5. No Boss kill or clear was observed. Focusing guard 160 buys time in this save, and a follow-up can compare the next target decision. There were 49 focused Node passes and no browser errors. Non-kills and worse outcomes remain archived. A separate controlled diagnosis observed nine Teuton houses firing. GDD gives a nearest-eight cap without a distance reference. That choice is pending and is not counted as a completed task.
