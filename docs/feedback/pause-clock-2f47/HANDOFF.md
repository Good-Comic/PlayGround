# 暫停保留模擬期限

依 Issue 8 暫停時所有遊戲計時凍結。舊 game.update 在 paused 檢查前先累加 this.time。AI、單位、收入與冷卻值雖停止更新，減速、避讓與封鎖等使用絕對期限的機制會失去剩餘時間，存檔也包含超前的 time。此為已知 GDD 缺陷。修正僅將暫停時的累加停下，保留相機與粒子更新及原有倍速。

十項交付為準備期時鐘、戰鬥期時鐘、減速期限、冷卻、收入、AI／單位更新、RNG 呼叫、暫停存檔時鐘、恢復後對照，以及原生 Chromium 暫停及重載。六秒基線失去減速，候選保持原速率且恢復後去除相機與存檔時間戳的快照配對一致。初次對照受到測試包裝 RNG 狀態和相機插值干擾，保留 FAIL 並在恢復前卸除觀測包裝、比對遊戲相關快照。未宣稱嚴格存讀路線等價。五份 Node 檔案全部 PASS，25 檔構建核實，完整戰役未測。候選待審，未公開部署。

# Preserve simulation deadlines during pause

Issue 8 freezes game timers during pause. The old update advanced internal time before the pause exit. AI, units, income and cooldown counters already stopped, but absolute deadlines for slow, crowd avoidance and blocked targets expired and the save included the advanced clock. The narrow fix stops that increment while paused and preserves camera, particle and speed behavior.

Ten deliverables cover prep and wave clocks, slow deadlines, cooldown, income, unit updates, RNG calls, saved pause time, matching resumed progression and native Chromium pause/reload. Baseline lost the slow during a six-second pause. The candidate retained the same speed and resumed with matching gameplay snapshots, excluding camera and save timestamp. The first instrumentation mismatch is archived. The comparison removes the RNG wrapper on resume and excludes camera interpolation. Strict route equivalence across save/load is unverified. Five Node test files and 25 build hashes passed. Candidate pending review. No full campaign or deployment.
