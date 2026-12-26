// Vai của phim này. Mã vai trùng VAI trong kich-ban.py. ĐỔI màu, tóc, da, đồ đeo cho đúng kênh trước khi dựng thật.
// Số phần áo quần, S: 0 áo, 1 lai, 2 cổ tay áo, 3 áo trong, 4 quần, 5 gấu, 7 giày, 8 đế, 9 mũi giày
//   G: 0 vest, 1 ve áo, 2 áo lót, 3 váy, 4 tất, 5 giày | M: 0 áo len, 1 xắn tay, 2 áo trong, 3-6 tạp dề, 7 quần, 9 giày
//   B: 0 áo khoác, 1 tay áo, 2 lai, 4 cổ, 6 cổ tay, 8 áo trong, 9 quần, 11 giày
// Đồ đeo: import {mu} from './dao-cu-2.js' rồi thêm deo:[n=>mu(n,'#2f8a8b')] (hợp kiểu S; kiểu B tóc dựng nên mũ bị tóc xuyên)
globalThis.CHU_BIEN={'WELCOME':'ROOM 12','GO TEAM!':'SCIENCE FAIR'}
export const VAI={
  S:['S',{da:'#a86f48',toc:['#2a2026','#5a4650'],mau:{0:'#3f7fa0',1:'#326682',2:'#326682',4:'#4a4c57',5:'#6d7080',7:'#e9e2d0',8:'#fbf8ef'}}],
  B:['B',{da:'#e5ae84',toc:['#6b3a24','#b9733f'],mau:{0:'#5d8f5a',2:'#4a7848',4:'#4a7848',6:'#4a7848',9:'#36506b'}}],
  T:['G',{toc:['#1f2233','#4d5690'],kinh:'#c8202c',mau:{0:'#2f6f72',1:'#24565a',3:'#3b3750'}}]}
