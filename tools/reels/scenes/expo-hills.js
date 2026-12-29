// "Last week this was open sea": the new island, its monuments, the night, the whole world again
exports.data={...require('./common').data,length:17.25};
exports.setup=function(data,K){const S={},{cl,io}=K;
 const world=K.world(),isl=K.pt(data.mid.x,data.mid.y,.62),near=K.pt(data.mid.x,data.mid.y,.62*Math.pow(1.13,4));
 const hops=[['castle',2.0,130,'Castle above the Clouds','Lâu Đài Trên Mây'],['colossus',2.1,110,'Colossus of the Harbour','Người Khổng Lồ Bến Cảng'],['pagoda',2.4,110,'Pagoda of Nine Winds','Tháp Chín Ngọn Gió'],['rose',2.7,90,'Rose Rock Gate','Cổng Đá Hồng'],['windmill',2.8,90,'Windmill of the Green Hill','Cối Xay Gió Đồi Xanh'],['gardens',2.7,90,'Hanging Gardens','Vườn Treo'],['fivelotus',2.6,90,'Temple of the Five Lotuses','Đền Năm Đóa Sen'],['redgate',3.0,60,'Red Gate on the Water','Cổng Đỏ Trên Mặt Nước']].map(([id,s,dy,en,vi])=>({cam:K.mon(id,s,dy),en,vi}));
 const a=K.mon('turtle',1.45),b=K.mon('noongate',1.45),valley={cx:(a.cx+b.cx)/2,cy:(a.cy+b.cy)/2-20,scale:1.45},bridge=K.mon('bridge',3.7,20);
 const H0=3.75,HOP=.75;
 S.at=t=>{
  if(t<1.5)return{cam:K.zoom(world,isl,io(cl((t-.2)/1.3)))};
  if(t<H0){const q=(t-1.5)/.5625,n=Math.min(3,Math.floor(q));return{cam:K.pt(data.mid.x,data.mid.y,.62*Math.pow(1.13,n+io(cl((q-n)/.7))))}}
  if(t<H0+HOP*8){const i=Math.floor((t-H0)/HOP),k=(t-H0-i*HOP)/HOP,from=i?K.push(hops[i-1].cam,1.08):near;
   return k<.52?{cam:K.zoom(from,hops[i].cam,io(k/.52)),hop:i,in:k/.52}:{cam:K.push(hops[i].cam,1+.08*(k-.52)/.48),hop:i,in:1}}
  if(t<12.75){const k=cl((t-9.75)/.75);return{cam:k<1?K.zoom(K.push(hops[7].cam,1.08),valley,io(k)):K.push(valley,1+.14*(t-10.5)/2.25),night:cl((t-10.7)/1.1)}}
  if(t<14.625){const k=cl((t-12.75)/.6);return{cam:k<1?K.zoom(K.push(valley,1.14),bridge,io(k)):K.push(bridge,1+.05*(t-13.35)/1.275),night:1,posts:k>.8}}
  return{cam:K.zoom(K.push(bridge,1.05),world,io(cl((t-14.625)/1.6))),night:1-cl((t-15.2)/1)}};
 const lines=[[0,1.5,'Last week this|was open sea','Tuần trước nơi đây còn là biển'],[1.5,3.75,'Now it has|16 monuments','Giờ đã có 16 công trình'],[10.1,12.75,'Then night falls','Rồi đêm xuống'],[12.95,14.625,'Only one of each,|waiting for a name','Mỗi công trình chỉ có một'],[14.9,17.25,'Which one|is yours?','Bạn chọn công trình nào?']];
 hops.forEach((h,i)=>lines.push([H0+HOP*i+.24,H0+HOP*(i+1),h.en,h.vi,h.en.length>23?70:78]));
 S.overlay=(o,t)=>{K.titles(o,t,lines);K.sign(o,t,15.4,17.25)};
 return S};
