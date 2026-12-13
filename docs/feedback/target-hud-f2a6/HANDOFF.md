# 主將回攻目標與神盾受益者

正式整合基底 2cd6f099d72a980bfa24dd7ae0f79676918884e8，候選程式 f3a66f0b170e20615f0db3eb0b786752da3e4fde。認領 INTEGRATION-TARGET-HUD-F2A6，CAS v740。改動限單選單位的既有狀態文字及神盾提示。群組仍顯示編成。未移植其他分支的全軍摘要或改動戰鬥判定。

同存檔、畫面像素、時序與 Chromium 比對使用 b5c04db9116632c7e17dde5ba48928e3eda2f9c3 的 audit.py、input.json.gz 與 click.json。回攻第一個更新幀從「固守陣地」變為「指定目標：弓騎兵」。五個觀測點的主將座標、目標、護盾與模擬時鐘一致。提示由「3 名士兵」改為「村民 ×2 · 裂界守望者 ×1」。當次沒有投石車受盾。截圖 counter.png、field.png 與原始 hud.json 在本目錄。命令與移動 PASS，命中、解除威脅與真人體驗未測。

Node 定向回歸與四語 654 鍵驗證 PASS。自靜態資源封裝解出網站後 Chromium 回攻與神盾重播 PASS。封裝 SHA-256 為 b9b06df661bc3f739c97ac18f0f0d263aab1fa40aa5339c4dd7f10b8ddf7baa0。跨分支 Playtest 打包工具先因參數須為完整 SHA，修正後因正式整合基底缺少 KNOWN-ISSUES.md 而 FAIL；靜態封裝不替代該工具驗收。未重跑全戰役。下一步是核對預定整合基底的可見性判定及選取欄變更，再進行整合驗收。
