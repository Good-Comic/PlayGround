# 地形及事件危險圈對齊真實作用範圍

## 繁體中文

本輪第 6 件，累計第 55 件。一般地形與事件警示圈現在以等距投影換算地面圓形，避免看似在外圈卻仍受波及。沿用既有首領專用預警與地形傷害規則。

受控 Chromium 中，距離落點 2.7 格的步兵前後均受 14 傷，原畫面在警示外，新畫面在警示內；3.1 格外的步兵皆無傷。Node 28 項相關回歸通過，保留原始 FAIL 與修正後畫面。自然地形事件分布未驗證。

## English

Current batch task 6, cumulative 55. Terrain and event previews now project their actual circular world footprints onto the isometric field. Boss-specific warnings and terrain damage are retained.

Controlled Chromium infantry 2.7 tiles from the impact lost 14 HP in both builds. The old preview excluded them, and the candidate included them. Infantry at 3.1 tiles stayed unharmed. Twenty-eight related Node checks passed. Baseline failure and the candidate screenshot are archived. Natural event distribution was not tested.
