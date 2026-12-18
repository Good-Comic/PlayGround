# FIRE 工人視距｜FIRE-SIGHT-D94B

Strategy v2.4.0 e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d，GDD #8 第 267 行禁止瞄準未揭示工人。Gameplay Integration 2cd6f099d72a980bfa24dd7ae0f79676918884e8 是基底 5b960e64f1c7dbd33764cd15c63a75f09b0e485a 的祖先，未包含新版 FIRE。另查迷霧候選 10ec9278f6528a2e6786243015de8e5178fd0a93，其 js 與實驗構建 7bb6376b618587125ff9aebf4141bd6923a953be 相同，仍採舊火區。沒有合併。第三組只將原版 canSee 接入 FIRE 測試實例，未驗收整合成品。

沿用哥德第二波 prep.gz，受控隔離 62 號射手、47 號工人與城心。沙暴視距 6 格，teamSees 確認 6.5 格沒有敵方視野。原 FIRE 依 7 格搜尋，會新鎖及保留舊鎖，均未出箭。修正僅限制帶 FIRE 標記的遠程兵對工人的追蹤、選敵與點火，共用射手 canSee，無此介面時沿用含沙暴的現行射手視距。未授予隊友視野外射擊。指定射手仍為編隊第一名遠程兵。

- before.txt → after.txt，兩個錯誤鎖定均消失。6 格邊界可鎖定，4 格可射擊。Chromium 原生繼續後受控驗證同樣通過，未測真人反應。
- impact.txt 保留跨版本 FAIL。工人可見時出箭，受控移開射手至 6.5 格後，普通箭仍命中。舊迷霧候選仍會點火，兩組新版 FIRE 均不點火。不可將此結果推廣至所有敵軍或已發射箭矢取消。
- setup-error.txt 與 browser-setup.txt 是測試環境缺檔。probe.txt 初探沒有重設移動後的縱座標及護衛原點，已校正。regression.txt 含受控火區及視距回歸，既有走位數值僅讀前輪封存。Node 21 模組連結、26 檔校驗通過，僅 js/game.js 雜湊改變。

在另建的暫存目錄匯出迷霧候選後執行。impact 模式會因上述舊版差異回傳失敗。

```
p=docs/feedback/fire-sight-d94b
s=docs/feedback/fire-native-c18d/prep.gz
d=$(mktemp -d)
git archive 10ec9278 js $(git ls-tree -r --name-only 10ec9278 assets | grep '\.js$') | tar -xC "$d"
node "$p/sight.mjs" "$s" "$d"
node "$p/sight.mjs" "$s" "$d" impact
python "$p/browser.py" . "$s" replay
sha256sum -c "$p/resources.sha256"
```
