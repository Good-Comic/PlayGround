# 接敵避讓的依賴切片

結論為範圍可縮小，仍待目標版本驗收。以正式目標 2cd6f099d72a980bfa24dd7ae0f79676918884e8、修正 408ba6e0da2e1ecf3cfbaed23c65a7b7078825c6、測試候選 29f67c30823e490332b24c8fbd0533a4aefa4c1e 比對。Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d、GDD Issue 8 明確命令優先及 SHARED-RULES 功能驗收適用。起始 CAS v503，整合與相關候選皆已釋放。此輪為獨立唯讀審查。

| 類別 | 正式目標已具備 | 小範圍候選所需 |
|---|---|---|
| 占位 | game.js stepToward 已在避讓視窗查 Crowd.nearby，使用既有掃掠碰撞檢查路線 | 擴充同陣營原地交戰者的有效占位，沿用目標版本攻擊射程公式。已死亡目標、仍追擊的單位與敵軍不符合此新增條件 |
| 路徑保護 | 正式目標可用只檢查地形的捷徑略過前一個節點 | 同次規劃若有動態占位，禁止以只檢查地形的捷徑縮路。需在新路線／直接捷徑重設標記。保留逐步硬碰撞 |
| 測試命令 | game.js 已有 setSelection、issueCommand、distanceTo、unitRange 及建築矩形射程 | 改用正式目標 screenPos／pickAt 驗證原生點擊，以小型可達場景測兩個原地射手。現行 core-defense.js 點選 helper、Node DOM fixture、dense-trace fixture 在目標樹均不存在，無需移植整個 helper 鏈 |
| 存讀與端點 | 目標具有快照、基本互動射程及排隊預算，缺少 js/movement-save.js 及較新端點保護 | 先用目標既有讀檔後重建路線契約驗收。只有讀檔、末段射程或停滯在目標版重現失敗時，再隔離必要補丁。不得因單一測試擴張到新版存檔架構 |

11/29 的一行只刪除候選已有的上一幀碰撞名單限制，目標沒有這個判斷，因此該行不可直接移植。b33d04fd 的已占用攻擊終點特例、一般移動清障、快取、完整候選測試檔和 814 提交鏈不列為此兩射手場景的既定依賴。更廣的單位／建築終點政策另由相應案例驗收。

最小驗收順序：先重現目標版問題，再以同一地圖／原生命令證實後排入射程且造成 HP 下降。逐段驗證地形與兩名實際阻擋者的掃掠空間。確認射程外追擊、死亡及敵方條件，維持雙 RNG、搜尋配額及短時性能。保存原始失敗和同建構 Chromium 對照。沒有目標版直接證據前保持 PENDING_INTEGRATION_REVIEW。

本輪只提交依賴清單。既有候選 1,193 項 Node PASS 和原始 FAIL 仍保存在對應分支，Chromium 證據僅適用相同應用程式。未執行新測試、建構、移植或部署。

# Attack detour dependency slice

A narrow adaptation appears feasible. Integration remains pending target-specific verification. Compared target 2cd6f099d72a980bfa24dd7ae0f79676918884e8, gameplay fix 408ba6e0da2e1ecf3cfbaed23c65a7b7078825c6 and test candidate 29f67c30823e490332b24c8fbd0533a4aefa4c1e. Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d, explicit command priority in Issue 8 and the feature gates in SHARED-RULES apply. The related tasks were released at CAS v503. This review has independent ownership.

The target already has nearby occupancy queries during replanning, swept collision, attack-range calculations, native selection and commands, and a path budget. The candidate needs an in-range friendly stationary-combat occupancy condition and a guard against static-only waypoint shortcuts after crowd-aware replanning. Reset that guard when a new direct route replaces the detour. Preserve movement collision. Test via the target's existing screenPos, pickAt, selection and issueCommand. The newer core-defense, DOM and dense-trace helper files are absent from the target. Adapt a small local fixture instead of importing that chain. Verify the existing save/load route rebuild contract. Later save or ranged endpoint fixes become dependencies only if the target-specific reproductions require them.

The November 29 change removes a last-collision-list predicate absent in the older target. The occupied attack-goal special case, broadly newer manual movement, cache, complete test fixture chain, and 814-commit ancestry are outside the proposed two-shooter slice. Test the same target scenario before and after with native commands and measured HP loss. Check both swept collision boundaries, occupancy exclusions, RNG, path budget and bounded performance. Keep original failures and matching Chromium evidence. Keep the candidate pending review until the target gates pass.

This delivery is a dependency map. The 1,193 Node passes and original failures remain on the candidate branch. Previously recorded Chromium evidence applies to its original application only. There were no new tests, builds, ports or deployments.
