# 整合候選的恩賜續玩

從 786400c147324ce459fadde7b910c5aa4892c029 分支獨立修正，繼承 e0cf8be1 的待選還原。沿用已實作的 9a1a6709 取得順序與選牌凍結，以及 5240f9f7 的轉場保護。未合併其他分支、未開放跨版遷移。原始檔及兩種儲存鍵保持隔離。

## 判定

- 原始順序 FAIL 在 fdb85c450483ee41b68fc7c9ca92f927477737f3 的 docs/feedback/boon-roundtrip-f23d/before.txt。原三張待選恩賜正確，已取得第八張 farwatch 被重排到第一位。現在依快照順序去重，略過不認識的已領取 ID，不重套效果。舊檔若已被重排，無法推回原順序。
- wait-before.txt 是順序修正後的獨立失敗。第九波讀檔後選牌等待 60 步共三秒，木材增加 17，單位、建築與 RNG 改變。修正後選牌與準備期暫停的快照除相機、儲存時間外均無差異。開啟選牌的同幀不再執行後續戰場更新。
- after.txt 兩份封存複本，六條選擇路徑。核對波次、進度、資源、效果、報告、城心生命、隨機狀態及兩種牌序。逐一領取、重複命令、準備期再讀皆通過。test.txt 另測非零重抽、無效選項、暫停及重複套用。
- Chromium 154，1440×900。隔離測試用第九波封存複本，繁中顯示金牙、戰時輪替、破片彈。等待三秒後仍一致，實際按第三張並領取，暫停儲存後重載、續玩。僅第二次讀檔暫停更新以核對計時和出兵計畫，隨後確認倒數推進。這是受控續玩，非全戰役驗收。
- Node 20 模組編譯連結、25 檔 SHA-256 核對通過。未正式封裝。僅驗證上述範圍，不保證其他版本地圖、所有事件或跨波排序等價。

## 重現

```
d=$(mktemp -d)
p=docs/feedback/boon-history-ce57
git show fdb85c45:docs/feedback/boon-roundtrip-f23d/roundtrip.mjs >"$d/roundtrip.mjs"
for id in farwatch-split-e23f decoy-b04c; do
  git show ad4badc260ab94a37e7e71f3230c7523d0c10976:docs/feedback/wave10-$id/wave9-native-end.json.gz >"$d/$id.gz"
done
node "$d/roundtrip.mjs" . "$d/farwatch-split-e23f.gz" "$d/decoy-b04c.gz"
node "$p/wait.mjs" . "$d/farwatch-split-e23f.gz"
node tests/boon-restore.test.mjs
python "$p/browser.py" . "$d/farwatch-split-e23f.gz" "$d"
sha256sum -c "$p/resources.sha256"
```

跨版遷移 SPEC_DECISION_REQUIRED。若批准，先於副本驗證版本、地圖、恩賜與進度欄位，預覽差異，所有必要欄位可無損還原才讓玩家另存新檔。保留來源，不自動覆寫、重抽或略過待選。
