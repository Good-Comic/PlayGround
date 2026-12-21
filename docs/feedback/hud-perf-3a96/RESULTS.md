# 戰場提示更新成本

從 c6ef8b7c1811ba66cbd1d7b7b116bb1a9a4af2d3 接續。其遊戲檔與 85b97e6b 相同。既有三輪 250 混戰的 UI 平均 16.95 至 32.92 ms，繪圖 30.18 至 41.09 ms，沒有提供游標停留時間，無法把整體耗時歸因於提示框。

## 局部對照

python hover.py 構建目錄。Chromium 154，沿用混合 250 單位配置，凍結模擬後以滑鼠位置選取護衛 20，再於同一段 JS 中呼叫 120 次 updateHover。MutationObserver 監看提示文字與子節點，另計算尺寸屬性讀取次數。原始輸出見 before.txt、after.txt。

|構建|內容變更|讀取寬／高|120 次同步呼叫合計|
|---|---|---|---|
|85b97e6b|120|120／120|80.5 ms|
|ecd9e927|0|0／0|約 0.4 ms|

單次短測受計時解析度與機器負載影響，未包含瀏覽器延後的排版、合成或繪圖，不能推算 FPS 或宣稱節省相同的每幀時間。兩版均通過繁中、簡中、英文、日文在 1600×1100、1024×720 的血量、資源變更、拖曳隱藏與恢復及右下邊界檢查。構建各自核實 172 檔。

Node 先以原版重現尺寸讀取失敗，修正後執行 node --test tests/hover-refresh.test.mjs tests/resource-selection.test.mjs tests/selection-live-panel.test.mjs。三個檔案通過。

舊版 91569e2 時鐘 89.659% 以及 rally-perf-6b93 三輪混戰 FAIL 皆保留。未變更移動、計時、測試門檻、畫布座標、核心平衡或正式整合。未執行 Windows 硬體驗收。

正常開局的 live.py 以原生游標移入城鎮中心，提示位置為滑鼠右方 16 px、下方 18 px，生命 3000／3000。移出後隱藏。見 live.txt、live.png。
