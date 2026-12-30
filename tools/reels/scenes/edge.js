// "Where does the sea end?": over the edge of the disk, down the falls, under the rock, and back up over the ice
exports.data={...require('./common').data,length:14.25};
exports.setup=function(data,K){const S={},{cl,io,soft}=K,r=R.rim(),at=(u,dy,s)=>({cx:r.a*Math.cos(u*Math.PI),cy:r.cy+r.b*Math.sin(u*Math.PI)+dy,scale:s});
 const sea=at(.44,-700,.62),brim=at(.44,500,.3),deep=at(.47,1900,.17),tip=at(.5,4150,.19),all={cx:0,cy:r.cy+2600,scale:.034},world=K.world(),ice=at(1.46,-120,.85),ice2=at(1.54,-120,.85),home=K.mon('turtle',2.4,40);
 S.at=t=>{
  if(t<2.4)return{cam:K.zoom(sea,brim,soft(cl(t/2.4)),1)};
  if(t<5.2)return{cam:t<3.9?K.zoom(brim,deep,soft((t-2.4)/1.5),1):K.zoom(deep,tip,soft((t-3.9)/1.3),1)};
  if(t<8.2)return{cam:K.zoom(tip,all,io(cl((t-5.2)/1.7)),1),night:cl((t-6.9)/1)};
  if(t<11.4)return{cam:t<9.7?K.zoom(all,ice,io((t-8.2)/1.5),1):K.zoom(ice,ice2,soft((t-9.7)/1.7),1),night:1-cl((t-8.6)/1)};
  return{cam:K.zoom(ice2,home,io(cl((t-11.4)/1.9)))}};
 const L=[[0,2.4,'Where does|the sea end?','Biển kết thúc ở đâu?'],[2.4,5.2,'So what is|under the world?','Dưới thế giới có gì?',84],[5.2,8.2,'Nothing.|It just floats','Không có gì. Nó lơ lửng'],[8.4,11.4,'A wall of ice|holds the sea in','Bức tường băng giữ biển lại',84],[11.4,14.25,'And people|live here','Và có người sống ở đây']];
 S.overlay=(o,t)=>{K.titles(o,t,L);K.sign(o,t,12.4,14.25)};
 return S};
