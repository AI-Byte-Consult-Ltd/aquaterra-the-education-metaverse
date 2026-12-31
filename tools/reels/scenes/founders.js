// "100 Founders of 2027": the golden lighthouse with a number that runs, the wall with a hundred empty places, the shared
// fireworks, and the wall again. No buyers and no count are shown: the numbers on the lighthouses are only examples of a number.
exports.data={...require('./common').data,length:15.5};
exports.setup=function(data,K){const S={},{cl,io,out,soft}=K,c=R.world.center;
 const setWall=R.setWall.bind(R);R.setWall=()=>{};setWall({taken:new Set(),label:''});
 const light=(id,n,x,y)=>({id,kind:'goldlight',group:'decor',plotId:0,x:x+.5,y:y+.5,mine:false,name:null,n});
 const free=(cx,cy)=>{for(let r=0;r<12;r++)for(const [dx,dy] of [[r,0],[0,r],[-r,0],[0,-r],[r,r],[-r,-r],[r,-r],[-r,r]]){const x=Math.round(cx+dx),y=Math.round(cy+dy);if(S.land(x,y))return[x,y]}return[Math.round(cx),Math.round(cy)]};
 S.land=(x,y)=>true;
 const D0=R.world.districts.find(d=>/Sakura/.test(d.name))||R.world.districts[0],home=S.home=free(D0.cx??D0.x,D0.cy??D0.y);
 const ring=[...Array(10)].map((_,i)=>{const a=i/10*6.2832+.3;return[Math.round(c+Math.cos(a)*(9+i%3*3)),Math.round(c+Math.sin(a)*(9+i%3*3))]});
 const wx=data.mid&&378+9.2,wy=228.5;
 const L0=K.pt(home[0],home[1],17,330),L1=K.pt(home[0],home[1],9.5,250),L2=K.pt(home[0],home[1],2.8,170);
 const W0=K.pt(wx,wy,5,250),W1=K.pt(wx,wy,7,330),W2=K.pt(wx,wy,4.4,130);
 const C0=K.pt(c,c,1.35,330),C1=K.pt(c,c,1.05,300);
 S.n=t=>100-Math.floor(99*soft(cl(t/2.4))+.001);
 S.at=t=>{
  const one=light('a',Math.min(100,S.n(t)),home[0],home[1]);
  R.fireworks=t>=9.9&&t<12.6;
  if(t<8.9)R.things=[one];else R.things=ring.slice(0,Math.floor(cl((t-9.4)/1.6)*10)).map((p,i)=>light('r'+i,i+1,p[0],p[1]));
  if(t<2.8)return{cam:K.zoom(L0,L1,soft(t/2.8)),night:soft(cl((t-.7)/.9))};
  if(t<6.2)return{cam:t<4.6?K.zoom(L1,L2,io((t-2.8)/1.8)):K.push(L2,1+.06*(t-4.6)),night:1};
  if(t<9)return{cam:t<8?K.zoom(K.push(L2,1.096),W0,io((t-6.2)/1.8)):K.zoom(W0,W1,soft((t-8)*.6)),night:1};
  const w9=K.zoom(W0,W1,soft(.6));
  if(t<12)return{cam:t<10.4?K.zoom(w9,C0,io((t-9)/1.4)):K.zoom(C0,C1,soft((t-10.4)/1.6)),night:1};
  return{cam:t<13.7?K.zoom(C1,W2,io((t-12)/1.7)):K.push(W2,1+.05*(t-13.7)),night:1}};
 const T=[[0,2.8,'Only 100 people|will have this','Chỉ 100 người có được',88],[2.8,6.2,'A golden lighthouse|with your number','Hải đăng vàng mang số của bạn',78],[6.2,9.2,'Your name|on this wall','Tên bạn trên bức tường này',96],[9.2,12.2,'10 lit = fireworks|for the whole city','10 hải đăng sáng: pháo hoa cho cả thành phố',80],[12.2,15.5,'Become one|of the 100','Trở thành một trong 100 người',104]];
 const put=(o,s,y,px,w,col)=>{o.font=w+' '+px+'px Inter';o.lineWidth=px*.18;o.strokeStyle='rgba(6,14,36,.92)';o.strokeText(s,540,y);o.fillStyle=col;o.fillText(s,540,y)};
 S.overlay=(o,t)=>{K.titles(o,t,T);if(t>12.6){o.save();o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';o.globalAlpha=out(cl((t-12.6)/.25));put(o,'1–10 January 2027',1330,72,800,'#ffd95a');put(o,'with the 25,000 Tide pack',1415,50,700,'#fff');put(o,'AquaTerra World',1500,60,800,'#fff');o.restore()}};
 return S};
