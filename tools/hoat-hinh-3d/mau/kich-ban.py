# Kịch bản đạo diễn: nguồn duy nhất cho lời, thứ tự cú và thời gian. Phim mẫu 2 cảnh, thay bằng truyện của bạn.
# Câu nói:  (mã, vai, lời, nghỉ trước (giây), thẻ cảm xúc cho giọng, diễn)
# Hành động: (mã, "*", số giây, diễn)
NGON_NGU="en"
# giong = voice_id; ngoai_canh = người dẫn (không vang phòng); pan = lệch trái phải
VAI={"N":dict(ten="NARRATOR",giong="",ngoai_canh=1),"S":dict(ten="KID",giong="",pan=(1.05,.95)),"B":dict(ten="BIG KID",giong="",pan=(.95,1.05)),"T":dict(ten="TEACHER",giong="",pan=(.93,1.05))}
DOC_SO={}   # chữ Whisper hay viết thành số: {"500":"five hundred"}
canh("1","Mười giây sớm","HÀNH LANG, sáng","Hình lạ và luật của khả năng trong một câu.",[
("a1","N","You hear everything ten seconds early.",.1,"","Cận cậu, mắt liếc sang bên."),
("a2","B","What are you smiling at?",.15,"[mocking] ","Anh lớn chắn trước mặt."),
("a3","S","Your mom's about to call.",.2,"[deadpan] ","Cậu không nhìn lên."),
("a4","*",1.3,"Điện thoại trong tay anh lớn sáng lên. Anh nhìn màn hình, nhìn cậu."),
("a5","B","Mom?",.05,"[whispers] ","Áp máy vào tai.")],"Hai người đứng đối diện, điện thoại trên tay anh lớn.")
canh("2","Trả lời sớm","LỚP HỌC","Cái dở của khả năng, bằng một câu đùa.",[
("b1","N","It's less useful in math class.",0,"","Cậu ngồi bàn đầu, cô đứng cạnh bảng."),
("b2","S","No, thank you.",.15,"[deadpan] ",""),
("b3","T","I haven't asked you anything yet.",.45,"","Cô quay lại."),
("b4","*",1.4,"Cậu nhận ra. Nụ cười cứng lại.")],"Cô nhìn cậu, cậu nhìn máy quay.")
