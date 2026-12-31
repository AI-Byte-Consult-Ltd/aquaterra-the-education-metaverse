// Films a reel from the live game: node shoot.js scenes/<name>.js <outdir> [part] [parts] [fps] [onlyTimes,comma]
// The page is the public game as a guest. The camera, the hour and the turn of the map are set for each frame;
// every picture is painted by the game's own renderer. Player names and sale signs are left out.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,,sceneFile,out,part='0',parts='1',fpsA='30',only]=process.argv;const FPS=+fpsA;
const scene=require(path.resolve(sceneFile));fs.mkdirSync(out,{recursive:true});

// what every scene can use, inside the page
const kit=function(D){const K={};const cl=K.cl=v=>Math.max(0,Math.min(1,v));
 K.lerp=(a,b,k)=>a+(b-a)*k;K.io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;K.out=k=>1-Math.pow(1-k,3);K.soft=k=>k*k*(3-2*k);
 // a camera over a point of the world, for any side of the map; dy moves the picture down, in screen points
 const memo={};K.pt=(x,y,s,dy=0,rot=0)=>{const key=[x,y,rot].join();if(!memo[key]){setRot(rot);R.focusPoint(x,y,1);memo[key]=[R.camera.cx,R.camera.cy]}const[a,b]=memo[key];return{cx:a,cy:b-dy/s,scale:s}};
 K.mon=(id,s,dy=0,rot=0)=>{const m=D.m[id];return K.pt(D.P.x+m[0],D.P.y+m[1],s,dy,rot)};
 K.world=()=>{setRot(0);R.fit();return{...R.camera,cy:R.camera.cy-60}};
 // smooth zoom between two views (van Wijk and Nuij): the camera draws back and comes down again
 K.zoom=(a,b,k,rho=1.25)=>{const w0=540/a.scale,w1=540/b.scale,dx=b.cx-a.cx,dy=b.cy-a.cy,d2=dx*dx+dy*dy,r2=rho*rho,r4=r2*r2;
  if(d2<1)return{cx:K.lerp(a.cx,b.cx,k),cy:K.lerp(a.cy,b.cy,k),scale:540/(w0*Math.pow(w1/w0,k))};
  const d1=Math.sqrt(d2),b0=(w1*w1-w0*w0+r4*d2)/(2*w0*r2*d1),b1=(w1*w1-w0*w0-r4*d2)/(2*w1*r2*d1),r0=Math.log(Math.sqrt(b0*b0+1)-b0),r1=Math.log(Math.sqrt(b1*b1+1)-b1),L=(r1-r0)/rho,s=k*L,c0=Math.cosh(r0),u=w0/(r2*d1)*(c0*Math.tanh(rho*s+r0)-Math.sinh(r0));
  return{cx:a.cx+u*dx,cy:a.cy+u*dy,scale:540/(w0*c0/Math.cosh(rho*s+r0))}};
 K.push=(c,k)=>({...c,scale:c.scale*k});
 const put=(o,s,x,y,px,w,col='#fff')=>{o.font=`${w} ${px}px Inter`;o.lineWidth=px*.18;o.strokeStyle='rgba(6,14,36,.92)';o.strokeText(s,x,y);o.fillStyle=col;o.fillText(s,x,y)};
 // [from, to, english with | for a new line, vietnamese, size?]
 K.titles=(o,t,lines)=>{o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';for(const [a,b,en,vi,size] of lines)if(t>=a&&t<b){const k=a===0?1:K.out(cl((t-a)/.18)),z=K.lerp(.86,1,k);o.save();o.globalAlpha=k;o.translate(540,320);o.scale(z,z);
  const L=en.split('|'),px=size||(L.some(l=>l.length>20)?66:92);L.forEach((l,i)=>put(o,l,0,i*px*1.12,px,800));put(o,vi,0,(L.length-1)*px*1.12+px*.5+44,46,700,'#ffe9a8');o.restore()}};
 K.sign=(o,t,from,end)=>{if(t<from)return;o.save();o.globalAlpha=K.out(cl((t-from)/.25))*cl((end-t)/.2);put(o,'AquaTerra World',540,1370,72,800);put(o,'Free to play · Chơi miễn phí',540,1448,46,700);o.restore()};
 return K};
(async()=>{
 const proxy=process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined;
 const b=await chromium.launch();
 const c=await b.newContext({serviceWorkers:'block',viewport:{width:540,height:960},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'en-US',timezoneId:'Europe/Sofia',proxy});
 const p=await c.newPage();p.on('pageerror',e=>console.log('page:',e.message));
 // DIST=<folder>: the game's files come from a local build that is not published yet; the server answers stay the live ones
 if(process.env.DIST)await p.route(u=>u.hostname==='aquaterra.aibyteconsult.com',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname),f=path.join(process.env.DIST,path.normalize(u));return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):path.extname(u)?r.fulfill({status:404,body:''}):r.fulfill({path:path.join(process.env.DIST,'index.html')})});
 await p.goto('https://aquaterra.aibyteconsult.com/world',{timeout:60000});await p.waitForTimeout(6000);
 const ok=await p.evaluate(()=>{const isR=o=>o&&typeof o==='object'&&o.camera&&typeof o.draw==='function'&&typeof o.focusPoint==='function';
  for(const cv of document.querySelectorAll('canvas')){let f=cv[Object.keys(cv).find(k=>k.startsWith('__reactFiber'))];
   while(f){let s=f.memoizedState;while(s&&typeof s==='object'&&'next'in s){if(s.memoizedState&&isR(s.memoizedState.current)){window.R=s.memoizedState.current;window.CV=cv;return true}s=s.next}f=f.return}}return false});
 if(!ok)throw new Error('renderer of the game not found');
 await p.evaluate(()=>{
  window.D=R.draw.bind(R);R.draw=()=>{};R.resize(540,960,2);
  R.showResidents=false;R.showLabels=false;R.residents=[];/* cages of sea farms cover the water with a pattern: not in the picture, also when the page asks for the fields again */
  const dry=m=>new Map([...m].filter(([id])=>!R.world.plots[id].water)),sf=R.setFields.bind(R);R.setFields=(m,...a)=>sf(dry(m),...a);R.fields=dry(R.fields);R.fieldsKey='';
  for(const k of ['drawOwned','drawSales','drawAttractions','drawPlaceDot','drawFinds','drawFounderPosts','drawTraveller','drawBridge'])R[k]=()=>{};
  window.posts=R.drawStelePosts.bind(R);
  window.OUT=document.createElement('canvas');OUT.width=1080;OUT.height=1920;window.o=OUT.getContext('2d');
  window.NIGHT=document.createElement('canvas');NIGHT.width=1080;NIGHT.height=1920;
  window.hour=-1;window.setHour=h=>{if(h!==hour){hour=h;R.refreshDaylight(new Date(2026,11,29,Math.floor(h),Math.round((h%1)*60)))}};
  window.setRot=n=>{let g=0;while(R.rotation!==((n%4)+4)%4&&g++<4){R.rotate(1);R.turning=null}};
  window.frame=t=>{const f=S.at(t);const T=200000+t*1000;
   const paint=(h,w=true)=>{if(R.winter!==w){R.winter=w;hour=-1}setHour(h);if(f.turn!=null){setRot(f.rot);R.camera={...f.cam};D(T);R.rotate(1);R.turning.start=T-f.turn*420;D(T);R.turning=null}
    else{setRot(f.rot||0);R.camera={...f.cam};D(T)}};
   R.drawStelePosts=f.posts?posts:()=>{};
   paint(f.night>=1?23:13);
   o.globalAlpha=1;
   if(f.night>0&&f.night<1){o.drawImage(CV,0,0);paint(23);o.globalAlpha=f.night;o.drawImage(CV,0,0);o.globalAlpha=1}
   else o.drawImage(CV,0,0);
   // the same picture without the holiday snow comes in from the left (f.wipe 0..1)
   if(f.wipe>0){paint(f.night>=1?23:13,false);const x=1080*f.wipe;o.save();o.beginPath();o.rect(0,0,x,1920);o.clip();o.drawImage(CV,0,0);o.restore();if(x<1080){o.fillStyle='#fff';o.fillRect(x-5,0,10,1920)}}
   S.overlay(o,t,f)};
 });
 await p.evaluate(`window.K=(${kit.toString()})(${JSON.stringify(scene.data)});window.S=(${scene.setup.toString()})(${JSON.stringify(scene.data)},K)`);
 await p.evaluate(()=>{R.snowfall=S.snow!==false;R.groundKey=''});
 const total=Math.round(scene.data.length*FPS);
 let list=only?only.split(',').map(t=>Math.round(+t*FPS)):[...Array(total).keys()].filter(i=>i>=Math.floor(total*part/parts)&&i<Math.floor(total*(+part+1)/parts));
 // the pictures of the island load on the first look: warm up day and night on every side
 for(const n of [0,1,2,3,0])for(const h of [13,23]){await p.evaluate(([n,h])=>{setHour(h);setRot(n);R.focusPoint(378-30.1,228.5+3.7,.6);D(1)},[n,h]);await p.waitForTimeout(700)}
 await p.waitForTimeout(1500);
 for(const i of list){const u=await p.evaluate(t=>{frame(t);return OUT.toDataURL('image/jpeg',.95)},i/FPS);fs.writeFileSync(path.join(out,String(i).padStart(5,'0')+'.jpg'),Buffer.from(u.split(',')[1],'base64'))}
 await b.close();console.log('done',part,list.length);
})().catch(e=>{console.error(e);process.exit(1)});
