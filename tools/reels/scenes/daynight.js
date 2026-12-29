// "Day or night?": every monument twice, the night comes on the beat
exports.data={...require('./common').data,length:15};
exports.setup=function(data,K){const S={},{cl,io,out}=K;
 const hops=[['castle',2.0,130,'Castle above the Clouds','Lâu Đài Trên Mây'],['pagoda',2.5,110,'Pagoda of Nine Winds','Tháp Chín Ngọn Gió'],['lighthouse',2.4,110,'Lighthouse of the Ancients','Hải Đăng Cổ Đại'],['pyramid',2.5,70,'Great Pyramid','Đại Kim Tự Tháp'],['colossus',2.1,110,'Colossus of the Harbour','Người Khổng Lồ Bến Cảng'],['noongate',3.0,60,'Imperial Noon Gate','Ngọ Môn Hoàng Thành'],['spire',2.2,130,'Desert Star Spire','Desert Star Spire'],['bridge',3.2,60,'Bridge of a Hundred Lanterns','Cầu Trăm Đèn Lồng']].map(([id,s,dy,en,vi])=>({cam:K.mon(id,s,dy),en,vi}));
 const HOP=1.5;const both=K.pt(data.P.x-13,data.P.y+2,.52,-10);
 S.at=t=>{if(t<12){const i=Math.floor(t/HOP),u=t-i*HOP,from=i?K.push(hops[i-1].cam,1.12):null,k=u/.4;
   const cam=from&&k<1?K.zoom(from,hops[i].cam,io(k)):K.push(hops[i].cam,1+.05*cl(u/.75)+.07*out(cl((u-.75)/.3)));
   return{cam,night:u<.75?(i&&k<.5?1-k*2:0):cl((u-.75)/.1)}}
  return{cam:t<14.2?K.zoom(K.push(hops[7].cam,1.12),both,io(cl((t-12)/1.2))):K.zoom(both,hops[0].cam,io((t-14.2)/.8)),night:t<14.2?1-cl((t-13)/.8):0}};
 const lines=[[0,1.5,'Day…|or night?','Ngày hay đêm?'],[12,15,'Pick one.|There is only one','Chọn đi, mỗi nơi chỉ có một']];
 hops.forEach((h,i)=>i&&lines.push([HOP*i+.3,HOP*(i+1),h.en,h.vi===h.en?'Tháp Sao Sa Mạc':h.vi,h.en.length>23?62:78]));
 S.overlay=(o,t)=>{K.titles(o,t,lines);K.sign(o,t,12.4,15)};
 return S};
