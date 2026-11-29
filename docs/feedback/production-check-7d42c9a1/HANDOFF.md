# 補兵等待檢查時間與暫停回饋

## 玩家可見改善

既有玩家報告指出補兵等待不易理解；原有ready狀態只有「等待下一次自動生產檢查」。本輪在既有建築診斷中增加「距下次全軍檢查約N模擬秒」，並在暫停時明示必須關閉總管並恢復遊戲才會前進。這是已授權的等待回饋改善，不宣稱原生生產程式故障。

只在status=ready且計時有效時顯示；停用、手動優先、滿佇列、人口或預算限制不以倒數取代原主要原因。數值是開啟／更新時的快照，不新增持續倒數或每幀DOM。tooltip說明每次檢查最多安排一筆訂單，仍依建築輪替、人口及預算判定，不保證這座建築下一次立即排兵。

## 修改範圍

- js/stewards.js導出MILITARY_CHECK_INTERVAL=13，js/game.js用同一常數取代原13字面值，正式節奏不變。
- js/production-readback.js只讀autoTimers.military與paused，計算剩餘模擬時間並在原HTML診斷加一段文字。
- js/locales.js提供繁中、簡中、English、日本語完整文案。
- 沒有新增設定、按鈕、面板、Canvas、定時器或存檔欄位，不改費用、預留、人口、輪替、軍隊優先權、抽卡、RNG、AI或波次。

## 驗證與實際結果

| 項目 | 結果／範圍 |
|---|---|
| Node | 最終46項PASS：新等待回饋、既有資源診斷、手動生產存檔、軍事輪替及總管恢復；初批32項有重疊，不相加 |
| 只讀／暫停 | 反覆閱讀不改快照、資源或兩套RNG；暫停計時不變，恢復後到原13秒檢查才排兵 |
| Save/Load | 正式autoTimers讀檔後仍得到相同剩餘時間，沒有另存UI倒數 |
| 四語Chromium | 原生開總管→展開兵營→讀取診斷→關閉不儲存→原生完整Game.update固定60Hz；1440×900／1280×720／1366×768，零pageerror |
| 正式構建 | 前後各169個資源SHA-256逐檔及頁內完整性通過；後版來源21dc928bd1a2361093d84e08f03b47da686cf53a |
| 前後模擬 | 同尺寸繁中結尾完整序列化snapshot SHA 2fc6ced5c045bbd7ad41436139005af7acbd4e68122e2d292b77828e11c8f7a0相同，不把不同語言／視窗相機hash強求相同 |

受控條件為單兵營啟用、自動經濟關閉、沒有工人採集、高庫存、軍務計時10秒。原生面板打開時paused=true，後版顯示約3模擬秒及暫停說明，前版無此文字。暫停期間呼叫120次正式更新仍time=100、timer=10、queue=0；關閉恢復後2.9模擬秒timer=12.9且未扣款，接續到原檢查後排入一筆非手動militia訂單，食物5000→4964、黃金5000→4991。前後相同，沒有製造額外生產。

資料閱讀→理解等待提示→關閉及恢復→正式檢查→扣款與排兵可追溯；但這是工程操作驗證，不冒稱真人已理解或趣味／勝率提升。此處驗證的是排入佇列，不是完成訓練或戰場傷害。

browser/waiting.png已人工檢視，原診斷與關閉／儲存列可見。Node v24.19.0；Chromium154.0.8037.57／SwiftShader。無完整自然戰役、三角色重測、NG+、Windows實體GPU、長期記憶體或100／200交戰FPS；這次沒有尋路／渲染／大型單位邏輯變動，不重做相關歷史矩陣。未重試已否決效能方案。

## 安全繼承與所有權

安全父系b5549d720d7a30d6f8bb14af160ec992f894bf91；前版正式構建539023f3070ca59be7379eeb1019ad6a31be1cd8與父系遊戲程式相同。有效Strategy遠端仍e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d。

獨立Task PRODUCTION-CHECK-7D42C9A1／agent production-check-7d42c9a1／execution production-check-20261129-7d42c9a1；branch codex/riftwatch-production-check-7d42c9a1。認領v432，收據eb8f3a5c23724e9d03ea32d9e12490a37758ff7e。舊Fun Lab、軍事規則與Feed Owner均未接管、釋放或覆寫。

未修改main、Pages、RC、公開部署、受保護Issue、OpenCode或排程。最終交接SHA及釋放以遠端收據核對，不遞迴刷新本檔。

STOP_REASON：AGENT_EARLY_STOP；完成獨立實際改善及定向驗證後交付，仍有後續合法待辦，不虛構環境或額度阻塞。
EXECUTION_DURATION：UNKNOWN（完整回合未保存起始計時；受控模擬時長如上）。
CHECKPOINT_SHA：正式遊戲來源21dc928bd1a2361093d84e08f03b47da686cf53a。
NEXT_AUTHORIZED_TASK：用既有玩家證據改善下一個能改變決策的補兵缺口或接敵問題，不重做已完成等待顯示；護衛優先權等核心政策仍需正式規格。
AUTO_RESUME_AVAILABLE：UNVERIFIED；QUOTA_PERCENT_UNKNOWN。
