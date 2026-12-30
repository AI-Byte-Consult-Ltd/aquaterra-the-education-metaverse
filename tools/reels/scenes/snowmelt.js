// "Same place, no snow": the holiday snow goes away under a line, as it will after 5 January
exports.data={...require('./common').data,length:14};
exports.setup=function(data,K){const S={},{cl,io,soft}=K,H=2;
 const hops=[[249,179,1.9,'Sakura Terrace'],[108,84,1.9,'Maple Crown'],[66,229,1.9,'Verdant Canopy'],[255,289,1.9,'Amber Sands'],[329,400,1.7,'Coral Reach'],[242,242,1.9,'Lionfall Steppe']].map(([x,y,s,n])=>({cam:K.pt(x,y,s),n}));const world=K.world();
 S.at=t=>{if(t<12){const i=Math.floor(t/H),u=t-i*H,from=i&&K.push(hops[i-1].cam,1.1);
   return{cam:i&&u<.6?K.zoom(from,hops[i].cam,io(u/.6)):K.push(hops[i].cam,1+.1*soft(cl((u-(i?.6:0))/(i?1.4:2)))),wipe:u>=.8?soft(cl((u-.8)/.8)):0}}
  return{cam:K.zoom(K.push(hops[5].cam,1.1),world,io(cl((t-12)/1.3))),wipe:1}};
 const L=[[0,12,'Watch the snow|disappear','Nhìn tuyết biến mất nhé',84],[12,14,'Snow or no snow?|Pick a side','Có tuyết hay không?',84]];
 S.overlay=(o,t)=>{K.titles(o,t,L);if(t<12){const i=Math.floor(t/H),u=t-i*H;if(!i||u>.45){o.save();o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';o.font='800 76px Inter';o.lineWidth=13;o.strokeStyle='rgba(6,14,36,.92)';o.strokeText(hops[i].n,540,1400);o.fillStyle='#fff';o.fillText(hops[i].n,540,1400);o.restore()}}K.sign(o,t,12.3,14)};
 return S};
