# Tiếng động và nhạc, mốc theo mã câu: "a3" đầu câu, "a3$" cuối câu, "a3:mom" lúc nói chữ mom, cộng trừ giây: "a3+.2"
# s(tên file, mốc, dB, lệch trái phải): đỉnh tiếng rơi đúng mốc. nen(): nền phòng. lap(): lặp nền thật. buoc(): bước chân
nen("a1","a5$+.3",-52,60,420)
buoc("a1:early","a2-.1",.42,-22,.2)
s("impactSoft_medium_000","a2-.05",-12,.2)
for i in range(3):s("impactGeneric_light_000","a4+%.2f"%(.25+i*.13),-20,.3)   # điện thoại rung
s("handleSmallLeather","a4+.55",-18,.3)
nen("b1","b4$",-54,60,380)
s("bookFlip2","b1:math",-18,-.3)
s("impactWood_light_002","b2$+.15",-20,.2)
# khoảng im: (từ, đến, giữ lại bao nhiêu)
IM=[("b3$","b4+.6",.3)]
# nhạc: (tên file trong nhac/, từ, đến, dB, giây bắt đầu trong bài hoặc "manh" = đoạn mạnh nhất, vào, ra). Ghi nguồn từng bài.
NHAC=[]
