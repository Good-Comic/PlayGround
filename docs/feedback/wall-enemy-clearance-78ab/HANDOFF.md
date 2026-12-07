# 城牆與城門不得覆蓋敵軍

依 GDD，城牆和城門不能直接蓋在敵軍腳下。鼠標預覽只反映可見敵軍，送出時仍檢查實際占位。迷霧中的敵軍若占住工事，只會收到原本的無法放置提示。這類拒絕仍可能顯示該點目前無法施工。其他建物沿用原規則。

Chromium 實際按下城牆按鈕並點地放置。有敵軍時修正前扣 15 石並建地基，修正後保留 500 石且無地基，敵軍離開後才扣 15 石。Node 17 項定向測試 PASS。自然波次未重跑。本輪第 18 項。

# Enemy clearance for walls and gates

Walls and gates cannot cover enemy units. Only visible enemies affect placement previews, while final placement checks occupancy. An obscured blocker produces the generic rejection already used for unavailable sites, which can still indicate that placement failed. Other buildings retain their existing rules.

Chromium placed a wall through the actual controls. The original spent 15 stone and placed a foundation over an enemy. The corrected build retained all 500 stone until that unit moved away. Seventeen targeted Node tests passed. No natural campaign replay was performed. This is task 18.
