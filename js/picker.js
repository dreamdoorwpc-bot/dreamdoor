/* Door design chooser: inside the 2BHK flat (3D) and in the Doors section. Uses js/designs.js. */
{
const $=i=>document.getElementById(i),root=document.documentElement,WA='https://wa.me/917032247680?text=',ROOM={1:'Bedroom 1',2:'Bedroom 2',3:'Bathroom',4:'Pooja room',9:'Main entrance'};
/* door types that suit each room, best first */
const FIT={1:['pprint','paint'],2:['paint','pprint'],3:['pprint','paint','acr'],4:['pooja'],9:['dbl','paint','mesh']};
const nap=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
/* 20 thumbnails, drawn one after another so the page stays smooth */
let job={};
const fill=async(host,k,sel,slot)=>{const me=job[slot]={};const cat=DD.cat(k);host.innerHTML=cat.list.map((d,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===sel}">${d.src?`<img src="img/d/${d.src}.jpg" alt="" loading="lazy">`:'<i></i>'}<span>${d.n}</span></button>`).join('');host.scrollTop=host.scrollLeft=0;
 for(let i=0;i<cat.list.length;i++){if(cat.list[i].src)continue;try{const c=await DD.paint(k,i,168);if(job[slot]!==me)return;const t=document.createElement('canvas');t.width=c.width;t.height=c.height;t.getContext('2d').drawImage(c,0,0);host.children[i]?.firstElementChild.replaceWith(t)}catch(e){console.warn('design',k,i,e.message)}await nap();if(job[slot]!==me)return}};
const mark=(host,i)=>{for(const b of host.children)b.setAttribute('aria-pressed',b.dataset.i==i)};

/* ---- in the flat ---- */
const F=window.DD3&&window.DD3.flat;let room=0,cat='',saved={};
try{saved=JSON.parse(localStorage.getItem('dd-doors2'))||{}}catch{}
for(const r in saved){const c=saved[r]&&DD.cat(saved[r][0]);if(!(ROOM[r]&&c&&c.list[saved[r][1]]))delete saved[r]}
const pick=$('pick');
const words=()=>{const l=Object.keys(saved).map(r=>`${ROOM[r]}: ${DD.name(...saved[r])}`);$('pk-wa').href=WA+encodeURIComponent('Hello DREAMDOOR, I chose these door designs on your website:\n'+(l.length?l.join('\n'):`${ROOM[room]}: ${DD.cat(cat||FIT[room][0]).n}`)+'\nPlease send me the details and price.');const s=saved[room];$('pk-n').textContent=s?DD.name(...s):'Best here: '+FIT[room].map(k=>DD.cat(k).n.toLowerCase()).join(', ')};
let paintNo=0;
const wear=async(r,k,i)=>{const no=++paintNo,w=innerWidth<700?768:1024;pick.classList.add('busy');await nap();try{const c=await DD.paint(k,i,w);if(no===paintNo||r!==room)F.set(r,c,DD.cat(k).rough,`${DD.cat(k).n}: ${DD.cat(k).list[i].n}`,k,DD.cat(k).list[i])}catch(e){console.warn('design',k,i,e.message)}if(no===paintNo)pick.classList.remove('busy')};
const choose=(k,i)=>{saved[room]=[k,i];try{localStorage.setItem('dd-doors2',JSON.stringify(saved))}catch{}words();return wear(room,k,i)};
const tab=k=>{cat=k;for(const b of $('pk-c').children){const on=b.dataset.k==k;b.setAttribute('aria-pressed',on);if(on)$('pk-c').scrollTo({left:b.offsetLeft-$('pk-c').clientWidth/2+b.offsetWidth/2})}const s=saved[room];fill($('pk-g'),k,s&&s[0]==k?s[1]:-1,'flat');words()};
const shut=()=>{if(pick.hidden)return;pick.hidden=true;root.classList.remove('picking');F.view(0);job.flat=null};
const open=(r,k)=>{room=r;$('pk-t').textContent=ROOM[r]+' door';$('pk-c').innerHTML=[...FIT[r].map(DD.cat),...DD.CATS.filter(c=>!FIT[r].includes(c.k))].map(c=>`<button type="button" data-k="${c.k}">${c.n}</button>`).join('');pick.hidden=false;root.classList.add('picking');F.view(1);F.front(r);tab(k||(saved[r]?saved[r][0]:F.type(r)))};
if(F&&!root.classList.contains('still')){
  $('pk-c').onclick=e=>{const k=e.target.dataset.k;if(k)tab(k)};
 $('pk-g').onclick=e=>{const b=e.target.closest('button');if(!b)return;mark($('pk-g'),b.dataset.i);choose(cat,+b.dataset.i)};
 $('pk-x').onclick=()=>{shut();$(room==9?'mainpick':'swap').focus({preventScroll:true})};
 $('pk-go').onclick=()=>{shut();F.enter(room)};
 $('swap').onclick=()=>F.room()>0&&open(F.room());$('mainpick').onclick=()=>open(9);if(saved[9])wear(9,...saved[9]);
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!pick.hidden){shut();$(room==9?'mainpick':'swap').focus({preventScroll:true})}});
 const more=document.getElementById('see');F.onspot=(k,go)=>{more.style.display=k?'flex':'none';more.textContent=k=='wall'?'See certificates':'Play videos';if(go)show(k);else more.dataset.k=k};more.onclick=()=>show(more.dataset.k);
 F.onroom=r=>{$('swap').style.display=r>0?'flex':'none';if(!pick.hidden&&r!==room&&!(room==9&&r<0)&&!F.moving())shut()};
 let once=false;F.onstart=()=>{if(once)return;once=true;(async()=>{for(const r in saved)if(r!=9)await wear(+r,...saved[r])})()};
}

/* ---- hall TV and certificates, large ---- */
/* [file, title, whose it is and until when: as printed on the certificate] */
const CERTS=[['zed','ZED Bronze','Awarded to Dream Door by the Ministry of MSME. Issued October 2025, valid for three years.'],['ecoste','Ecoste authorised partner','Issued to Shivam Traders, the firm that runs DREAMDOOR.'],['indiamart','IndiaMART TrustSEAL','Issued to Shivam Traders. Valid until April 2028.'],['udyam','Udyam registration','Government of India MSME registration of Shivam Traders and Dream Door.'],['igbc','IGBC membership','Issued to Asma Traexim, the company behind Ecoste. Valid until December 2024.'],['griha','GRIHA product listing','Issued to Asma Traexim for WPC door frames. Valid February 2019 to February 2021.']];
const card=([k,t])=>`<button type="button" class="cert" data-c="${k}"><span><img src="img/cert-${k}.jpg" alt="${t} certificate" loading="lazy"></span><b>${t}</b></button>`;
$('certs-g').innerHTML=CERTS.map(card).join('');
const dlg=$('show'),big=$('sh-b');
const cert=k=>{const c=CERTS.find(c=>c[0]==k);$('sh-t').textContent=c[1];big.className='sh-b';big.innerHTML=`<img src="img/cert-${k}.jpg" alt="${c[1]} certificate"><p>${c[2]}</p>`;$('sh-l').innerHTML=CERTS.map(card).join('');$('sh-l').className='sh-l certs';for(const b of $('sh-l').children)b.setAttribute('aria-pressed',b.dataset.c==k);dlg.scrollTop=0};
const show=(k,c)=>{if(k=='wall')cert(c||'zed');else{$('sh-t').textContent='DREAMDOOR videos';big.className='sh-b tv';big.innerHTML='<video src="img/tv.mp4" poster="img/tv.jpg" controls playsinline muted loop></video>';$('sh-l').className='sh-l films';$('sh-l').innerHTML=[...document.querySelectorAll('#film .vid,#reel .vid,#vids .vid')].map(a=>a.outerHTML).join('');big.firstChild.play().catch(()=>{})}if(!dlg.open)dlg.showModal();dlg.scrollTop=0};
$('certs-g').onclick=e=>{const b=e.target.closest('.cert');if(b)show('wall',b.dataset.c)};
$('sh-l').onclick=e=>{const b=e.target.closest('.cert');const q=e.target.closest('[data-s]');if(b)cert(b.dataset.c);else if(q)real(q.dataset.s);else{big.querySelector('video')?.pause();$('vids').onclick(e)}};
$('sh-x').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};dlg.onclose=()=>{big.innerHTML=$('sh-l').innerHTML=''};

/* ---- real doors, room by room ---- */
const by=(k,a)=>a.map(n=>k+'-'+String(n).padStart(3,'0')),all=k=>DD.cat(k).list.filter(d=>d.src).map(d=>d.src);
const PLACE=[['Main entrance',9,'A double door fills a wide main frame. These come painted, or as raw WPC ready for your own paint. Carved single doors suit a narrower frame.',[...all('dbl').slice(0,12),...by('paint',[26,39,10]),...all('dbl').slice(12)]],
['Bedrooms',1,'Digital prints and painted wood finishes, for the doors you see every day.',[...by('print',[8,0,5]),...by('paint',[9,8,4]),...by('print',[12,9,18]),...by('paint',[23,29,0]),...by('print',[1,19,20,10,4,2,7,15]),...by('paint',[20,18,3,30,2,21,11,15])]],
['Bathroom',3,'WPC is waterproof. Stone, marble and plain colours keep a small room light and wipe clean.',[...by('print',[23,22,24,17,25,13]),...by('paint',[6,13])]],
['Pooja room',4,'Ganesha, Om, lotus and bells. The cut-out designs let lamp light and air through.',all('pooja')],
['Balcony and kitchen',9,'Mesh doors let the air in. Use one here, or as a second door in front of the main door.',all('mesh')]];
let at=0,full=false;const fg=$('fit-g');
const item=s=>{const [k,i]=DD.find(s);return DD.cat(k).list[i]};
const tile=s=>`<button type="button" data-s="${s}"><img src="img/d/${s}.jpg" alt="" width="240" height="542" loading="lazy"><span>${item(s).n}</span></button>`;
const place=i=>{if(i!=at)full=false;at=i;const [,,why,l]=PLACE[i];[...$('fit-t').children].forEach((b,j)=>b.setAttribute('aria-pressed',i==j));$('fit-w').textContent=why;const few=innerWidth<700?9:12,cut=!full&&l.length>few+3;fg.innerHTML=(cut?l.slice(0,few):l).map(tile).join('');$('fit-m').hidden=!cut;$('fit-m').textContent=`Show all ${l.length}`};
$('fit-t').innerHTML=PLACE.map((p,i)=>`<button type="button" data-i="${i}">${p[0]}</button>`).join('');place(0);
$('fit-t').onclick=e=>{const b=e.target.closest('button');if(b)place(+b.dataset.i)};
$('fit-m').onclick=()=>{const n=fg.children.length;full=true;place(at);fg.children[n].focus({preventScroll:true})};
const real=s=>{const [k,i]=DD.find(s),d=item(s),pl=PLACE[at];$('sh-t').textContent=d.n;big.className='sh-b real';
 big.innerHTML=`<img src="img/d/${s}.jpg" width="800" height="1808" alt="${d.n}, WPC door"><div><h3>${DD.cat(k).n}</h3><p>Suits: ${pl[0].toLowerCase()}. Made to the size of your opening.</p><button type="button" class="btn line">See it in the 2BHK flat</button><a class="btn" target="_blank" rel="noopener" href="${WA+encodeURIComponent('Hello DREAMDOOR, I would like details and price for this WPC door design: '+DD.name(k,i))}">Ask for the price</a></div>`;
 const im=big.querySelector('img'),see=big.querySelector('button');DD.get(s).then(h=>im.src=h.src).catch(()=>{});
 if(F&&!root.classList.contains('still'))see.onclick=()=>{dlg.close();open(pl[1],k);mark($('pk-g'),i);choose(k,i)};else see.remove();
 $('sh-l').className='sh-l dgrid';$('sh-l').innerHTML=pl[3].map(tile).join('');for(const b of $('sh-l').children)b.setAttribute('aria-pressed',b.dataset.s==s);if(!dlg.open)dlg.showModal();dlg.scrollTop=0};
fg.onclick=e=>{const b=e.target.closest('button');if(b)real(b.dataset.s)};

/* ---- in the Doors section ---- */
const line=$('line'),old=line.onclick;
line.onclick=e=>{old(e);const b=e.target.closest('figure')?.querySelector('button');if(!b)return;const k=b.dataset.d,c=DD.cat(k),dd=$('dd'),box=document.createElement('div');box.className='opts';
 box.innerHTML=`<h4>Choose from ${c.list.length} ${c.n.toLowerCase().replace('uv','UV').replace(/([23])d cnc/,'$1D CNC')} designs</h4><div class="dgrid"></div><p>These are design previews. We confirm the final design, size and colour with you before making the door.</p>`;dd.append(box);
 const g=box.querySelector('.dgrid'),see=document.createElement('button');see.type='button';see.className='btn line';see.textContent='See it in the 2BHK flat';let cur=0;
 const wa=dd.querySelector('a.btn'),h=dd.querySelector('h3');if(F&&!root.classList.contains('still')){const row=document.createElement('div');row.className='row';wa.replaceWith(row);row.append(wa,see)}
 see.onclick=()=>{const r=k=='pooja'?4:room&&room<4?room:1;room=r;open(r,k);mark($('pk-g'),cur);choose(k,cur)};
 let n=0;g.onclick=async e=>{const q=e.target.closest('button');if(!q)return;const me=++n;cur=+q.dataset.i;mark(g,cur);h.textContent=c.list[cur].n;wa.href=WA+encodeURIComponent(`Hello DREAMDOOR, I would like details and price for this WPC door design: ${DD.name(k,cur)}`);const lf=dd.querySelector('.leaf');lf.style.opacity=.6;
  if(lf.getBoundingClientRect().top<60||lf.getBoundingClientRect().bottom>innerHeight+innerHeight*.4)scrollTo({top:lf.getBoundingClientRect().top+scrollY-84,behavior:root.classList.contains('mo')?'smooth':'auto'});
  await nap();try{const v=await DD.paint(k,cur,Math.min(1024,Math.round(lf.clientWidth*Math.min(3,devicePixelRatio||1))));if(me!==n)return;v.setAttribute('role','img');v.setAttribute('aria-label',DD.name(k,cur));lf.style.cssText='--r:.4425';lf.replaceChildren(v)}finally{if(me===n)lf.style.opacity=1}};
 fill(g,k,-1,'dd')};
}
