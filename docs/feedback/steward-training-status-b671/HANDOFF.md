# 軍事總管顯示實際停產原因

## 繁體中文

本輪第 4 件，累計第 53 件。自動補兵的全局摘要現在保留實際預算或人口限制，只有沒有符合的候選或其他適用障礙才顯示一般受阻。建築的個別說明與實際扣款、目標優先級及預留規則沿用。

Chromium 原生總管面板中，保留 1000 食物會零扣款、零排隊。舊版摘要為「不可用／受阻」，新版為「等待預算」。解除預留後，兩版都用 40 食排入一名刀盾兵。Node 64 項回歸通過，含名額不足以容納守衛但人口尚未滿額的例子。

## English

Current batch task 4, cumulative 53. The military steward summary exposes actual budget or population blockers. The generic blocked state is used when neither applies. Per-building details, spending, priorities and reserve policy are retained.

The native Chromium steward panel used a 1,000-food reserve. Neither build spent resources or queued a unit. The baseline showed generic blockage and the candidate showed budget waiting. Both queued one infantry for 40 food after releasing the reserve. Sixty-four related Node checks passed, including a guard needing more room than remains under a partially filled cap.
