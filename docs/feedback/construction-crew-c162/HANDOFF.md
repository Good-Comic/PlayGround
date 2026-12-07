# 多人施工效率與派工抉擇

落到施工範圍且能工作時，第一名村民以完整速度施工，第 2 至第 4 名各加半份效率。第 5 名起不再加速，最高 2.5 倍。仍能指派全隊，額外村民可接替離開的成員。既有工時、動作與施工受傷規則保留。

Chromium 右鍵派遣 1、2、4、6 名村民，所有命令被接受。有效工速原為 1、2、4、6 倍，修正後是 1、1.5、2.5、2.5 倍。Node 19 項 PASS，未測自然開局經濟平衡。本輪第 20 項。

# Construction crew efficiency

The first active nearby builder contributes full speed. The next three add half speed each for a 2.5× maximum. Larger crews can still receive the order and replace departing builders. Other construction rules are retained.

Native Chromium orders were accepted for crews of one, two, four, and six. The measured progress ratios changed from 1, 2, 4, and 6 to 1, 1.5, 2.5, and 2.5. Nineteen targeted Node tests passed. Natural economy balance was not measured. This is task 20.
