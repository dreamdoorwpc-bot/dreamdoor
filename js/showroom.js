/* DREAMDOOR 3D: scroll-driven showroom walk, turnable frame models, Duracap section. */
{
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ok=false;
try{const t=document.createElement('canvas');ok=!!window.THREE&&!!(t.getContext('webgl2')||t.getContext('webgl'))}catch{}
if(ok){
const T=THREE,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
const canvasTex=(w,h,paint)=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x};
const grain=(g,w,h,base,dark,n)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.strokeStyle=dark;for(let i=0;i<n;i++){g.globalAlpha=.05+Math.random()*.16;g.lineWidth=.6+Math.random()*2;const x=Math.random()*w,a=Math.random()*9;g.beginPath();for(let y=0;y<=h;y+=h/12)g.lineTo(x+Math.sin(y/h*5+a)*w*.012,y);g.stroke()}g.globalAlpha=1};
const wpc=canvasTex(256,256,(g,w,h)=>grain(g,w,h,'#c2a88c','#6f5439',120));
const std=(color,rough=.7,o={})=>new T.MeshStandardMaterial({color,roughness:rough,...o});
const frameMat=std(0xffffff,.62,{map:wpc}),steel=std(0xaab4c2,.32,{metalness:.75});
const box=(p,w,h,d,x,y,z,m)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;p.add(b);return b};

/* Soft-box studio used for reflections. */
function studio(r){const e=new T.Scene(),b=(c,w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);e.add(m)};
 e.background=new T.Color(.16,.18,.22);b(new T.Color(5,4.6,4),4,.1,2,0,5,0);b(new T.Color(2.4,2.5,2.8),.1,3,3,-6,2,1);b(new T.Color(2.6,2.1,1.5),.1,3,2,6,2,-1);b(new T.Color(.1,.09,.08),20,.1,20,0,-3,0);
 const g=new T.PMREMGenerator(r),t=g.fromScene(e,.03).texture;g.dispose();return t}
/* One stage per canvas: sizes itself and draws only while on screen. */
function stage(canvas,fov,tick,shadow){
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.5:2));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 r.shadowMap.enabled=!!shadow;r.shadowMap.type=T.PCFSoftShadowMap;
 const s={r,scene:new T.Scene(),cam:new T.PerspectiveCamera(fov,1,.05,60),w:1,h:1,seen:false};s.scene.environment=studio(r);let on=false,last=0,slow=0;
 const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||(w==s.w&&h==s.h))return;s.w=w;s.h=h;r.setSize(w,h,false);s.cam.aspect=w/h;s.cam.updateProjectionMatrix()};
 const loop=t=>{if(!on)return;requestAnimationFrame(loop);size();const dt=Math.min(.05,(t-last)/1000||.016);slow=Math.max(0,slow+(t-last>45&&t-last<400?1:-1));if(slow>45&&r.getPixelRatio()>1){r.setPixelRatio(1);s.w=0;slow=0}last=t;tick(s,dt,t/1000);r.render(s.scene,s.cam)};
 const io=new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!on){on=true;s.seen=true;requestAnimationFrame(loop)}else on=v});io.observe(canvas);
 return s;
}
/* Drag sideways to turn; a slow sway otherwise. */
function turner(canvas,start){
 const a={y:start,v:0,idle:0};let x=null;
 canvas.addEventListener('pointerdown',e=>{x=e.clientX;try{canvas.setPointerCapture(e.pointerId)}catch{}});
 canvas.addEventListener('pointermove',e=>{if(x===null)return;const d=(e.clientX-x)*.011;x=e.clientX;a.y+=d;a.v=d;a.idle=0});
 for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,()=>x=null);
 a.step=dt=>{if(x!==null)return a.y;a.idle+=dt;a.y+=a.v;a.v*=.92;if(!calm&&a.idle>2.5)a.y+=Math.sin(a.idle*.7)*dt*.22;return a.y};
 return a;
}

/* ---------- Showroom walk ---------- */
const flatApi={onroom(){},onstart(){},onspot(){}};
/* hall: a TV that plays DREAMDOOR videos, the founder's photo and the certificates */
const wall={},WALLS=[['ecoste',-3.73,2,.76,.473],['igbc',-3.73,1.4,.66,.51],['zed',-2.93,1.72,.6,.828],['griha',-4.47,1.72,.54,.753],['founder',-2.1,1.76,.76,.891],['indiamart',-1.28,1.72,.58,.689],['udyam',-.59,1.72,.54,.717]];
let tvMat,tvV,tvLoad,spot='';
const later=u=>new Promise((r,n)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=n;document.head.append(s)});
const picture=src=>new Promise(r=>{const i=new Image();i.onload=()=>{const t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;r(t)};i.src=src});
const dress=()=>later('js/wall-images.js').then(async()=>{for(const k in wall){const m=wall[k];m.map=await picture(WALL[k]);m.color.set(k=='founder'?0xffffff:0xd2d0cc);m.needsUpdate=true}const pt=await picture(WALL.tv);if(!tvMat.map){tvMat.map=pt;tvMat.color.set(0xffffff);tvMat.needsUpdate=true}}).catch(()=>{});
const tvOn=()=>tvLoad||(tvLoad=later('js/tv-video.js').then(()=>{const b=atob(TV_MP4),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);window.TV_MP4='';const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.addEventListener('playing',()=>{const t=new T.VideoTexture(v);t.colorSpace=T.SRGBColorSpace;tvMat.map?.dispose();tvMat.map=t;tvMat.color.set(0xffffff);tvMat.needsUpdate=true},{once:true});v.src=URL.createObjectURL(new Blob([a],{type:'video/mp4'}));tvV=v}).catch(()=>{}));
const hall=u=>{if(u>1.4&&u<8.6)tvOn();const see=u>1.4&&u<5.8&&!document.hidden&&!document.querySelector('dialog[open]');if(tvV){if(see&&tvV.paused&&!tvV._t){tvV._t=1;tvV.play().catch(()=>{}).finally(()=>setTimeout(()=>tvV._t=0,1500))}else if(!see&&!tvV.paused)tvV.pause()}
 const n=u<2||u>8.9?'':u<5.35?'tv':'wall';if(n!=spot){spot=n;if(n)cap.children[1].textContent=n=='tv'?'DREAMDOOR videos on the TV':'Our founder and certificates';flatApi.onspot(n)}};
const rowB=()=>{const w=intro.querySelector('.row');return intro.offsetTop+w.offsetTop+w.offsetHeight+tag.offsetHeight+10};
const cv=document.getElementById('c-walk'),walk=document.getElementById('walk'),intro=document.getElementById('intro'),tag=document.getElementById('tag'),hint=document.getElementById('hint'),tour=document.getElementById('tour'),cap=document.getElementById('cap'),prog=document.getElementById('prog');
try{
root.classList.add('gl');if(calm)root.classList.add('still');
const M=.0254,W=76*M,H=99*M,PHONE=innerWidth/innerHeight<.95,TOP=2.95,HX=2.1,END=10;
/* The walk through a 2BHK flat. Keys: [u, x, z, yaw in degrees]; u runs 0..UE with the scroll. Yaw 0 looks in, 90 looks left. */
const UE=26.4,Z1=-3.2,Z2=-5.4,Z3=-7.2,KEYS=[[0,0,0,0],[1.6,0,1.15,0],[2.4,0,0.35,0],[3.3,PHONE?.55:.1,-1.55,82],[3.9,PHONE?.6:-.1,-1.75,90],[4.9,PHONE?.5:-.2,-1.75,90],[5.8,-1.15,-1.45,-90],[7.6,-1.15,-3.4,-90],[8.3,-0.3,-2.9,-25],[9.4,0.95,-3.2,90],[10.4,0.3,-3.2,90],[11.4,-2.62,-3.2,90],[12.2,-2.8,-3.2,64],[13.1,0.3,-3.2,90],[14.4,-1.1,-5.4,-90],[15.4,-0.3,-5.4,-90],[16.4,2.62,-5.4,-90],[17.2,2.8,-5.4,-66],[18.1,-0.3,-5.4,-90],[19.4,1,-7.2,90],[20.3,0.2,-7.2,90],[21.2,-2.4,-7.2,90],[21.8,-2.5,-7.2,74],[22.7,0.1,-7.2,90],[23.8,0,-6.7,0],[24.9,0,-7.7,0],[25.9,0,-9.1,0],[26.4,0,-9.15,0]];
/* rooms: name, door finish, door opens from..to, closes from..to, shown from..to, stop to jump to */
const ROOMS=[{n:'Living hall',d:'DREAMDOOR videos on the TV',k:'',a:2.1,b:8.9,go:4.3},{n:'Bedroom 1',d:'Digital print: Peacock on white',k:'pprint',src:'print-008',o:[9.5,10.6],c:[12.7,13.6],a:9.1,b:13.4,go:11.7},{n:'Bedroom 2',d:'Painted door: Carved wave',k:'paint',src:'paint-009',o:[14.5,15.6],c:[17.7,18.6],a:14.1,b:18.4,go:16.7},{n:'Bathroom',d:'Digital print: White marble',k:'pprint',src:'print-023',o:[19.4,20.4],c:[22.4,23.2],a:19.1,b:23,go:21.4},{n:'Pooja room',d:'Pooja door: Lotus ring Ganesha',k:'pooja',src:'pooja-003',o:[24,25.2],c:[104.4,105.4],a:23.6,b:104.4,go:26}];
let now=-1,lastAt=-2,pv=0,pw=0,uNow=0,goal=null;flatApi.moving=()=>goal!==null;
let p=0,time=0;const runM=new T.MeshBasicMaterial({transparent:true,toneMapped:false,fog:false}),doors=[];
const build=[],runs=[],tip=new T.Vector3();let main,outer,sweep;
const st=stage(cv,46,(s,dt)=>{
 const b=walk.getBoundingClientRect(),span=b.height-s.h,want=calm||span<10?0:clamp((60-b.top)/span);
 p+=(want-p)*(1-Math.exp(-dt*7));time+=dt;
 const u=p*UE,open=ease(clamp(u/1.35)),go=clamp(u/2.4),tall=s.w/s.h<.95,side=1-ease(clamp(u/1.3));
 /* opening film: the Maharaja frame builds itself, is traced in light, then the door hangs */
 if(p>.02)time+=dt*3;const T1=calm?99:time;
 for(const q of build){const k=1-Math.pow(1-clamp((T1-q.t)/.9),3);q.m.position.lerpVectors(q.from,q.to,k);q.m.visible=k>0}
 for(const q of runs){const k=ease(clamp((T1-q.t)/.55));q.m.visible=k>0&&open<.6;q.m.scale.set(q.ax=='x'?Math.max(k,.001):1,q.ax=='y'?Math.max(k,.001):1,1)}
 runM.opacity=(calm?.8:T1<5.6?1:.55+.3*Math.sin((T1-5.6)*1.8+1.5))*(1-open);
 outer.emissiveIntensity=(T1<2.6?0:.16+.34*Math.exp(-Math.max(0,T1-4.2)*.9)*clamp((T1-2.6)/1.4))*(1-open);
 swingMain((.1*(calm?1:ease(clamp((T1-4.6)/1.4)))*(1-pv))+open*1.5);
 const z0=tall?6.7:4.5,orb=calm?0:(1-ease(clamp(T1/5.4)))*(1-go);
 let i=0;while(i<KEYS.length-2&&u>KEYS[i+1][0])i++;const A=KEYS[i],B=KEYS[i+1],q=clamp((u-A[0])/(B[0]-A[0])),k=q*.35+ease(q)*.65,x=mix(A[1],B[1],k),z=mix(i?A[2]:z0,B[2],k),yaw=mix(A[3],B[3],k)*Math.PI/180;
 uNow=u;hall(u);if(goal!==null&&Math.abs(u-goal)<.12)goal=null;pv+=(pw-pv)*(1-Math.exp(-dt*6));if(pv<.002&&!pw)pv=0;
 const inside=ease(clamp((u-1)/1.6)),fov=mix(46,PHONE?64:58,inside)+(tall?9:0)*pv;if(Math.abs(s.cam.fov-fov)>.01){s.cam.fov=fov;s.cam.updateProjectionMatrix()}
 s.cam.position.set(x-orb*(tall?.7:1.5),1.5+(calm?0:Math.sin(u*7)*.009*inside)-orb*.5,z-orb*(tall?.5:.9));
 s.cam.rotation.set(mix(tall?-.053:-.045,-.085,inside)+orb*.1,yaw-Math.atan(orb*(tall?.2:.375)),0,'YXZ');
 for(const d of doors){const f=ease(clamp((u-d.o[0])/(d.o[1]-d.o[0])))*(1-ease(clamp((u-d.c[0])/(d.c[1]-d.c[0]))));d.pivot.rotation.y=f*1.72;d.room.visible=f>.001;if(f>.001){lamp.position.copy(d.at);lamp.color.copy(d.tint);lamp.intensity=f*d.pow}}
 s.r.shadowMap.autoUpdate=u<2.4;
 if(tall)s.cam.setViewOffset(s.w,s.h,0,-s.h*.225*side*(1-pv)+s.h*.235*pv,s.w,s.h);else s.cam.setViewOffset(s.w,s.h,-s.w*.225*side*(1-pv)+Math.min(210,s.w*.2)*pv,0,s.w,s.h);
 const fade=clamp(1-u/.75)*(1-pv);intro.style.opacity=fade;intro.style.visibility=fade?'visible':'hidden';hint.style.visibility=u<1.4?'visible':'hidden';tour.style.visibility=u>1.5?'visible':'hidden';tour.style.opacity=clamp((u-1.5)*2);
 const at=ROOMS.findIndex(o=>u>=o.a&&u<o.b);if(at!=lastAt){lastAt=at;flatApi.onroom(at)}if(u>1.2)flatApi.onstart();cap.style.opacity=at<0?0:1;cap.style.visibility=at<0||u<1.5?'hidden':'visible';if(at>=0&&at!=now){now=at;const o=ROOMS[at];cap.children[0].textContent=o.n;cap.children[1].textContent=at==0&&spot=='wall'?'Our founder and certificates':o.d;cap.dataset.k=o.k;[...document.querySelectorAll('#stops button')].forEach((b,j)=>j==at?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
 prog.style.transform=`scaleX(${p})`;
 const on=(calm?1:clamp((T1-4.2)/.5))*fade;tag.style.opacity=on;tag.style.visibility=on>.02?'visible':'hidden';
 if(on>.02){s.cam.updateMatrixWorld();tip.set(0,tall?2.02:H+.1,.2).project(s.cam);tag.style.transform=`translate(-50%,-100%) translate(${((tip.x+1)/2*s.w).toFixed(1)}px,${Math.max((1-tip.y)/2*s.h-10+(1-on)*14,tall?rowB():0).toFixed(1)}px)`}
},true);
const sc=st.scene;sc.background=new T.Color(0x0a1426);sc.fog=new T.Fog(0x0a1426,10,30);
const plain=(m)=>{m.castShadow=false;return m},rnd=(a,b)=>a+Math.random()*(b-a);
/* soft pools of light painted on walls and floors */
const pool=canvasTex(256,256,(g,w,h)=>{g.translate(w/2,0);g.scale(.5,1);const q=g.createRadialGradient(0,0,0,0,0,h);q.addColorStop(0,'rgba(255,214,150,.95)');q.addColorStop(.35,'rgba(255,200,130,.38)');q.addColorStop(1,'rgba(255,190,120,0)');g.fillStyle=q;g.fillRect(-w,0,w*2,h)});
const glow=(w,h,x,y,z,ry=0,o=.55)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:pool,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:o,fog:false}));m.position.set(x,y,z);m.rotation.y=ry;sc.add(m);return m};
const tiles=(base,vein,joint,n)=>canvasTex(1024,1024,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.strokeStyle=vein;for(let i=0;i<70;i++){g.globalAlpha=rnd(.03,.16);g.lineWidth=rnd(.6,3.5);let x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=rnd(-20,95);y+=rnd(-20,75);g.lineTo(x,y)}g.stroke()}g.globalAlpha=1;g.strokeStyle=joint;g.lineWidth=2;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(0,i*h/n);g.lineTo(w,i*h/n);g.moveTo(i*w/n,0);g.lineTo(i*w/n,h);g.stroke()}});
const rep=(t,x,y)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);return t};
/* facade: dark stone, timber fins, canopy with downlights */
const stone=std(0xffffff,.78,{map:rep(tiles('#16243f','#4a5f88','#0a1324',2),2,1.4)}),fin=std(0x7b5236,.55,{map:wpc}),dark=std(0x10151f,.4,{metalness:.5});
const gw=9,CAN=2.92;
for(const s of [-1,1]){box(sc,gw,6,.24,s*(W/2+gw/2),2.4,-.05,stone);
 for(let i=0;i<13;i++)box(sc,.035,CAN,.07,s*(W/2+.13+i*.072),CAN/2,.12,fin);
 glow(1,2.5,s*(W/2+.55),CAN-1.25,.17,0,.8);glow(1.9,2.7,s*(W/2+2.5),CAN-1.2,.08,0,.16)}
box(sc,W+.02,3,.24,0,H+1.5,-.05,stone);if(!PHONE)box(sc,4.7,.14,1.5,0,CAN+.07,.75,dark);
const disc=new T.CylinderGeometry(.05,.05,.012,24),lit=new T.MeshBasicMaterial({color:0xffedcc,toneMapped:false});
if(!PHONE)for(const x of [-1.5,-.5,.5,1.5]){const d=new T.Mesh(disc,lit);d.position.set(x,CAN-.004,.85);sc.add(d)}
if(!PHONE)plain(box(sc,4.5,.012,.02,0,CAN+.02,1.51,new T.MeshBasicMaterial({color:0xffd592})));
for(const x of PHONE?[0]:[-1,1]){const l=new T.PointLight(0xffd9a0,PHONE?7:4.2,5.5,1.5);l.position.set(x,CAN-.25,1.25);sc.add(l)}
const granite=std(0xffffff,.28,{map:rep(tiles('#1b2333','#43506b','#0d1320',3),6,2.4)});box(sc,24,.1,9,0,-.05,4.4,granite);box(sc,5,.1,1.7,0,.0,.85,std(0x5b6474,.35));
/* Maharaja frame, model M1 sizes */
const fr=new T.Group();sc.add(fr);
outer=frameMat.clone();outer.color.set(0xb3aaa3);outer.emissive=new T.Color(0xffb45e);outer.emissiveIntensity=0;
const film=(m,dx,dy,dz,t)=>{const to=m.position.clone();build.push({m,to,from:to.clone().add(new T.Vector3(dx,dy,dz)),t})};
const mem=(x,y,w,h,d=.14)=>box(fr,w*M,h*M,d,(x+w/2-38)*M,(99-y-h/2)*M,.1,outer);
[0,73,18,55].forEach((x,i)=>film(mem(x,3,3,96),x<38?-1.1:1.1,.3,2.2,.25+i*.22));film(mem(-4,0,84,3,.17),0,1.3,1.6,1.25);film(mem(3,20,70,3,.13),0,0,2.4,1.55);film(mem(3,70,15,3,.13),-1,0,1.8,1.8);film(mem(58,70,15,3,.13),1,0,1.8,1.95);
/* threshold (kadapa) under the whole frame: turmeric yellow with kumkum dots at the doorway */
const SILL=.13,kad=canvasTex(1024,96,(g,w,h)=>{g.fillStyle='#f0ae12';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.globalAlpha=rnd(.04,.12);g.fillStyle=Math.random()<.5?'#c98500':'#ffd45a';g.fillRect(rnd(0,w),rnd(0,h),rnd(10,70),1.5)}g.globalAlpha=1;g.fillStyle='#fffdf4';for(const y of [7,h-10])g.fillRect(0,y,w,3);for(let i=0;i<9;i++){const x=(i+.5)*w/9;g.fillStyle='#b3121d';g.beginPath();g.arc(x,h/2,13,0,7);g.fill();g.fillStyle='#fffdf4';for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.arc(x+Math.cos(a)*23,h/2+Math.sin(a)*23,3.6,0,7);g.fill()}}});
film(box(fr,84*M,SILL,.2,0,SILL/2,.12,outer),0,-.2,2,1.1);film(box(fr,34*M,SILL+.004,.212,0,SILL/2+.002,.12,std(0xffffff,.55,{map:kad})),0,-.2,2.4,2.2);
const rod=new T.CylinderGeometry(.0065,.0065,15*M,10);
for(const x of [10.5,65.5])for(let y=6.5;y<98;y+=3.7){if((y>19&&y<24)||(y>69&&y<74))continue;const c=new T.Mesh(rod,steel);c.rotation.z=Math.PI/2;c.position.set((x-38)*M,(99-y)*M,.1);fr.add(c);film(c,x<38?-.5:.5,0,1.2,2.1+y*.008)}
film(box(fr,34*M,17*M,.012,0,(99-11.5)*M,.09,std(0xfff0d2,.15,{emissive:0xffc673,emissiveIntensity:.42})),0,.5,1.4,2.3);
/* line of light that traces the whole frame */
runM.color.set(0xc8ff5a);{const run=(ax,len,x,y,t,dir=1)=>{const g=new T.BoxGeometry(ax=='x'?len:.022,ax=='y'?len:.022,.022);g.translate(ax=='x'?dir*len/2:0,ax=='y'?dir*len/2:0,0);const m=new T.Mesh(g,runM);m.position.set(x,y,.195);m.visible=false;fr.add(m);runs.push({m,ax,t})};
const e=42*M,i=38*M;run('y',96*M,-i-.012,0,2.7);run('x',2*e,-e,H+.012,3.15);run('y',96*M,i+.012,96*M,3.6,-1)}
const faceTex=k=>{const c=document.createElement('canvas');c.width=1024;c.height=2260;{const g=c.getContext('2d');g.fillStyle='#8d7a66';g.fillRect(0,0,1024,2260)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;DD.get(k).then(im=>{const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,1024,2260);t.needsUpdate=true}).catch(()=>{});return t};
const teak=canvasTex(1024,2048,(g,w,h)=>{grain(g,w,h,'#6d3f22','#2b1206',420);grain2(g,w,h)});
function grain2(g,w,h){g.strokeStyle='#a4683c';for(let i=0;i<150;i++){g.globalAlpha=rnd(.03,.12);g.lineWidth=rnd(.6,2);const x=rnd(0,w),a=rnd(0,9);g.beginPath();for(let y=0;y<=h;y+=h/16)g.lineTo(x+Math.sin(y/h*4+a)*10,y);g.stroke()}g.globalAlpha=1}
/* main entrance: two leaves that open together; a single-leaf design swings as one door */
main=new T.Group();const dw=34*M,dh=76*M;main.position.set(0,0,.09);sc.add(main);
const brass=std(0xc9a05a,.24,{metalness:.95}),mainFace=std(0xffffff,.45,{map:faceTex('paint-024')}),mainEdge=std(0x4a2412,.6),mainHw=new T.Group();
const leaf=(w,x,u0,u1,to)=>{const g=new T.BoxGeometry(w-.004,dh-SILL-.014,.045),t=g.attributes.uv;for(let i=16;i<24;i++){const f=t.getX(i);t.setX(i,i<20?u0+(u1-u0)*f:1-u1+(u1-u0)*f)}const m=new T.Mesh(g,[mainEdge,mainEdge,mainEdge,mainEdge,mainFace,mainFace]);m.position.set(x,(dh+SILL)/2,0);m.castShadow=m.receiveShadow=true;to.add(m)};
const mL=new T.Group(),mR=new T.Group(),mS=new T.Group();mL.position.x=mS.position.x=-dw/2;mR.position.x=dw/2;main.add(mL,mR,mS);mS.visible=false;
leaf(dw/2,dw/4,0,.5,mL);leaf(dw/2,-dw/4,.5,1,mR);leaf(dw,dw/2,0,1,mS);
const pull=(p,x)=>{const g=new T.Group();p.add(g);const b=new T.Mesh(new T.CylinderGeometry(.011,.011,.62,20),brass);b.position.set(x,1.05,.075);b.castShadow=true;g.add(b);for(const y of [.8,1.3])box(g,.018,.018,.05,x,y,.047,brass);g.visible=false;return g},pulls=[pull(mL,dw/2-.05),pull(mR,.05-dw/2),pull(mS,dw-.07)];
const swingMain=a=>{mL.rotation.y=mS.rotation.y=a;mR.rotation.y=-a};
film(main,0,0,2.6,3.5);
/* clipped planters */
{const lf=new T.PlaneGeometry(.028,.05),lm=std(0xffffff,.7,{side:T.DoubleSide}),N=PHONE?1100:2400,o=new T.Object3D(),col=new T.Color();
for(const s of [-1,1]){const x=s*(W/2+.36),y=.93;box(sc,.4,.5,.4,x,.3,.72,dark);const core=new T.Mesh(new T.SphereGeometry(.23,24,18),std(0x14290f,1));core.position.set(x,y-.04,.72);core.castShadow=true;sc.add(core);const st2=new T.Mesh(new T.CylinderGeometry(.025,.025,.3,8),std(0x3d2a1a,.9));st2.position.set(x,.62,.72);sc.add(st2);
 const im=new T.InstancedMesh(lf,lm,N);for(let i=0;i<N;i++){const u=1-2*(i+.5)/N,q=i*2.39996,k=Math.sqrt(1-u*u),R=rnd(.215,.27);o.position.set(x+Math.cos(q)*k*R,y-.04+u*R,.72+Math.sin(q)*k*R);o.rotation.set(rnd(0,3),rnd(0,6),rnd(0,3));o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,col.setHSL(rnd(.24,.3),rnd(.35,.5),rnd(.07,.2)))}sc.add(im)}}
const moon=new T.DirectionalLight(0xcfdcf5,.9);moon.position.set(-6,12,7);moon.target.position.set(0,0,-5);sc.add(moon.target);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:40});moon.shadow.bias=-.0012;moon.shadow.normalBias=.02;sc.add(moon,new T.HemisphereLight(0xdfe7f5,0x5c4a3a,.5));
/* ---------- The 2BHK flat ---------- */
const wallM=std(0xeee8df,.94),white=std(0xf7f4ee,.85),wood=std(0xffffff,.5,{map:wpc,color:0xa87850}),walnut=std(0xffffff,.45,{map:teak,color:0xd8c0ae}),casing=std(0xffffff,.55,{map:wpc,color:0xd9c9b6}),gold=std(0xd2a552,.28,{metalness:.9}),lampM=new T.MeshBasicMaterial({color:0xffe9c6,toneMapped:false}),glass=std(0xcfe4ee,.05,{transparent:true,opacity:.2,depthWrite:false});
const pb=(...a)=>plain(box(...a));
/* rounded block for cushions, mattresses and sofas */
const soft=(g,w,h,d,x,y,z,m,q=.05)=>{q=Math.min(q,w/2.1,h/2.1,d/2.1);const a=w/2-q,b=d/2-q,sp=new T.Shape();sp.moveTo(-a,-b);sp.lineTo(a,-b);sp.lineTo(a,b);sp.lineTo(-a,b);sp.closePath();const e=new T.ExtrudeGeometry(sp,{depth:Math.max(h-2*q,.002),bevelEnabled:true,bevelSize:q,bevelThickness:q,bevelSegments:4});e.rotateX(-Math.PI/2);e.translate(0,-h/2+q,0);const o=new T.Mesh(e,m);o.position.set(x,y,z);g.add(o);return o};
const cyl=(g,a,b,h,x,y,z,m,n=24)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);g.add(o);return o};
const shade=canvasTex(128,128,(g,w,h)=>{const q=g.createRadialGradient(64,64,6,64,64,64);q.addColorStop(0,'rgba(20,14,8,.62)');q.addColorStop(.55,'rgba(20,14,8,.36)');q.addColorStop(1,'rgba(20,14,8,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});
const blob=(g,w,d,x,z,y=.006)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(x,y,z);g.add(o)};
const halo=(g,w,h,x,y,z,ry,o=.5)=>{const m=glow(w,h,x,y,z,ry,o);g.add(m);return m};
const cloth=(a,b)=>std(0xffffff,.96,{map:rep(canvasTex(128,128,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=b;for(let i=0;i<w;i+=4)for(let j=0;j<h;j+=4){g.globalAlpha=rnd(.03,.2);g.fillRect(i,j,(i+j)%8?3:4,2)}}),3,3)});
const linen=cloth('#f3eee6','#b9ad9c'),sage=cloth('#75877a','#3d4c43'),sand=cloth('#cbb89d','#8d7759'),blue=cloth('#33507c','#152949'),rust=cloth('#b5633a','#6d3214');
/* shell: floor, ceiling, walls with door openings */
const flat=new T.Group();sc.add(flat);
pb(flat,12,.08,12.4,0,-.04,-6.3,std(0xffffff,.2,{map:rep(tiles('#ded8cf','#a5988a','#c4bbaf',2),5,5)}));pb(flat,12,.1,12.4,0,TOP+.05,-6.3,white);
const GAP=1.06,GH=2.15;
const wallZ=(x,a,b,cuts=[],m=wallM)=>{let z=a;for(const c of [...cuts,null]){const e=c===null?b:c+GAP/2;if(z-e>.01)pb(flat,.12,TOP,z-e,x,TOP/2,(z+e)/2,m);if(c!==null){pb(flat,.12,TOP-GH,GAP,x,(TOP+GH)/2,c,m);z=c-GAP/2}}};
const wallX=(z,a,b,cut,m=wallM)=>{if(cut===undefined)return pb(flat,b-a,TOP,.12,(a+b)/2,TOP/2,z,m);pb(flat,cut-GAP/2-a,TOP,.12,(a+cut-GAP/2)/2,TOP/2,z,m);pb(flat,b-cut-GAP/2,TOP,.12,(b+cut+GAP/2)/2,TOP/2,z,m);pb(flat,GAP,TOP-GH,.12,cut,(TOP+GH)/2,z,m)};
wallZ(-HX-.06,-.17,-END,[Z1,Z3]);wallZ(HX+.06,-.17,-END,[Z2]);wallX(-END-.06,-HX,HX,0);
wallZ(-5.7,-1.2,-5.1);wallX(-1.2,-5.7,-HX-.1);wallX(-5.1,-5.7,-HX-.1);
wallZ(5.7,-3.5,-7.3);wallX(-3.5,HX+.1,5.7);wallX(-7.3,HX+.1,5.7);
wallZ(-4.95,-5.95,-8.45);wallX(-5.95,-4.95,-HX-.1);wallX(-8.45,-4.95,-HX-.1);
wallZ(-1.15,-END-.1,-12.2);wallZ(1.15,-END-.1,-12.2);wallX(-12.2,-1.2,1.2);
/* hall ceiling with a warm cove, skirting */
pb(flat,2.5,.06,END-1,0,TOP-.09,-END/2,white);for(const s of [-1,1])pb(flat,.03,.03,END-1,s*1.27,TOP-.05,-END/2,lampM);
for(let z=-1.4;z>-END+.6;z-=1.7)for(const x of [-.8,.8]){const d=new T.Mesh(disc,lit);d.position.set(x,TOP-.122,z);flat.add(d)}
/* photo faces, enlarged smoothly with fine surface detail added */
const DW=.92,DH=2.08,lamp=new T.PointLight(0xffe2bb,0,6,1.2);sc.add(lamp);
const door=(i,x,z,ry,at,tint,pow)=>{const R=ROOMS[i],g=new T.Group(),room=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g,room);room.visible=false;
 for(const s of [-1,1])pb(g,.07,GH,.17,s*(DW/2+.035),GH/2,0,casing);pb(g,DW+.14,.07,.17,0,DH+.035,0,casing);
 const pivot=new T.Group();pivot.position.set(-DW/2,0,0);g.add(pivot);const face=std(0xffffff,.45,{map:faceTex(R.src)}),edge=std(0x8d7259,.7),m=new T.Mesh(new T.BoxGeometry(DW-.012,DH-.016,.04),[edge,edge,edge,edge,face,face]);m.position.set(DW/2,DH/2,0);pivot.add(m);const hw=new T.Group();pivot.add(hw);
 for(const s of [-1,1])if(R.k=='pooja'){cyl(hw,.011,.011,.36,DW-.07,1.02,s*.06,brass,16);for(const q of [-.14,.14])pb(hw,.018,.018,.05,DW-.07,1.02+q,s*.038,brass)}else{pb(hw,.035,.17,.012,DW-.08,1.02,s*.025,dark);pb(hw,.15,.02,.016,DW-.137,1.095,s*.055,dark)}
 halo(flat,1.7,2.2,x+Math.sin(ry)*.075,TOP-1.1,z+Math.cos(ry)*.075,ry,.3);
 doors.push({face,hw,pivot,room,o:R.o,c:R.c,at:new T.Vector3(...at),tint:new T.Color(tint),pow});return room};
/* WPC window with steel grill, looking out at dusk. Faces +z before turning. */
const dusk=canvasTex(256,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#23365f');q.addColorStop(.55,'#7d7fa6');q.addColorStop(.8,'#e9a878');q.addColorStop(1,'#54405a');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#1d2740';for(let x=0;x<w;x+=rnd(14,30)){const t=rnd(18,60);g.fillRect(x,h-t,rnd(12,26),t)}g.fillStyle='#ffd58a';for(let i=0;i<40;i++)g.fillRect(rnd(0,w),h-rnd(4,40),2,3)});
const windowAt=(p,x,y,z,ry,w,h,n,curtain)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);const v=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:dusk}));v.position.z=.012;g.add(v);
 for(const s of [-1,1]){pb(g,.07,h+.14,.1,s*(w/2+.035),0,.04,casing);pb(g,w+.3,.07,.12,0,s*(h/2+.035),.05,casing)}for(let i=1;i<n;i++)pb(g,.06,h,.09,-w/2+w*i/n,0,.04,casing);for(let q=-h/2+.1;q<h/2-.03;q+=.12){const c=cyl(g,.006,.006,w,0,q,.04,steel,8);c.rotation.z=Math.PI/2}
 if(curtain){for(const s of [-1,1])for(let i=0;i<6;i++)cyl(g,.045,.05,h+.75,s*(w/2+.42-i*.075),-.12,.13,curtain,12);const c=cyl(g,.014,.014,w+1.1,0,h/2+.27,.13,gold,12);c.rotation.z=Math.PI/2}};
const art=(p,x,y,z,ry,w,h,a,b)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);pb(g,w+.05,h+.05,.03,0,0,0,walnut);const t=canvasTex(256,Math.round(256*h/w),(c,W2,H2)=>{c.fillStyle='#f1e9dc';c.fillRect(0,0,W2,H2);c.fillStyle=a;c.beginPath();c.arc(W2*.62,H2*.36,W2*.2,0,7);c.fill();c.fillStyle=b;c.beginPath();c.moveTo(0,H2*.72);c.bezierCurveTo(W2*.3,H2*.45,W2*.6,H2*.95,W2,H2*.6);c.lineTo(W2,H2);c.lineTo(0,H2);c.fill()});const m=new T.Mesh(new T.PlaneGeometry(w,h),std(0xffffff,.9,{map:t}));m.position.z=.018;g.add(m)};
const plant=(p,x,z,h=1.1)=>{blob(p,.7,.7,x,z);cyl(p,.17,.12,.36,x,.18,z,white);const lm=std(0x3f6b34,.7,{side:T.DoubleSide}),lg=new T.PlaneGeometry(.13,.55,1,4);{const a=lg.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i)+.275;a.setX(i,a.getX(i)*Math.sin(Math.min(1,y/.55+.12)*3));a.setZ(i,-y*y*.7);a.setY(i,y)}lg.computeVertexNormals()}for(let i=0;i<16;i++){const l=new T.Mesh(lg,lm);l.position.set(x,.34+(i%4)*.06,z);l.rotation.set(0,i*2.4,0);l.rotateX(-.15-(i%3)*.28);l.scale.setScalar(h*(.95+(i%4)*.16));p.add(l)}};
const table=(p,x,z,s)=>{pb(p,.42,.42,.4,x,.24,z,walnut);pb(p,.43,.012,.41,x,.34,z,gold);cyl(p,.06,.08,.18,x,.54,z,gold);cyl(p,.1,.15,.2,x,.72,z,lampM);halo(p,.9,1,s[0],1.05,s[1],s[2],.0)};
/* inside face of the front wall */
for(const s of [-1,1])pb(flat,HX-W/2-.02,TOP,.03,s*(HX+W/2+.02)/2,TOP/2,-.19,wallM);pb(flat,W+.04,TOP-H,.03,0,(TOP+H)/2,-.19,wallM);
/* living hall: sofa right, TV wall left, kitchen at the far right */
{const g=flat;pb(g,1.5,.014,2.5,.95,.007,-2.1,cloth('#ddd3c4','#8b7a63'));blob(g,1.25,2.5,1.66,-2.1,.016);
 soft(g,.86,.3,2.1,1.62,.27,-2.1,sage,.07);soft(g,.24,.52,2.1,1.95,.6,-2.1,sage,.09);for(const s of [-1,1]){soft(g,.86,.46,.2,1.62,.42,-2.1+s*1.02,sage,.07);soft(g,.62,.17,.88,1.5,.48,-2.1+s*.45,sage,.06);soft(g,.15,.4,.42,1.72,.72,-2.1+s*.66,s<0?rust:linen,.07).rotation.z=.25}
 blob(g,.8,1.1,.82,-2.05,.017);pb(g,.46,.035,.8,.82,.36,-2.05,walnut);for(const a of [-1,1])for(const b of [-1,1])cyl(g,.012,.012,.34,.82+a*.19,.18,-2.05+b*.35,gold,8);cyl(g,.06,.045,.11,.8,.43,-2.2,white);
 for(const [k,z,y,w,h] of WALLS){const q=new T.Group();q.position.set(HX-.02,y,z);q.rotation.y=-Math.PI/2;g.add(q);const f=k=='founder';pb(q,w+(f?.08:.045),h+(f?.08:.045),.03,0,0,0,f?gold:walnut);wall[k]=std(0xe9e4da,.7);const m=new T.Mesh(new T.PlaneGeometry(w,h),wall[k]);m.position.z=.018;q.add(m)}
 for(const z of [-3.5,-2.1,-1])halo(g,1.5,1.3,HX-.045,2.35,z,-Math.PI/2,.32);
 pb(g,.03,2.1,1.5,-HX+.02,1.3,-1.75,walnut);for(let i=0;i<9;i++)pb(g,.03,TOP,.035,-HX+.02,TOP/2,-.75-i*.028-.02,fin);pb(g,.04,.78,1.35,-HX+.05,1.35,-1.75,std(0x07090d,.15));{tvMat=new T.MeshBasicMaterial({color:0x0a1730,toneMapped:false,fog:false});const m=new T.Mesh(new T.PlaneGeometry(1.31,.737),tvMat);m.rotation.y=Math.PI/2;m.position.set(-HX+.072,1.355,-1.75);g.add(m);if(document.readyState=='complete')dress();else addEventListener('load',dress)}pb(g,.36,.24,1.6,-HX+.2,.36,-1.75,white);pb(g,.37,.012,1.6,-HX+.2,.5,-1.75,walnut);blob(g,.7,1.9,-HX+.25,-1.75);halo(g,1.5,1.3,-HX+.045,2.2,-1.75,Math.PI/2,.5);
 pb(g,.32,.05,1.1,-HX+.18,.8,-5.3,walnut);for(const s of [-1,1])pb(g,.28,.78,.04,-HX+.18,.39,-5.3+s*.48,walnut);cyl(g,.05,.09,.26,-HX+.2,.95,-5.05,white);cyl(g,.09,.09,.03,-HX+.2,.84,-5.55,gold);art(g,-HX+.02,1.62,-5.3,Math.PI/2,.66,.86,'#8ea27c','#b5633a');
 const cab=std(0x3f5247,.5);pb(g,.58,.84,2.2,HX-.29,.42,-8.75,cab);pb(g,.62,.04,2.24,HX-.31,.88,-8.75,std(0xf0ece4,.18));pb(g,.34,.7,2.2,HX-.17,2.1,-8.75,cab);pb(g,.02,.02,2.1,HX-.3,1.74,-8.75,lampM);pb(g,.012,.8,2.2,HX-.006,1.32,-8.75,std(0xffffff,.25,{map:rep(tiles('#f4efe6','#cfc6b8','#d8cfc0',4),1.5,1)}));for(let i=0;i<4;i++){pb(g,.014,.016,.34,HX-.59,.76,-7.93-i*.55,gold);pb(g,.014,.016,.3,HX-.35,1.8,-7.93-i*.55,gold)}pb(g,.42,.02,.6,HX-.3,.91,-8.5,std(0x0c0e12,.12));cyl(g,.09,.09,.12,HX-.3,.98,-8.62,steel);cyl(g,.012,.012,.3,HX-.12,1.05,-9.3,steel,10);blob(g,1,2.5,HX-.4,-8.75);
 plant(g,-1.72,-9.45,1.25);plant(g,1.75,-3.95,1.05)}
/* bedroom 1 */
{const g=door(1,-HX-.06,Z1,Math.PI/2,[-4,2.45,-3.1],0xffdcb0,5.5),x0=-5.64,z=-3.2;
 pb(g,.05,1.5,3.1,x0+.03,.95,z,walnut);for(let i=0;i<34;i++)pb(g,.03,TOP-1.7,.05,x0+.02,(TOP+1.7)/2,-1.36-i*.111,fin);pb(g,.03,.02,3.1,x0+.06,1.71,z,lampM);halo(g,3.2,1.2,x0+.07,2.32,z,Math.PI/2,.35);
 blob(g,2.7,2.5,-4.5,z);pb(g,2.1,.24,1.75,x0+1.13,.17,z,walnut);soft(g,2.02,.24,1.68,x0+1.12,.41,z,linen,.07);soft(g,1.3,.12,1.78,x0+1.55,.5,z,sand,.05);soft(g,.42,.05,1.8,x0+1.85,.57,z,rust,.02);soft(g,.14,.75,1.8,x0+.13,.72,z,sage,.06);
 for(const s of [-1,1]){soft(g,.42,.16,.66,x0+.42,.62,z+s*.42,linen,.075).rotation.z=-.35;soft(g,.13,.36,.4,x0+.62,.72,z+s*.36,s<0?rust:sage,.06).rotation.z=.35;table(g,x0+.3,z+s*1.24,[x0+.07,z+s*1.24,Math.PI/2]);halo(g,1.1,1.1,x0+.065,1.25,z+s*1.24,Math.PI/2,.55)}
 windowAt(g,-3.9,1.5,-5.03,0,1.25,1.2,2,linen);pb(g,1.9,2.3,.5,-4.3,1.15,-1.52,white);for(let i=0;i<3;i++)pb(g,.012,.8,.02,-4.9+i*.62,1.15,-1.78,gold);pb(g,1.5,.014,2.4,-3.4,.008,z,cloth('#cfc3b0','#8b7a63'))}
/* bedroom 2 */
{const g=door(2,HX+.06,Z2,-Math.PI/2,[4,2.45,-5.4],0xffe6c8,5.2),x0=5.64;
 pb(g,.02,TOP,3.7,x0-.01,TOP/2,-5.4,std(0x9fb3c4,.95));windowAt(g,x0-.03,1.62,-5,-Math.PI/2,1.35,1.15,3,blue);
 blob(g,1,1.7,5.25,-5);pb(g,.56,.04,1.5,5.34,.75,-5,wood);for(const s of [-1,1])pb(g,.5,.74,.04,5.34,.37,-5+s*.72,white);pb(g,.02,.24,.38,5.3,.91,-5.1,std(0x0a0c10,.2));pb(g,.26,.012,.36,5.18,.776,-5.1,steel);for(let i=0;i<4;i++)pb(g,.16,.19+i%2*.04,.03,5.42,.87,-4.5+i*.036,[rust,blue,sage,sand][i]);
 blob(g,.7,.7,4.75,-4.95);soft(g,.42,.07,.42,4.75,.47,-4.95,rust,.03);soft(g,.05,.42,.4,4.55,.76,-4.95,rust,.02);cyl(g,.02,.02,.4,4.75,.24,-4.95,steel);cyl(g,.2,.22,.03,4.75,.03,-4.95,dark);
 blob(g,2.4,1.6,4.55,-6.65);pb(g,2.05,.26,1.05,4.55,.18,-6.68,wood);soft(g,1.98,.22,1,4.55,.42,-6.68,linen,.07);soft(g,1.35,.1,1.07,4.25,.51,-6.68,blue,.04);soft(g,.42,.15,.62,5.28,.6,-6.68,linen,.07);soft(g,.3,.34,.13,4.9,.7,-6.98,rust,.055);pb(g,.06,.95,1.1,5.58,.5,-6.68,wood);
 pb(g,1.7,.03,.2,4.4,1.75,-7.13,wood);for(let i=0;i<11;i++)pb(g,.04,.2+i%3*.03,.14,3.9+i*.046,1.87+i%3*.015,-7.13,[blue,rust,linen,sage][i%4]);cyl(g,.06,.05,.12,4.85,1.83,-7.13,white);halo(g,1.8,1.1,4.4,1.2,-7.235,0,.4);
 pb(g,1.6,2.3,.5,4.4,1.15,-3.84,white);pb(g,1.7,.014,1.7,3.65,.008,-5.4,cloth('#8fa4b8','#3a5270'))}
/* bathroom */
{const g=door(3,-HX-.06,Z3,Math.PI/2,[-3.6,2.5,-7.1],0xfff0dc,4.6),x0=-4.89,tile=rep(tiles('#dfe6e4','#9fb0ad','#c0ccc9',4),1.6,1.6),tm=std(0xffffff,.22,{map:tile}),slate=std(0xffffff,.35,{map:rep(tiles('#42565c','#7f969b','#2f4046',3),1.6,1.6)});
 pb(g,.02,TOP,2.4,x0+.01,TOP/2,-7.2,slate);pb(g,2.7,TOP,.02,-3.54,TOP/2,-6.02,tm);pb(g,2.7,TOP,.02,-3.54,TOP/2,-8.38,tm);pb(g,2.7,.01,2.4,-3.54,.006,-7.2,std(0xffffff,.3,{map:rep(tiles('#8a9a9c','#59696c','#6e7e80',4),1.3,1.2)}));
 blob(g,.9,1.3,-4.6,-7.15,.013);pb(g,.46,.32,1.05,x0+.25,.62,-7.15,walnut);pb(g,.5,.035,1.1,x0+.26,.8,-7.15,white);const b=cyl(g,.2,.13,.12,x0+.27,.88,-7.15,white,32);cyl(g,.17,.12,.02,x0+.27,.935,-7.15,std(0xd6dedd,.3),32);cyl(g,.012,.012,.26,x0+.07,.95,-7.15,gold,12);pb(g,.14,.014,.02,x0+.13,1.08,-7.15,gold);
 const mr=new T.Mesh(new T.CircleGeometry(.4,48),std(0xe9f1f4,.04,{metalness:1}));mr.rotation.y=Math.PI/2;mr.position.set(x0+.05,1.55,-7.15);g.add(mr);const ring=new T.Mesh(new T.TorusGeometry(.415,.014,10,60),lampM);ring.rotation.y=Math.PI/2;ring.position.copy(mr.position);g.add(ring);halo(g,1.9,1.5,x0+.03,2,-7.15,Math.PI/2,.35);
 windowAt(g,-3.6,2.42,-8.36,0,.7,.36,2);
 blob(g,.7,.8,-4.55,-6.4,.013);soft(g,.36,.36,.36,-4.45,.2,-6.35,white,.1);soft(g,.5,.07,.4,-4.42,.42,-6.35,white,.03);soft(g,.17,.42,.42,x0+.12,.6,-6.35,white,.05);
 pb(g,1.35,2,.012,x0+.7,1,-7.86,glass);pb(g,1.35,.03,.03,x0+.7,2.01,-7.86,gold);pb(g,.03,2,.03,x0+1.37,1,-7.86,gold);cyl(g,.012,.012,1.1,x0+.06,1.6,-8.15,gold,10);const sh2=cyl(g,.12,.12,.02,x0+.32,2.14,-8.15,gold,32);pb(g,.3,.016,.016,x0+.18,2.16,-8.15,gold);
 soft(g,.05,.5,.36,x0+.9,1.2,-6.08,rust,.02).rotation.y=Math.PI/2;pb(g,.5,.016,.016,x0+.9,1.46,-6.08,gold)}
/* pooja room */
{const g=door(4,0,-END-.06,0,[0,1.9,-10.95],0xffc06a,4.2),z=-12.1,cream=std(0xfbf1dc,.6),bk=std(0x7a3b17,.7);
 pb(g,2.18,TOP,.02,0,TOP/2,z,bk);blob(g,2.2,1.2,0,-11.8);pb(g,1.7,.36,.62,0,.18,z+.32,cream);pb(g,1.4,.2,.48,0,.46,z+.25,cream);pb(g,1.72,.02,.64,0,.365,z+.32,gold);
 for(const s of [-1,1]){cyl(g,.05,.06,1.35,s*.6,1.23,z+.3,gold);cyl(g,.08,.08,.05,s*.6,1.92,z+.3,gold);cyl(g,.08,.08,.05,s*.6,.58,z+.3,gold)}
 const ar=new T.Mesh(new T.TorusGeometry(.6,.05,14,48,Math.PI),gold);ar.position.set(0,1.94,z+.3);g.add(ar);
 const paintOm=(c,w,h)=>{c.setTransform(1,0,0,1,0,0);const q=c.createRadialGradient(256,256,20,256,256,256);q.addColorStop(0,'#ffe9ab');q.addColorStop(.5,'#f0a83c');q.addColorStop(1,'#8a3d10');c.fillStyle=q;c.fillRect(0,0,w,h);c.strokeStyle='#fff3cf';c.lineWidth=5;for(let i=0;i<24;i++){c.save();c.translate(256,256);c.rotate(i*Math.PI/12);c.beginPath();c.ellipse(0,-196,20,44,0,0,7);c.stroke();c.restore()}c.beginPath();c.arc(256,256,146,0,7);c.stroke();c.fillStyle='#6d1f08';c.textAlign='center';c.textBaseline='middle';c.font='700 150px "Noto Sans Telugu",sans-serif';c.fillText('ఓం',256,262)},om=canvasTex(512,512,paintOm);document.fonts?.load('700 150px "Noto Sans Telugu"','ఓం').then(()=>{paintOm(om.image.getContext('2d'),512,512);om.needsUpdate=true}).catch(()=>{});
 const dm=new T.Mesh(new T.CircleGeometry(.47,64),new T.MeshBasicMaterial({map:om}));dm.position.set(0,1.5,z+.06);g.add(dm);const rr=new T.Mesh(new T.TorusGeometry(.48,.02,10,64),gold);rr.position.copy(dm.position);g.add(rr);
 const flame=new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false}),fg2=new T.SphereGeometry(.018,10,10);fg2.scale(1,2.1,1);for(const [x,y,q] of [[-.72,.4,.5],[-.5,.4,.52],[.5,.4,.52],[.72,.4,.5],[-.24,.59,.4],[0,.59,.42],[.24,.59,.4]]){cyl(g,.045,.022,.035,x,y,z+q,gold,18);const f=new T.Mesh(fg2,flame);f.position.set(x,y+.055,z+q);g.add(f);halo(g,.5,.5,x,y+.03,z+q+.03,0,.55)}
 for(const s of [-1,1]){cyl(g,.004,.004,.75,s*.82,2.5,z+.6,gold,6);const bl=new T.Mesh(new T.LatheGeometry([[0,.1],[.03,.1],[.045,.07],[.055,.02],[.085,-.02]].map(q=>new T.Vector2(...q)),24),gold);gold.side=T.DoubleSide;bl.position.set(s*.82,2.08,z+.6);g.add(bl)}
 for(let i=0;i<34;i++){const t=i/33,m=new T.Mesh(new T.SphereGeometry(.034,10,8),i%2?std(0xf39a1c,.9):std(0xf7c437,.9));m.position.set(-1+2*t,2.5-.34*Math.sin(t*Math.PI),z+.16);g.add(m)}
 const kol=canvasTex(512,512,(c)=>{c.clearRect(0,0,512,512);c.translate(256,256);c.lineWidth=7;for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);c.strokeStyle='#fffaf0';c.beginPath();c.moveTo(0,-40);c.bezierCurveTo(-90,-120,-50,-200,0,-236);c.bezierCurveTo(50,-200,90,-120,0,-40);c.stroke();c.fillStyle='#d9482b';c.beginPath();c.arc(0,-150,20,0,7);c.fill();c.fillStyle='#f2b632';c.beginPath();c.arc(58,-196,11,0,7);c.fill();c.restore()}c.fillStyle='#f2b632';c.beginPath();c.arc(0,0,30,0,7);c.fill()});
 const km=new T.Mesh(new T.PlaneGeometry(.95,.95),std(0xffffff,.9,{map:kol,transparent:true}));km.rotation.x=-Math.PI/2;km.position.set(0,.012,-9.35);flat.add(km)}
for(const [z,k] of [[-2.2,5],[-6.9,5]]){const l=new T.PointLight(0xffe6c6,k,8,1.25);l.position.set(0,2.3,z);sc.add(l)}
document.getElementById('stops').innerHTML=ROOMS.map((o,i)=>`<button type="button" data-u="${o.go}">${['Hall','Bedroom 1','Bedroom 2','Bathroom','Pooja'][i]}</button>`).join('');
document.getElementById('stops').onclick=e=>{const u=e.target.dataset.u;if(u)scrollTo({top:walk.offsetTop-60+(walk.offsetHeight-s0())*u/UE,behavior:'smooth'})};const s0=()=>innerHeight-60;
cap.onclick=()=>{const k=cap.dataset.k;if(k)document.getElementById('swap').click();else flatApi.onspot(spot,true)};
const goU=u=>{goal=u;setTimeout(()=>goal=null,2500);scrollTo({top:walk.offsetTop-60+(walk.offsetHeight-s0())*u/UE,behavior:'smooth'})};
document.getElementById('start3d').onclick=()=>goU(ROOMS[0].go);hint.onclick=e=>{e.preventDefault();goU(ROOMS[0].go)};
/* used by js/picker.js: dress a room's door in a new design */
Object.assign(flatApi,{room:()=>ROOMS.findIndex(o=>uNow>=o.a&&uNow<o.b),type:i=>i==9?'dbl':ROOMS[i].k,view:v=>pw=v,front:i=>goU(i==9?0:ROOMS[i].o[0]-.05),enter:i=>goU(i==9?2.4:ROOMS[i].go),
 set(i,c,rough,name,k,it){const f=i==9?mainFace:doors[i-1].face,t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;f.map.dispose();f.map=t;f.roughness=rough;f.needsUpdate=true;if(i==9){const two=it.d;mL.visible=mR.visible=two;mS.visible=!two;for(const g of pulls)g.visible=!it.own;if(k=='dbl'&&/^double/.test(it.src))mainEdge.color.set(0x9a8367);else mainEdge.color.set(0x4a2412);return}doors[i-1].hw.visible=!it.own&&!it.d;ROOMS[i].d=name;ROOMS[i].k=k;if(now==i){cap.children[1].textContent=name;cap.dataset.k=k}}});
}catch(e){root.classList.remove('gl','still');console.warn('3D view off:',e.message)}

if(root.classList.contains('gl')){
/* ---------- Turnable frame models ---------- */
const light=(s,shadow)=>{const d=new T.DirectionalLight(0xffffff,2);d.position.set(-2,3,4);if(shadow){d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-1.4,right:1.4,top:1.4,bottom:-1.4,near:.5,far:9});d.shadow.bias=-.001}const k=new T.DirectionalLight(0xffd9a6,.9);k.position.set(3,1,-2);s.scene.add(d,k,new T.HemisphereLight(0xffffff,0xb08d64,.6))};
let fs,fg,ft=0,pieces=[],turn,shown='';
const fc=document.createElement('canvas');fc.setAttribute('role','img');
window.DD3={flat:flatApi,frame(host,f,P){
 host.append(fc);fc.setAttribute('aria-label',`3D model of frame ${f[0]}, ${f[1]}. Drag to turn.`);
 if(!fs){turn=turner(fc,-.55);fs=stage(fc,30,(s,dt)=>{ft+=dt;fg.rotation.y=turn.step(dt);const a=s.w/s.h;s.cam.position.set(0,.22,a<1?4.7:4.1);s.cam.lookAt(0,0,0);
   for(const q of pieces){const k=calm?1:1-Math.pow(1-clamp((ft-q.t)/.7),3);q.m.position.lerpVectors(q.from,q.to,k);q.m.visible=k>0}},true);light(fs,true);fg=new T.Group();fs.scene.add(fg)}
 if(shown==f[0])return;shown=f[0];ft=0;turn.y=-.55;turn.v=0;turn.idle=0;
 for(const q of pieces){q.m.geometry.dispose();fg.remove(q.m)}pieces=[];
 const W=f[2],H=f[3],k=1.85/Math.max(W,H,30),deep=5*k;
 const add=(m,i,x,y)=>{m.castShadow=m.receiveShadow=true;fg.add(m);const to=m.position.clone();pieces.push({m,to,from:to.clone().add(new T.Vector3(x*1.1,y*1.1,.7)),t:i*.09})};
 P.forEach(([x,y,w,h],i)=>{const flat=w>h,m=new T.Mesh(new T.BoxGeometry(w*k,h*k,deep*(flat?1.06:1)),frameMat),cx=(x+w/2-W/2)*k,cy=(H/2-y-h/2)*k;m.position.set(cx,cy,0);add(m,i,flat?0:Math.sign(cx)||1,flat?Math.sign(cy)||1:0)});
 if(f[7].grill)for(const s of [0,1])for(let y=5;y<14;y+=4){const m=new T.Mesh(new T.BoxGeometry(14*k,.8*k,deep*.4),frameMat);m.position.set((s?7.4:-7.4)*k,(H/2-y)*k,0);m.rotation.z=s?.48:-.48;add(m,P.length,0,1)}
}};

/* ---------- Duracap section ---------- */
const sv=document.getElementById('c-shell');
if(sv){
 const L=(i)=>{const s=new T.Shape();[[i,i],[2.4-i,i],[2.4-i,1.12-i],[1.44-i,1.12-i],[1.44-i,1.62-i],[i,1.62-i]].forEach(([x,y],n)=>n?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
 const g=new T.Group(),outer=L(0);outer.holes.push(new T.Path(L(.12).getPoints().reverse()));
 const ex=(s,d)=>{const e=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});e.translate(-1.2,-.81,-d/2);return e};
 const foam=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#ecdfcd';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){c.fillStyle=Math.random()<.6?'#b99c7c':'#fff8ec';c.globalAlpha=.55;c.beginPath();c.arc(Math.random()*w,Math.random()*h,.7+Math.random()*2,0,7);c.fill()}});foam.wrapS=foam.wrapT=T.RepeatWrapping;
 const shell=new T.Mesh(ex(outer,2.3),std(0x94694a,.6)),core=new T.Mesh(ex(L(.125),2.28),std(0xffffff,.9,{map:foam}));for(const m of [shell,core])m.castShadow=m.receiveShadow=true;g.add(shell,core);
 const tn=turner(sv,-.62);
 const ss=stage(sv,32,(s,dt)=>{const b=sv.getBoundingClientRect(),v=calm?.6:clamp((innerHeight*.92-b.top)/(innerHeight*.6));core.position.z+=(ease(v)*1.05-core.position.z)*(1-Math.exp(-dt*5));g.rotation.set(.3,tn.step(dt),0);g.position.set(.38,.05,-.6);s.cam.position.set(0,0,s.w/s.h<1.1?8.8:7.6);s.cam.lookAt(0,0,0)},true);
 light(ss,false);ss.scene.add(g);
}}
}
}
