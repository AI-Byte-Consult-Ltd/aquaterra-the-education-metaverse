// "10 seconds to 2027": ten monuments of the world, one a beat, and the tower at midnight
exports.data={...require('./common').data,length:14.4};
exports.setup=function(data,K){const S={},{cl,io,out}=K,c=R.world.center,B=.9,Z=B*10;
 const hops=[['colossus',1.9,190,'Colossus of the Harbour'],['castle',1.9,60,'Castle above the Clouds'],['pagoda',2.4,60,'Pagoda of Nine Winds'],['lace',2.1,60,'Iron Lace Tower'],['lighthouse',2.4,60,'Lighthouse of the Ancients'],['turtle',2.6,60,'Turtle Tower of the Lake'],['spire',2.1,60,'Desert Star Spire'],['fivelotus',2.5,60,'Temple of the Five Lotuses'],['noongate',2.9,60,'Imperial Noon Gate'],['bridge',3.1,60,'Bridge of a Hundred Lanterns']].map(h=>({cam:K.mon(h[0],h[1],h[2]),n:h[3]}));
 const sq=K.pt(c,c,2.2,60),tower=K.pt(c,c,1.05,230),world=K.world();
 S.at=t=>{
  if(t<Z){const i=Math.floor(t/B),k=(t-i*B)/B,from=i&&K.push(hops[i-1].cam,1.14);return{cam:i&&k<.42?K.zoom(from,hops[i].cam,io(k/.42)):K.push(hops[i].cam,1+.14*out(i?(k-.42)/.58:k)),night:1}}
  if(t<12.4)return{cam:t<10.2?K.zoom(K.push(hops[9].cam,1.14),sq,io((t-Z)/1.2)):K.zoom(sq,tower,io((t-10.2)/2.2),1),night:1};
  return{cam:K.zoom(tower,world,io(cl((t-12.4)/1.6)),1),night:1}};
 const L=[[Z,12.4,'Happy|New Year!','Chúc mừng năm mới!',120],[12.4,14.4,'Where will you|live in 2027?','Năm 2027 bạn sống ở đâu?',84]];
 const word=(o,s,y,px,w,col)=>{o.font=w+' '+px+'px Inter';o.lineWidth=px*.12;o.strokeStyle='rgba(6,14,36,.92)';o.strokeText(s,540,y);o.fillStyle=col;o.fillText(s,540,y)};
 S.overlay=(o,t)=>{if(t<Z){const i=Math.floor(t/B),k=(t-i*B)/B;o.save();o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';word(o,'Count with us · Đếm cùng nhé',250,56,800,'#ffe9a8');const z=i?1+.5*Math.pow(1-cl(k/.3),2):1;o.save();o.translate(540,530);o.scale(z,z);o.translate(-540,-530);word(o,String(10-i),530,380,800,'#fff');o.restore();if(k>.3||!i)word(o,hops[i].n,1420,hops[i].n.length>20?54:64,700,'#fff');o.restore()}
  K.titles(o,t,L);K.sign(o,t,12.6,14.4)};
 return S};
