# 最終交付提交重建

核實交付 c714c31709a370725b644357c1de10eb2c7c934a、正式目標 2cd6f099d72a980bfa24dd7ae0f79676918884e8、Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d，起始 CAS v511。前輪 90111f751e8c1ab3d82d59c203b94e99f9680075 至交付的差異全為證據與交接。

本輪十項驗收：從真正最終 SHA 構建、JavaScript 語法檢查、25 檔 SHA-256、雙份獨立重建一致、核對與原已驗收應用的內容一致、1440×900 原生接敵、1024×700 原生接敵、正常開局及四語種子欄位、暫停時回合與準備倒數凍結、正常存檔重載。兩視窗各五次命中扣 22 HP，無頁面錯誤。存讀從正常介面走完。同一 SHA 的兩份構建 manifest 完全一致，資源亦與上一版逐檔相同。

兩件既有缺陷保留：繁中／簡中／日文的開始按鈕仍顯示英文；暫停時內部 game.time 仍走，雖然 runTime 與 prepTimer 凍結。測試器一度用 innerText 讀取受 CSS 大寫影響的英文種子標籤，改用 textContent，原始誤判保留。此輪範圍為確切交付重建與證據，應用原樣。候選維持待審，完整戰役及 GPU 仍不在本輪驗收範圍。

# Rebuild of the final delivery

Verified delivery c714c31709a370725b644357c1de10eb2c7c934a, formal target 2cd6f099d72a980bfa24dd7ae0f79676918884e8, active Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d and initial CAS v511. Changes since the previous build source are evidence and handoff only.

Ten checks cover the exact revision build, JS syntax, 25 SHA-256 hashes, repeat build equality, equality with the prior verified application, native combat at 1440×900 and 1024×700, normal launch and four translated seed labels, frozen run and preparation counters while paused, and native save/reload. Both viewports incurred zero page errors and delivered five hits for 22 HP. Both build manifests match and so do all bytes against the preceding application.

Two existing gaps remain archived. Traditional Chinese, Simplified Chinese and Japanese still display the English start label. Internal game.time continues during pause while runTime and prepTimer remain fixed. An intermediate fixture incorrectly compared CSS-transformed innerText and was corrected to textContent. This batch changes evidence and test tooling. The application is unchanged. Full campaign and hardware GPU acceptance remain outside this slice and the candidate is pending review.
