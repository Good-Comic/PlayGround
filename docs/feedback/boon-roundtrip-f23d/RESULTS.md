# 第九波選恩賜到第十波準備期的讀檔檢查

承接 bb2ab3ffa7b51ea48388a8351562c3387ada2e75。正式 Gameplay Integration 2cd6f099d72a980bfa24dd7ae0f79676918884e8 尚未包含待選恩賜恢復。查驗其獨立候選 e0cf8be1a660204ad610efe22705be4ff8dee4d2 的後繼 786400c147324ce459fadde7b910c5aa4892c029。與最新存檔辨識線分開，無合併或跨版遷移。

兩份第九波封存複本均重現 FAIL。三張待選牌正確，第八張已領取的 farwatch 被排到第一。領牌進入第十波後再讀，六種分支也都重排。比對欄位中僅已領取順序不同。候選使用卡牌定義順序，最新辨識線已依存檔順序處理，不應在辨識線重做。詳見 before.txt，SHA 為解壓原文。這是受控相容性檢查，不是完整遊戲或跨版本戰況等價驗收。

重現方式，在含兩個來源的儲存庫執行

```
d=$(mktemp -d)
git archive 786400c1 js | tar -xC "$d"
for id in farwatch-split-e23f decoy-b04c; do
  git show ad4badc260ab94a37e7e71f3230c7523d0c10976:docs/feedback/wave10-$id/wave9-native-end.json.gz >"$d/$id.gz"
done
node docs/feedback/boon-roundtrip-f23d/roundtrip.mjs "$d" "$d/farwatch-split-e23f.gz" "$d/decoy-b04c.gz"
```
