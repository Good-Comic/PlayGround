# RW-COORD-001 / MINI-UNION-8D32
台帳 #23，CAS v815，mini-8d32-20261223，認領 63d25f055f2ecf66272a5c543a89fa0bc436a244。已核實原型及證據 223feb2357727f4e1f3c37654974092fdc8c3dee。限 docs/feedback/mini-union-8d32/ 下 union.js、clip.js、bench.py、clip、scratch、pixels 各自的 json 與 txt，以及 RESULTS.md、RECOVERY.json、HANDOFF.md。原遊戲及 HUD 未改。clip 像素 FAIL，scratch 受控像素與整圖 P95 PASS，實戰 INCONCLUSIVE，歷史 FAIL 保留。未合流。QUOTA_PERCENT_UNKNOWN。核實交接後釋放。

下一步核對台帳與 CAS，先以密集隊形內部的單位穿越多重重疊區，測試局部重畫與原覆蓋裁剪的逐幀一致性。若要接入遊戲，須先與熊秘確認共用 js/ui.js 修改範圍。
