// "Our AI took an exam": NICS Language goes from 1 of 30 to the release that answers residents now. Numbers: the public page /mind
const V={old:{step:12021,ok:1},mid:{step:51423,ok:30},q:'What is the First Light Tower?',a:'First Light Tower is the heart of the world and my home.'};
exports.data={...require('./common').data,length:15.75,V};
exports.setup=function(data,K){const S={},{cl,io,out,soft,lerp}=K,c=R.world.center,V=data.V;
 const tower=K.pt(c,c,1.05,230),square=K.pt(c,c,2.3,60),city=K.pt(c,c,.42,40),world=K.world(),top=K.pt(c,c,1.5,420);
 S.at=t=>{
  if(t<3)return{cam:K.push(square,1+.1*t/3),night:1};
  if(t<6)return{cam:K.zoom(K.push(square,1.1),city,io(cl((t-3)/2.6)),1),night:1};
  if(t<9)return{cam:t<7.5?K.zoom(city,tower,io(cl((t-6)/1.1)),1):K.push(tower,1+.06*(t-7.5)/1.5),night:1};
  if(t<10.5)return{cam:K.zoom(K.push(tower,1.06),world,io(cl((t-9)/1.4)),1),night:1};
  if(t<13.9)return{cam:K.zoom(world,top,io(cl((t-10.5)/1.3)),1),night:1-cl((t-11)/1.2)};
  return{cam:K.zoom(top,square,io(cl((t-13.9)/1.7)),1),night:cl((t-14.6)/1)}};
 const L=[[0,3,'Our AI took|an exam: 1 of 30','AI của chúng tôi đi thi: 1/30',84],[3,6,'So it went|back to school','Thế là nó đi học lại',84],[6,9,V.mid.ok+' of 30.|Every answer passed',V.mid.ok+'/30. Đỗ hết mọi câu',84],[9,11,'Built from zero|in our own lab','Tự xây từ con số 0',84],[11,13.9,'Now it answers|the residents','Giờ nó trả lời cư dân',84],[13.9,15.75,'What would|you ask it?','Bạn sẽ hỏi nó điều gì?']];
 const rr=(x,y,w,h,r)=>{o.beginPath();o.roundRect(x,y,w,h,r)};
 // the 30 answers of the exam as lamps
 const lamps=(o,n,al,pop)=>{o.save();o.globalAlpha=al;o.fillStyle='rgba(6,14,36,.78)';rr(110,1130,860,300,44);o.fill();
  for(let i=0;i<30;i++){const x=182+(i%10)*79.5,y=1205+Math.floor(i/10)*75,on=i<n,k=on?1+.45*Math.max(0,1-(n-i)/3)*pop:1;o.beginPath();o.arc(x,y,24*k,0,7);if(on){o.shadowColor='#ffd46b';o.shadowBlur=36;o.fillStyle='#ffe08a'}else{o.shadowBlur=0;o.fillStyle='rgba(120,140,180,.28)'}o.fill()}o.restore()};
 const step=(o,v,al)=>{o.save();o.globalAlpha=al;o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';const s=Math.round(v).toLocaleString('en-US'),w=(t,y,px,col)=>{o.font='800 '+px+'px Inter';o.lineWidth=px*.18;o.strokeStyle='rgba(6,14,36,.92)';o.strokeText(t,540,y);o.fillStyle=col;o.fillText(t,540,y)};w(s,1230,130,'#7ff0ff');w('training steps · bước học',1335,46,'#fff');o.restore()};
 const bubble=(o,s,x,y,mine,al)=>{if(al<=0||!s)return;o.save();o.globalAlpha=al;o.textAlign='left';o.textBaseline='middle';o.font='600 42px Inter';const W=[];let l='';for(const q of s.split(' ')){if(o.measureText(l+' '+q).width>700&&l){W.push(l);l=q}else l=l?l+' '+q:q}W.push(l);const w=Math.max(...W.map(z=>o.measureText(z).width))+72,h=W.length*56+44,X=mine?1080-x-w:x;o.fillStyle=mine?'#2dd4bf':'rgba(8,32,52,.94)';rr(X,y+(1-al)*30,w,h,34);o.fill();if(!mine){o.strokeStyle='rgba(103,232,249,.6)';o.lineWidth=3;o.stroke()}o.fillStyle=mine?'#03211f':'#eafcff';W.forEach((z,i)=>o.fillText(z,X+36,y+(1-al)*30+50+i*56));o.restore();return h};
 S.overlay=(o,t)=>{K.titles(o,t,L);const f=(a,b)=>cl((t-a)/.25)*cl((b-t)/.25);
  if(t<3)lamps(o,t>.75?1:0,cl((3-t)/.25),cl((1.2-t)/.4));
  if(t>=3&&t<6)step(o,lerp(V.old.step,V.mid.step,soft(cl((t-3.3)/2.3))),f(3,6));
  if(t>=6&&t<9){const n=Math.floor(V.mid.ok*cl((t-6.5)/1.5));lamps(o,n,f(6,9),t<8?1:0)}
  if(t>=11&&t<13.9){const h=bubble(o,V.q,70,1040,true,f(11.05,13.9));bubble(o,V.a||'…',70,1040+(h||0)+26,false,f(11.6,13.9))}
  K.sign(o,t,14.1,15.75)};
 return S};
