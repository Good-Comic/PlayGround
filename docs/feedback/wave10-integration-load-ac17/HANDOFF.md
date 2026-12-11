# 正式整合版的第十波存檔與集火驗證

測試版本為 codex/riftwatch-gameplay-integration 的 2cd6f099d72a980bfa24dd7ae0f79676918884e8。從該提交原樣匯出 index.html、js、assets、styles.css，在本機提供服務。證據分支繼承 ad4badc260ab94a37e7e71f3230c7523d0c10976。本輪未合併程式。

- **直接發現存檔 FAIL。** Chromium 154 的兩個獨立設定檔各自存入候選版原鍵與原始 JSON，第九波結算和第十波 118.02 秒都沒有出現「繼續」。候選與整合的 localStorage 鍵不同。是否跨命名空間匯入涉及原存檔保留，不宜直接共用或覆寫。
- **隔離匯入後，第九波恩賜恢復 FAIL。** 在空白設定檔將相同 JSON 原封不動放入整合版儲存鍵，再從畫面點選繼續。城心 3600、階段 boon，第九波封存的三張候選牌恢復為零，畫面也無卡可選。整合版 restore 未還原 boonChoices，continueRun 隱藏恩賜面板。同存檔的完整戰術流程在選牌處中斷。
- **隔離匯入後，第十波局部戰術 PASS。** 118.02 秒城心 1572.65、首領 #395 存活。滑鼠選取 #402、Shift 加選 #430，右鍵點騎射手 #420，兩門均接令。往後八個模擬秒內 #430 命中兩次、#402 一次，目標由 97 HP 降至零以下。末擊包含溢傷。首次腳本誤用較新版本的可見性介面，已保留錯誤；修正後各組皆無瀏覽器錯誤。
- **正式整合版完整通關 NOT_TESTED。** 上述局部驗證無法涵蓋護衛城心、戰時維修及清場。本輪亦未量測真人反應。下一個最小整合項目是審查候選版的恩賜序列化／恢復與讀檔面板相依，驗收同一存檔還原原三張牌且只可領取一次。正式分支變更另循授權流程。

重現方式：將上述整合提交的網站檔案匯出至獨立目錄，用 probe.py 依序傳入網站目錄、wave10-farwatch-split-e23f/wave9-native-end.json.gz、wave10-core-battery-a72e/screen-native.json.gz 與輸出目錄。來源存檔均在證據分支 docs/feedback 下。結果、輸入雜湊與兩張畫面同目錄保存。

## Wave 10 save and focus verification on formal integration

The exact integration commit and candidate evidence parent are identified above. Chromium 154 did not offer Continue for either untouched candidate storage slot. In two separate compatibility profiles, the same JSON bytes were placed under the integration key. The Wave 9 boon checkpoint loaded with full core HP but no choices or visible cards, blocking continuation. The native fight loaded at 118.02s with boss #395 alive. A mouse selection and shift-click selected mangonels #402 and #430; both accepted a right-click on horse archer #420. Within eight simulation seconds #430 hit twice and #402 once, killing the target from 97 HP including final overkill. The first harness error was retained; the corrected trials logged no browser errors. This is a localized tactical pass; integration victory and human reaction time remain untested. Review restoration of the exact three cards, the choice overlay and single-claim behavior before proposing a formal merge. No gameplay or deployment changes. The probe accepts the exact site export, the two archived gzip files and an output directory.
