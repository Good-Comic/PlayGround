# 自然入庫、施工防困與反制兵實際命中

SCHEDULED_RESUME_EXECUTED。本輪從既有自然存檔查明兩項實際操作缺陷並修正，未重做上輪七項生產線功能，沒有新增兵種／索敵政策或公開部署。

## 修正與直接效果

1. 滿載村民接到同種資源的新採集命令，原本仍先走到礦場，才因承載已滿折返交貨。orderGather現在先交貨，再沿既有gatherTarget回採；承載上限仍10+carryBonus，部分同種貨物仍繼續採集、不同種貨物仍先卸下。同步清除舊敵軍target與manualAttack，避免西班牙戰鬥村民改令後又被舊敵軍視野狀態打斷。
2. 既有放置檢查未排除己方單位，能把工坊直接蓋在村民22身上；原本嚴格建物碰撞會使其無法離開。現在只防止新放置範圍與活著己方單位身體重疊，採用原碰撞半徑+0.02，拒絕時不扣款、不建造，原提示明示先移開單位。範圍清空即可正常放置；放置預覽約每0.1模擬秒更新，不需再移滑鼠。檢查不讀取敵方／迷霧單位位置，未更改尋路、碰撞、代價或索敵。

## 重要診斷：舊存檔仍有受困單位

最先從上輪417秒存檔測試，發現村民22已位於完成工坊內部。before.json、after.json及最終legacy-final.json均保留30秒沒有交貨、仍攜10金且位置不變的結果。只改先交貨不能解救已經無合法起步位置的單位；本輪沒有傳送、拆建築、刪碰撞或偷偷修補該舊世界。不得宣稱舊417秒存檔受困問題已解除，也不把本案說成所有C-36繞行的根因。

改用建造前的原始C自然存檔369.7501秒，證明入庫修正與防止再次受困。這不是重跑三角色或完整戰役。SOURCE.json固定兩份原檔來源／SHA；原Owner檔案未改。

## 原生四語與新兵決策鏈

Chromium：原版繁中1440×900，最終版繁中1440×900／簡中1280×720／English1280×720／日本語1366×768，共5場全部完成、零頁面錯誤。相同Seed／原地圖／原資源，原生滑鼠選村民22、右鍵可見金礦55，不修改資源、兵種或RNG。固定60Hz受控續玩，非真人主觀評價或原C玩家完整輸入重播。

- 原版first deposit 380.2834秒，下令後10.5333秒；新版370.6501秒，下令後0.9000秒，提早9.6333秒。兩版均只實際交10金，沒有新增收益；不同時間的庫存不能相減當成修正加了資源，期間原生生產會正常花費。
- 新版額外在模擬尚未推進時，用原生放置嘗試在(18,23)蓋工坊；範圍含己方村民，正確拒絕、資源／建物數／RNG均不變，新提示四語正確。取消放置後再執行同一採礦命令，不以放置失敗當作新訓練或新戰果。
- 繁中補充完整新兵鏈：交貨後範圍清空，原生再放置工坊，388.7334秒完成；按原成本100木／80金訓練，新投石車130於413.7501秒出生，414.7501秒真正到達集結點，state idle、誤差0.05393格。
- 原生選新投石車、右鍵目前可見衝車128，COMMAND_ACCEPTED與EXECUTED成立；417.2668秒來源130對128實扣18HP，既有HUD顯示最近命中−18HP。
- THREAT_REMOVED未達成，目標仍存活；下令時128尚非正在攻擊城心的敵軍。此為手動前置攔截，不冒稱已確認主要傷害來源、擊破或全場減傷。新checkpoint的礦工22已在金礦附近正常採集，不在舊工坊裡。

新combat-checkpoint.json.gz保存最後真實瀏覽器狀態，raw SHA 28c287e73ce1a09a48890df3397fc442d12af8382e548e51e95e581e6eec42da，可直接接續補兵與戰鬥，不需再次建工坊。最終應用b40c496c49dfbfb3481d0c313a96dceea4e3d6a2，171檔正式本機構建逐檔SHA-256與頁內校驗PASS。最初9350ff4版本也保留原始正面結果；b40追加舊戰鬥狀態清理與預覽回歸，未變更主流程時間／收益。

## Node／性能及原始失敗

Node最終50項PASS：full-cargo-return10、construction-resume6、auto-builder-ownership3、population7、rally8、navigation-economy13、gather-preview2、resource-selection1。驗證部分／不同種貨物、carryBonus、木材收益一次、Save／Load、無交貨點不憑空入庫、己方身體邊界與死亡單位、無迷霧洩漏、預覽更新、西班牙舊目標清除。baseline-fail.tap保留原版2項FAIL，baseline-after.tap為修正後2項PASS，不重複加到50。

新測試初次失敗保留new.tap／new-final.tap：自造金礦一開始佔了施工區，且自造ID不在原Seed恢復世界；修正受控fixture使用合法原節點ID與另一位置，沒有改Save／Load引擎求PASS。preview-initial-fail.tap則是測試器忽略Game.update將單次dt上限裁為0.05，改用多個原生小步驗證0.1秒更新，沒有放寬引擎裁切規則。首次Node探針只探垂直點找不到礦點，tool-errors-excerpt.txt明示僅保留摘錄；改為有限偏移、逐一用原生pickAt驗證可點選的可見礦55，沒有修改點選或視野。

放置模式開啟的100／200單位純Node update配對3輪、每輪5模擬秒：100單位P50中位0.414→0.434ms、P95中位0.733→0.672ms；200單位1.246→1.210ms、P95 1.921→1.565ms。存活數固定100／200。但100新版首輪P95 4.305ms為明顯尖峰，原因未確認，原始perf-final.json保留，不用中位數抹平，也不宣稱性能已正式PASS。這不含渲染、DOM、FPS或Windows GPU；heap為未強制GC的共享進程採樣，無法認證洩漏與長期趨勢。初版perf.json亦保留。

NOT_TESTED：完整自然十波、真人趣味、長期穩定、NG+、Windows硬體性能；無新影片。既有受困存檔的恢復策略仍未處理，本輪只防止新陷入；不因這個限制停止其他合法生產／經濟改善。

## Git／Ownership／下一步

安全繼承54d27a1b2558d886148197aa1a45bc085d939cc0；初版9350ff4c9f7cfcf35900ae7dd35bbb2372598fbf，最終應用b40c496c49dfbfb3481d0c313a96dceea4e3d6a2。Task FULL-CARGO-RETURN-4E72B1A9，agent full-cargo-return-4e72b1a9，execution full-cargo-return-20261201-4e72b1a9，分支codex/riftwatch-full-cargo-return-4e72b1a9。CAS認領v454收據caa099a0e25701e8edff6933541a83cdc3a61cec，交付前核實仍屬本實例。Strategy仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。未接管Fun Lab／Feed或改main、Pages、RC、受保護Issue、公開部署／他人Checkpoint。

下一步：直接從新417.2668秒checkpoint驗證礦工與反制兵後續補充，保留多路防守；不要再用仍有受困工人的舊417秒存檔冒稱入庫功能已生效，也不重做本輪建造與四語門檻。probe.mjs的SOURCE_FILE可指定不同來源；BUILD_ROOT／BUILD_BEFORE_ROOT與perf的AFTER_ROOT／BEFORE_ROOT指定明確版本。verify.cjs核對實扣、資源、真到位與舊存檔限制。

STOP_REASON：AGENT_EARLY_STOP，兩項修正與必要自然鏈封存，仍有P1後續，不虛構額度／環境阻塞。EXECUTION_DURATION：見RECOVERY中CAS認領至交接生成的量測範圍，非整輪全部時間。CHECKPOINT_SHA：b40c496c49dfbfb3481d0c313a96dceea4e3d6a2。AUTO_RESUME_AVAILABLE：UNVERIFIED；QUOTA_PERCENT_UNKNOWN。

遠端交付已核實dc2f73b57cef93eae5ce9f50d67382365aee9517。Ownership v455 RELEASED，收據e20632b0e8a1c9ee76fc7705e125a478314b6905；最終僅保存交接收據，不更改應用或公開部署。
