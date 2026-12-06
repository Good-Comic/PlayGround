# 密集部隊的正確還原

## 繁體中文

本次 101 件續作目標第 4 件。基底 `16e51fdf7cbc23089f2832b4a9f6884f8e205fa4`，獨立 CAS v542。復用已完成的 `73cf17e3a3970fda4397e640035a698c59ceface` 相容修正概念，並確認缺陷仍在目前護衛候選分支。原讀檔讓既有單位走新兵找空位的流程，擁擠時略過單位。修正版直接保留紀錄的單位位置，完成全體實體還原後回接傷害、採集、交付和目標參照。新兵仍走原部署與碰撞檢查。候選既有護衛、移動與載入流程規則沿用。

Chromium 受控密集場景以原生暫停、儲存、重載和繼續測試。基線 223→222，指揮官與選擇遺失；修正後 223→223，指揮官 19 與選取都保留，零頁面錯誤。定向基線 5 PASS／5 FAIL，全數保留；修正後 10 PASS。Node 戰術、集火、護衛、軍務與存讀合計 138 PASS。沒有復原先前已寫回存檔的遺失單位，未驗證自然十波或 Windows GPU。下一步核對共用續玩入口的完整性檢查，避免開出無法遊玩的破損檔。

## English

Task 4 of the 101-task goal. Base `16e51fdf7cbc23089f2832b4a9f6884f8e205fa4`, independent CAS v542. Reused the verified approach from `73cf17e3a3970fda4397e640035a698c59ceface` after proving the bug still existed on the current guard candidate. The loader used fresh-unit placement and discarded entities in crowded areas. Restored entities now retain their recorded positions, and references are resolved after the roster is built. New recruits still use existing deployment and collision checks. Existing guard and movement rules remain in use.

A controlled Chromium scene used native pause, save, reload and Continue. The baseline dropped the commander and selection, restoring 222 of 223. The candidate restored all 223, including commander 19 and selection, with no page errors. Targeted Node went from 5 PASS and 5 FAIL to 10 PASS. All 138 scope regressions passed. Previously resaved lost units are not recovered. Full campaign and physical GPU were not tested. Next, check eligibility validation for damaged saves at the shared Continue entry point.
