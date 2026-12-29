// "Wait for the lanterns": one long glide over the lotus lake while the day goes out
exports.data={...require('./common').data,length:13.5};
exports.setup=function(data,K){const S={},{cl,io,soft}=K;
 const boat=K.mon('turtle',4,-30),t1=K.mon('turtle',2.3,40),br=K.mon('bridge',2.9,60),ng=K.mon('noongate',2.7,60),pl=K.mon('pillar',3.1,60),fl=K.mon('fivelotus',2.2,90);
 const a=K.mon('turtle',1.3),b=K.mon('noongate',1.3),wide={cx:(a.cx+b.cx)/2,cy:(a.cy+b.cy)/2-20,scale:1.3};
 const legs=[[0,3,boat,t1,soft],[3,6,t1,wide,soft],[6,7.5,wide,br,io],[7.5,9,br,ng,soft],[9,10.5,ng,pl,soft],[10.5,11.7,pl,fl,soft],[11.7,13.5,fl,boat,io]];
 S.at=t=>{const[x,y,p,q,e]=legs.find(l=>t<l[1])||legs[6];return{cam:K.zoom(p,q,e(cl((t-x)/(y-x))),1),night:t<10?cl((t-3.6)/1.9):1-cl((t-12.2)/1.1)}};
 const lines=[[0,3,'Wait for|the lanterns','Chờ đèn lồng sáng lên'],[3,5.25,'The sun goes down…','Mặt trời lặn…',84],[5.6,9,'…and the lake|wakes up','…mặt hồ bừng sáng'],[9,11.7,'Every light here|is in the game','Tất cả đều có trong game',78],[11.7,13.5,'Would you|live here?','Bạn có muốn sống ở đây?']];
 S.overlay=(o,t)=>{K.titles(o,t,lines);K.sign(o,t,11.7,13.5)};
 return S};
