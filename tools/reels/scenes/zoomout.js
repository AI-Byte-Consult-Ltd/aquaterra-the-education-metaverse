// "How far can you zoom out?": from one boat to the whole world, a turn, and down into the lights
exports.data={...require('./common').data,length:15};
exports.setup=function(data,K){const S={},{cl,io,soft}=K,c=R.world.center;
 const boat=K.mon('turtle',4,-30),world=K.world();const tower=K.pt(c,c,1.05,230),square=K.pt(c,c,2.2,60);
 S.at=t=>{
  if(t<6)return{cam:K.zoom(boat,world,Math.pow(cl((t-.3)/5.5),1.15)*1)};
  if(t<7.5)return{cam:world,night:soft(cl((t-6.2)/1.1))};
  if(t<9.75)return{cam:K.zoom(world,square,io(cl((t-7.5)/1.9))),night:1};
  if(t<12)return{cam:K.zoom(square,tower,soft(cl((t-9.75)/2.2)),1),night:1};
  return{cam:K.zoom(tower,boat,io(cl((t-12)/2.6))),night:1-cl((t-12.6)/1.2)}};
 const lines=[[0,2.6,'How far can|you zoom out?','Thu nhỏ được đến đâu?'],[2.6,4.6,'Keep going…','Tiếp tục nào…'],[4.6,7.5,'It is a whole|flat world','Cả một thế giới phẳng'],[7.7,9.75,'Now the other|way','Giờ thì ngược lại'],[9.75,12,'A city that|never sleeps','Thành phố không ngủ'],[12,15,'Where would|you settle?','Bạn sẽ sống ở đâu?']];
 S.overlay=(o,t)=>{K.titles(o,t,lines);K.sign(o,t,12.4,15)};
 return S};
