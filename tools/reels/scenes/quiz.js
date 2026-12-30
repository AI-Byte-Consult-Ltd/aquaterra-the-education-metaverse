// "Name it in one second": six wonders, a ring that runs out, the name they carry in the game
exports.data={...require('./common').data,length:15};
exports.setup=function(data,K){const S={},{cl,io,out}=K,H=2.2,A=1.45;
 const hops=[['arena',3.2,40,'Great Arena','Đấu Trường Lớn'],['stones',3.4,30,'Circle of Dawn Stones','Vòng Đá Bình Minh'],['leaning',2.7,90,'Leaning Bell Tower','Tháp Chuông Nghiêng'],['guardians',3.4,50,'Guardians of the Isle','Những Người Gác Đảo'],['rose',2.7,90,'Rose Rock Gate','Cổng Đá Hồng'],['lace',2.1,130,'Iron Lace Tower','Tháp Ren Sắt']].map(([id,s,dy,en,vi])=>({cam:K.mon(id,s,dy),en,vi}));const both=K.pt(data.P.x-13,data.P.y+2,.52,-10);
 S.at=t=>{if(t<13.2){const i=Math.floor(t/H),u=t-i*H,from=i&&K.push(hops[i-1].cam,1.16);return{cam:i&&u<.5?K.zoom(from,hops[i].cam,io(u/.5)):K.push(hops[i].cam,1+.05*cl(u/A)+.11*out(cl((u-A)/.35)))}}
  return{cam:K.zoom(K.push(hops[5].cam,1.16),both,io(cl((t-13.2)/1.3)))}};
 const L=[[13.2,15,'How many|did you get?','Bạn đoán đúng mấy câu?']];hops.forEach((h,i)=>{L.push([H*i,H*i+A,i?'Number '+(i+1):'Name it before|the ring ends',i?'Đây là gì?':'Đoán tên trước khi hết giờ',i?92:84]);L.push([H*i+A,H*(i+1),h.en,h.vi,h.en.length>19?72:84])});
 S.overlay=(o,t)=>{K.titles(o,t,L);if(t<13.2){const u=t%H;if(u<A){const k=1-u/A;o.save();o.translate(540,1330);o.lineWidth=22;o.strokeStyle='rgba(6,14,36,.7)';o.beginPath();o.arc(0,0,84,0,7);o.stroke();o.strokeStyle='#ffd46b';o.lineCap='round';o.beginPath();o.arc(0,0,84,-Math.PI/2,-Math.PI/2+Math.PI*2*k);o.stroke();o.fillStyle='#fff';o.strokeStyle='rgba(6,14,36,.92)';o.lineWidth=16;o.font='800 96px Inter';o.textAlign='center';o.textBaseline='middle';o.strokeText('?',0,4);o.fillText('?',0,4);o.restore()}}K.sign(o,t,13.5,15)};
 return S};
