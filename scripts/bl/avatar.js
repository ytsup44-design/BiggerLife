/* BiggerLife new characters: drawn faces and bodies from unsorted/bl/av.
   Only on with ?newlook=1 (remembered for this browser tab), ?newlook=0 turns it off.
   Built from the avatar mixer by port.py. */
(() => {
"use strict";
const BL = window.BL;
if (!BL) return;
try {
  const m = location.search.match(/[?&]newlook=([01])/);
  if (m) sessionStorage.setItem("blNewLook", m[1]);
  if (sessionStorage.getItem("blNewLook") !== "1") return;
} catch { return; }
document.querySelector(".phone")?.classList.add("bl-night"); /* the night-film Home goes with the new look */
const DIR = "bl/av/";
let DB = null, cur = null, pose_ = "Relaxed", body_ = null;
const IMG = {}, READY = {}, USED = {};
/* unpacked pictures are big. Keep about this much, and drop the longest unused (never one in use this moment). */
const MAX_PX = 45e6;
let held = 0;
function trimPictures() {
  if (held <= MAX_PX) return;
  const now = performance.now();
  for (const n of Object.keys(READY).sort((a, b) => USED[a] - USED[b])) {
    if (held <= MAX_PX || now - USED[n] < 600) break;
    held -= READY[n].width * READY[n].height; delete READY[n]; delete IMG[n];
  }
}
const free = (map, max) => { while (map.size > max) { const [k, v] = map.entries().next().value; map.delete(k); v.width = v.height = 0; } };
const img = (n) => (USED[n] = performance.now()) && IMG[n] || (IMG[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => { READY[n] = i; USED[n] = performance.now(); held += i.width * i.height; trimPictures(); ok(i); }; i.onerror = () => { delete IMG[n]; no(new Error(n)); }; i.src = DIR + n + ".webp?v=5"; }));
const cnv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const ready = fetch(DIR + "data.json?v=14").then((r) => r.json()).then((d) => { d.groups = [...new Set(d.heads.flatMap((h) => h.t))]; return (DB = d); });
const STATES=['blink','smile','wink','laugh','surprised','sad','angry','shy','flirty'];
const HCOL={Black:[[14,10,12],[26,21,24],[44,37,40],[92,80,82]],'Dark brown':[[30,17,12],[58,34,23],[88,54,36],[148,102,72]],Brown:[[52,28,16],[100,62,38],[142,94,60],[200,150,104]],Auburn:[[52,18,14],[96,38,28],[134,58,40],[196,108,78]],Ginger:[[96,42,16],[170,84,32],[214,120,52],[250,180,110]],Blonde:[[112,74,38],[188,143,84],[226,188,124],[252,230,178]],Grey:null,White:[[140,136,138],[196,192,190],[226,224,220],[252,250,248]],Rose:[[96,44,56],[178,100,118],[218,142,156],[250,200,206]],Blue:[[20,30,66],[44,66,128],[68,104,176],[150,184,232]]};
const PAL={White:[240,238,234],Black:[52,50,56],Beige:[212,188,148],Brown:[132,92,66],Red:[190,52,54],Pink:[230,140,168],Blue:[72,110,170],Navy:[46,56,92],Green:[64,116,88],Yellow:[232,192,76]};
const sm=(a,b,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const gs=(y,c,r)=>Math.exp(-(((y-c)/r)**2));
const any=l=>l[Math.random()*l.length|0];
const HC=new Map();
function crop(sheet,e){const c=cnv(e[2],e[3]);c.getContext('2d').drawImage(sheet,e[0],e[1],e[2],e[3],0,0,e[2],e[3]);return c}
const headsAt=(g,a)=>DB.heads.map((h,i)=>i).filter(i=>DB.heads[i].g===g&&DB.heads[i].age===a&&!DB.heads[i].hide);
const heads=(g,a)=>{const L=headsAt(g,a);return L.length?L:headsAt(g,'mid')};
const lum=h=>{const s=DB.heads[h].skin;return s[0]*.299+s[1]*.587+s[2]*.114};
function setsFor(g,a){const kid=a==='child'||a==='teen';const L=DB.sets.filter(s=>{const w=s.who;if(a==='child')return w.includes(g==='f'?'g':'b');if(a==='teen')return w.includes(g==='f'?'g':'b')||w.includes(g);return w.includes(g)});return L.length?L:DB.sets}
const BALDING=[290,291,293,297,299];
function hairsOf(s,g,a){return DB.hair.map((h,i)=>i).filter(i=>{const h=DB.hair[i];return h.s===s&&!h.cut&&(h.w===g||h.w===(g==='f'?'g':'b'))})}
const mix=(a,b,e)=>a.map((v,i)=>v+(b[i]-v)*e);
const ease=(t,a,b,d)=>sm(a,a+d,t)*(1-sm(b-d,b,t));
const ANIMS={wave:2.4,jump:2.1,dance:6};
const isKid=a=>a==='child'||a==='teen';
const ownBody=a=>a==='child'||a==='teen'||a==='old';
const bodyKeyOf=p=>p.a==='child'?'c'+p.g:p.a==='teen'?'t'+p.g:p.a==='old'?'o'+p.g:p.g;
function suits(i,head,g,a,o){const h=DB.hair[i],H=DB.heads[head],T=o?[o]:H.t;if(h.cut||H.no.includes(i))return false;
 if(h.x==='c'&&!T.includes('b'))return false;if(h.x==='k'&&T.includes('ea')&&!T.includes('m'))return false;
 return !(BALDING.includes(i)&&a!=='mid'&&a!=='old')}
function everyday(head,g,a,o){const T=o?[o]:DB.heads[head].t,dark=T.includes('b')&&!T.includes('w');let S=setsFor(g,a).filter(s=>!['83','84','64','73'].includes(s.s)&&!(g==='m'&&s.s==='54'));
 if(a==='child')S=S.filter(s=>['79','80'].includes(s.s));else if(a!=='old'&&a!=='mid')S=S.filter(s=>!['75','53'].includes(s.s));else if(a==='mid')S=S.filter(s=>s.s!=='53');
 else S=S.filter(s=>(g==='f'?['53','62','63','29','36','26']:['75','60','59','56','50']).includes(s.s));
 const L=S.flatMap(s=>hairsOf(s.s,g,a)).filter(i=>!DB.hair[i].odd&&suits(i,head,g,a,o));
 if(!dark)return L;const own=L.filter(i=>DB.hair[i].x!=='s');return own.length>2?[...own,...own,...own,...L]:L}
function tinted(sheet,e,name,key){const k=key+name;if(HC.has(k))return HC.get(k);const c=crop(sheet,e),r=HCOL[name];
 if(r){const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),p=d.data,xs=[30,100,142,190];for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const L=p[i]*.299+p[i+1]*.587+p[i+2]*.114;let n=0;while(n<2&&L>xs[n+1])n++;const f=Math.min(1,Math.max(0,(L-xs[n])/(xs[n+1]-xs[n])));for(let j=0;j<3;j++)p[i+j]=r[n][j]+(r[n+1][j]-r[n][j])*f}x.putImageData(d,0,0)}
 HC.set(k,c);if(HC.size>60)HC.delete(HC.keys().next().value);return c}
function hatTint(sheet,e,name){const c=crop(sheet,e),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),p=d.data,r=PAL[name];for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const L=(p[i]*.299+p[i+1]*.587+p[i+2]*.114)/228;for(let j=0;j<3;j++)p[i+j]=Math.min(255,r[j]*L)}x.putImageData(d,0,0);return c}
function earring(x,p,H){const [L,R]=DB.ear[p.ear],img_=READY[(L||R)[8]],y=H.eye[2]+52;
 if(p.ear>=9){const e=L,w=e[6],h=e[7];x.drawImage(img_,e[0],e[1],e[2],e[3],450+(p.ear===9?20:0)-w/2,H.eye[2]+(p.ear===9?48:66)-h/2,w,h);return}
 [[L,-1],[R,1]].forEach(([e,d])=>{if(!e)return;const c=crop(img_,e),g=c.getContext('2d').getImageData(0,0,c.width,Math.min(6,c.height)).data;let s=0,n=0;for(let i=0;i<g.length;i+=4)if(g[i+3]>90){s+=(i/4)%c.width;n++}
  const ax=(n?s/n:c.width/2)*e[6]/e[2];x.drawImage(c,450+d*(H.ew-13)-ax,y-(e[7]<40?e[7]/2:8),e[6],e[7])})}
const files=p=>{const H=DB.heads[p.head],n=['head'+H.s];if(p.hair>=0)n.push('hair'+DB.hair[p.hair].s);if(p.beard>=0)n.push(DB.beard[p.beard][8]);if(p.hat>=0)n.push(DB.hat[p.hat][8]);if(p.ear>=0)n.push((DB.ear[p.ear][0]||DB.ear[p.ear][1])[8]);return n};
const have=p=>files(p).every(n=>(USED[n]=performance.now(),READY[n]));
/* the head picture keeps its own jaw and neck; only its shirt goes. Below the mouth, each row keeps the skin around the middle */
const CUTS = new Map();
/* the head picture without the green screen left on its ears and jaw: olive pixels become skin brown, eyes left alone */
const CLEAN = new Map();
function clean(H) {
  let c = CLEAN.get(H);
  if (c) return c;
  c = cnv(900, 1100);
  const x = c.getContext("2d", { willReadFrequently: true }), b = H.b;
  x.drawImage(READY["head" + H.s], b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7]);
  const d = x.getImageData(0, 0, 900, 1100), q = d.data;
  for (let v = 0; v < 1100; v++) for (let u = 0; u < 900; u++) {
    if (v <= H.mouth && Math.abs(u - 450) <= 90) continue;
    const i = (v * 900 + u) * 4;
    q[i + 1] = Math.min(q[i + 1], q[i + 2] + 0.55 * Math.max(0, q[i] - q[i + 2]));
  }
  x.putImageData(d, 0, 0);
  CLEAN.set(H, c);
  free(CLEAN, 8);
  return c;
}
function cutout(H) {
  let c = CUTS.get(H);
  if (c) return c;
  c = cnv(900, 1100);
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(clean(H), 0, 0);
  const d = x.getImageData(0, 0, 900, 1100), q = d.data, [L, R] = H.nk;
  /* H.nk: the edges of this face's own jaw and neck, every 4 rows from the mouth down; everything else there is shirt */
  let nl = 0, nr = 900;
  /* a grown-up's neck stops just past the collar; the body carries it on from there */
  const end = H.age === "child" || H.age === "teen" ? 1100 : H.jb + 26;
  for (let v = H.mouth; v < 1100; v++) {
    const t = (v - H.mouth) / 4, n = t | 0, m = Math.min(n + 1, L.length - 1);
    let l = n < L.length ? L[n] + (L[m] - L[n]) * (t - n) - 4 : 900, r = n < L.length ? R[n] + (R[m] - R[n]) * (t - n) + 4 : 0;
    /* under the jaw the neck never widens again: shoulders belong to the body */
    if (v > H.jb) { l = Math.max(l, nl - 1); r = Math.min(r, nr + 1); }
    if (v >= H.jb) { nl = Math.max(nl, l); nr = Math.min(nr, r); }
    for (let u = 0; u < 900; u++) if (u < l || u > r || v > end) q[(v * 900 + u) * 4 + 3] = 0;
  }
  /* the lower edge melts into the chest */
  for (let u = 0; u < 900; u++) {
    let v = 1099;
    while (v > H.jb && !q[(v * 900 + u) * 4 + 3]) v--;
    if (v > H.jb) for (let n = 0; n < 16; n++) q[((v - n) * 900 + u) * 4 + 3] *= n / 16;
  }
  x.putImageData(d, 0, 0);
  CUTS.set(H, c);
  free(CUTS, 8);
  return c;
}
const POOL={};
function scratch(n,q){const k=n+q;let c=POOL[k];if(!c)c=POOL[k]=cnv(Math.ceil(900*q),Math.ceil(1100*q));const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,c.width,c.height);x.setTransform(q,0,0,q,0,0);return[c,x]}
const JAW={f:71,m:82,g:64,b:64};
function fitted(H,hr){const sx=H.ew/100*1.012,C=345,A=483,up=(H.ey-H.top+2)/(A-C),down=(H.chin-H.ey)/(600-A),at=y=>H.ey+(y-A)*(y<A?up:down),wide=hr?Math.min(15,Math.max(0,H.jaw+1-JAW[hr.w])):0;
 const put=(x,e,src)=>{const l=H.cx+(e[4]-450)*sx,w=e[6]*sx,y0=e[5],y1=e[5]+e[7],W=src.width,h=src.height,B=wide>1?455:A,cut=Math.min(1,Math.max(0,(B-y0)/e[7]));
  if(cut>0){const c=Math.min(1,Math.max(0,(Math.min(A,B)-y0)/e[7]));x.drawImage(src,0,0,W,h*c,l,at(y0),w,at(Math.min(B,y1))-at(y0)+(c<1?.6:0))}
  if(cut<1){if(B===A)x.drawImage(src,0,h*cut,W,h*(1-cut),l,at(Math.max(A,y0)),w,at(y1)-at(Math.max(A,y0)));
   else for(let y=Math.max(B,y0);y<y1;){const n=y<545?Math.min(y1,y+3):y1,t=Math.min(1,Math.max(0,(y-455)/70)),d=wide*sx*t*t*(3-2*t),m=Math.min(1,Math.max(0,(450-e[4])/e[6])),sy=(y-y0)/e[7]*h,sh=(n-y)/e[7]*h,dh=at(n)-at(y)+(n<y1?.6:0);
    if(m>0)x.drawImage(src,0,sy,W*m,sh,l-d,at(y),w*m,dh);if(m<1)x.drawImage(src,W*m,sy,W*(1-m),sh,l+w*m+d,at(y),w*(1-m),dh);y=n}}};put.y=at;return put}
function trim(x,layer,H,q){const d=layer.getContext('2d').getImageData(0,0,layer.width,layer.height).data,W=layer.width,lim=Math.round((H.eye[2]-50)*q),a=Math.round((450-H.sw*.3)*q),b=Math.round((450+H.sw*.3)*q),tops=[];
 for(let i=a;i<=b;i+=2){let y=0;while(y<lim&&d[(y*W+i)*4+3]<120)y++;if(y>=lim)return;tops.push([i/q,y/q])}
 x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(tops[0][0],0);tops.forEach(([u,v])=>x.lineTo(u,v+3));x.lineTo(tops[tops.length-1][0],0);x.closePath();x.fill();x.restore()}
/* the hair behind the head, so no holes show by the ears: each row between the two sides is filled, fading out under the chin */
const BACKS = new Map();
function backHair(x, q, H, p, put, hs) {
  const key = p.head + ":" + p.hair + ":" + p.col;
  let c = BACKS.get(key);
  if (!c) {
    const h = DB.hair[p.hair], src = tinted(hs, h.f, p.col, "f" + p.hair);
    c = cnv(900, 1100);
    const g = c.getContext("2d", { willReadFrequently: true });
    put(g, h.f, src);
    const d = g.getImageData(0, 0, 900, 1100).data, from = H.eye[2] - 20, to = H.jb + 30, rows = [];
    for (let v = from; v < to; v += 2) {
      let l = 0, r = 0;
      for (let u = 450; u > 120 && !l; u--) if (d[(v * 900 + u) * 4 + 3] > 200) l = u;
      for (let u = 450; u < 780 && !r; u++) if (d[(v * 900 + u) * 4 + 3] > 200) r = u;
      if (l && r && r - l < H.sw * 1.6) rows.push([v, l, r]);
    }
    g.clearRect(0, 0, 900, 1100);
    const tone = HCOL[p.col] ? HCOL[p.col][1] : [74, 71, 68];
    g.fillStyle = "rgb(" + tone.join() + ")";
    for (const [v, l, r] of rows) { g.globalAlpha = Math.min(1, (to - v) / 45); g.fillRect(l - 3, v, r - l + 6, 2); }
    BACKS.set(key, c);
    free(BACKS, 8);
  }
  x.drawImage(c, 0, 0);
}
function compose(c,p,f,bust,tears,q=1){const x=c.getContext('2d'),H=DB.heads[p.head];x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(q,0,0,q,0,0);
 const put=fitted(H,p.hair>=0?DB.hair[p.hair]:null),full=(ctx,cv_)=>ctx.drawImage(cv_,0,0,900,1100);
 const hr=p.hair>=0?DB.hair[p.hair]:null,hs=hr&&READY['hair'+hr.s];
 if(hr)backHair(x,q,H,p,put,hs);
 /* the back of the hair goes behind the neck: take the neck's shape out of it (nk is half its width) */
 if(p.nk){const c=H.cx||450,w=p.nk;x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(c-w,H.jb-70);x.lineTo(c-w,H.jb+40);x.quadraticCurveTo(c-w,H.jb+90,c-w-30,1100);x.lineTo(c+w+30,1100);x.quadraticCurveTo(c+w,H.jb+90,c+w,H.jb+40);x.lineTo(c+w,H.jb-70);x.fill();x.restore()}
 const[base,bx]=scratch('base',q),b=H.b;bx.drawImage(clean(H),0,0);
 let layer=null;
 if(hr){const[lc,lx]=scratch('hair',q);layer=lc;
  if(hr.f)put(lx,hr.f,tinted(hs,hr.f,p.col,'f'+p.hair));
  if(p.hat<0&&hr.f&&!['57','64','73','75','87'].includes(hr.s))trim(bx,layer,H,q);
  if(p.hat>=0){const e=DB.hat[p.hat];lx.clearRect(0,0,900,put.y(e[5]+e[7]*.66))}}
 const i=STATES.indexOf(f==='cry'?'sad':f==='calm'&&H.age==='old'?'smile':f);
 if(i>=0&&READY['face'+H.s])bx.drawImage(READY['face'+H.s],i*240,H.row*240,240,240,330,360,240,240);
 /* portraits keep the shirt, figures drop it; the expression is cut the same way */
 if(!bust){bx.globalCompositeOperation='destination-in';bx.drawImage(cutout(H),0,0);bx.globalCompositeOperation='source-over'}
 full(x,base);
 if(p.beard>=0){const e=DB.beard[p.beard],sx=H.sw/DB.ref.w,sy=(H.chin-H.top)/285;x.drawImage(tinted(READY[e[8]],e,p.col==='Grey'?'Grey':p.col,'B'+p.beard),450+(e[4]-450)*sx,H.mouth+(e[5]-547)*sy,e[6]*sx,e[7]*sy)}
 if(layer)full(x,layer);
 if(p.ear>=0)earring(x,p,H);
 if(p.hat>=0){const e=DB.hat[p.hat];put(x,e,hatTint(READY[e[8]],e,p.hatC))}
 if(f==='cry'){const ex=[H.eye[0],H.eye[1]];ex.forEach((e,n)=>{for(let d=0;d<2;d++){const k=((tears/1.3)+d*.5+n*.23)%1,y=H.eye[2]+14+k*110,xx=e+(n?9:-9)+(n?1:-1)*k*8;x.globalAlpha=Math.min(1,(1-k)*2.2)*.92;x.fillStyle='#bfe6ff';x.strokeStyle='#4f8fc4';x.lineWidth=1.6;x.beginPath();x.moveTo(xx,y-11);x.bezierCurveTo(xx+3,y-4,xx+7,y,xx+7,y+4);x.arc(xx,y+4,7,0,Math.PI);x.bezierCurveTo(xx-7,y,xx-3,y-4,xx,y-11);x.fill();x.stroke()}});x.globalAlpha=1}
}
function skinned(src,mask,ref,to){const x=src.getContext('2d',{willReadFrequently:true}),d=x.getImageData(0,0,src.width,src.height),q=d.data,m=mask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,src.width,src.height).data;
 for(let i=0;i<q.length;i+=4){const a=m[i]/255;if(a<.02||!q[i+3])continue;for(let j=0;j<3;j++){const v=q[i+j],up=to[j]>ref[j],n=up&&v>ref[j]?to[j]+(v-ref[j])*(255-to[j])/(256-ref[j]):v*to[j]/ref[j];q[i+j]=v+(Math.min(255,n)-v)*a}}
 x.putImageData(d,0,0);return src}
function rot(x,y,cx,cy,a){const c=Math.cos(a),s=Math.sin(a),dx=x-cx,dy=y-cy;return[cx+dx*c-dy*s,cy+dx*s+dy*c]}
function armVertex(x,y,ang,side){const BN=body_.bones[side],mx=side?1124-x:x,my=y;let px=mx,py=my;
 const w=BN.map(([j,k,a,b])=>{const dx=k[0]-j[0],dy=k[1]-j[1],l=Math.hypot(dx,dy)||1;return sm(a,b,((mx-j[0])*dx+(my-j[1])*dy)/l)});
 for(let i=2;i>=0;i--){const j=BN[i][0];[px,py]=rot(px,py,j[0],j[1],ang[i]*Math.PI/180*w[i])}
 return[side?1124-px:px,py]}
function warp(x,y,P,head){const c0=body_.chin,h=(1900-c0)/1495,Y=1900-(1900-y)/h;
 if(head){const w=sm(c0+62*h,c0-8,y);[x,y]=rot(x,y,563,c0+30*h,P.tilt*Math.PI/180*w)}
 const chest=gs(Y,620,130);x+=(x-563)*.016*P.br*chest;y-=5*P.br*h*sm(740,580,Y);
 x+=P.sway*h*sm(1900,1050,Y);if(!head){const side=x<563?1:-1;x+=side*P.feet*h*sm(1150,1850,Y);x+=(side>0?Math.max(0,P.knee):Math.min(0,P.knee))*h*gs(Y,1430,190)}x+=P.lean*h*Math.max(0,1050-Y)/1000;
 const c=P.crouch*h;if(c){if(Y<1060)y+=c;else if(Y<1900)y+=c*(1900-Y)/840;x+=(x<563?-1:1)*c*.28*gs(Y,1460,170)}
 return[x,y-P.lift*h]}
function pose(M,P){for(const n of['body','head','armL','armR']){const m=M[n];if(!m)continue;const r=m.rest,o=m.pos;
  if(n[0]==='a'){const side=n==='armR'?1:0,a=side?P.ar:P.al,J=body_.bones[side][0][0],s0=side?1124-J[0]:J[0],q=warp(s0,J[1],P,false),ox=q[0]-s0,oy=q[1]-J[1];
   for(let i=0;i<r.length;i+=2){const p=armVertex(r[i],r[i+1],a,side);o[i]=p[0]+ox;o[i+1]=p[1]+oy}}
  else for(let i=0;i<r.length;i+=2){let x=r[i],y=r[i+1];if(n==='body'&&P.fore)[x,y]=forearm(x,y,P.fore);const p=warp(x,y,P,n==='head');o[i]=p[0];o[i+1]=p[1]}}}
/* the drawn wave pose: everything past the elbow swings around it. [elbow x, y, picture left, top] */
const FORE={m:[50,560,151,-18],f:[40,405,172,89]};
function forearm(x,y,F){const [ex,ey,left,top]=F.at,ix=x-left,iy=y-top,w=sm(0,150,ey-iy)*(1-sm(-10,10,ix-(iy<ey-230?250:105)));if(!w)return[x,y];return rot(x,y,left+ex,top+ey,F.a*w*Math.PI/180)}
const POSES={Relaxed:{sway:0,tilt:0,knee:0},Easy:{sway:-16,tilt:-4,knee:-18},Shy:{sway:-6,tilt:6,knee:-10},Chic:{sway:14,tilt:4,knee:14}};
function state_(name,t,clock){const kid=isKid(cur.a),Q=POSES[pose_]||POSES.Relaxed,o=kid?0:body_.off,s=Math.sin(clock*2.1),sh=v=>[v[0]+o,v[1],v[2]];
 /* some outfits are drawn with arms held out: let them hang, about 7 degrees from the side */
 const A=body_.bones&&body_.bones[0],rest=A?-Math.max(0,Math.atan2(A[0][0][0]-A[2][0][0],A[2][0][1]-A[0][0][1])*57.3-7):0;
 const P={br:(s+1)/2,sway:Q.sway,lean:0,crouch:0,lift:0,tilt:Q.tilt+Math.sin(clock*.7)*.8,al:[rest,0,0],ar:[rest,0,0],feet:0,knee:Q.knee*.5,feel:null};
 const up=v=>[v[0]+o,v[1],v[2]];
 if(name==='wave'){const e=ease(t,0,2.4,.45),w=Math.sin(t*10)*ease(t,.2,2.2,.3);
  /* a small hello: lifting a mesh arm any higher tears the sleeve. The drawn wave pose swings its own forearm instead */
  P.al=mix(P.al,kid?[14,32+w*14,w*8]:up([14,32+w*14,w*8]),e);P.tilt+=5*e;P.lean=-5*e;P.wave=w*13-4-26*(1-ease(t,0,2.4,.28));if(t>.2&&t<2.2)P.feel='smile'}
 if(name==='jump'){const down=ease(t,0,.6,.25),air=t>.45&&t<1.35?Math.sin(Math.PI*(t-.45)/.9):0,land=t>1.33&&t<1.85?Math.sin(Math.PI*(t-1.33)/.52):0;
  const u=sm(.4,.75,t)*(1-sm(1.05,1.45,t)),j=sm(.3,.6,t)*(1-sm(1.2,1.6,t)),a=kid?[52,8,0]:up([80,16,4]);P.crouch=down*(kid?60:85)+land*(kid?50:70);P.lift=air*(kid?150:180);P.al=mix(P.al,a,u);P.ar=mix(P.ar,a,u);P.knee*=1-j;P.feet*=1-j;P.sway*=1-j;if(t>.45&&t<1.6)P.feel='laugh'}
 if(name==='dance'){const e=ease(t,0,6,.5),k=t*Math.PI*1.6,q=Math.sin(k),m=kid?.7:1;P.sway=P.sway*(1-e)+q*30*m*e;P.lean=-q*16*m*e;P.crouch=Math.abs(Math.cos(k))*24*m*e;P.tilt=q*6*e;
  P.al=mix(P.al,kid?[18+q*16,12+q*10,0]:up([24+q*20,30+Math.sin(k*2)*16,q*8]),e);P.ar=mix(P.ar,kid?[18-q*16,12-q*10,0]:up([24-q*20,30-Math.sin(k*2)*16,-q*8]),e);P.knee*=1-e;P.feet*=1-e;if(t>.3&&t<5.6)P.feel=t>2.4&&t<3.3?'laugh':'smile'}
 return P}
/* ---------- a person for each of the game's looks: the same look is always the same person */
const hash = (s) => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261 >>> 0);
const rgb = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ""); return m ? [0, 2, 4].map((i) => parseInt(m[1].substr(i, 2), 16)) : null; };
const ageOf = (s) => ["child", "child", "teen", "young", "mid", "old"][s] || "young";
const stageOf = (a) => (a < 3 ? 0 : a < 13 ? 1 : a < 18 ? 2 : a < 35 ? 3 : a < 60 ? 4 : 5);
const hairColour = (hex, a, k) => {
  if (a === "old") return k % 3 ? "Grey" : "White";
  const c = rgb(hex);
  if (!c) return "Dark brown";
  let best = "Dark brown", d = 1e9;
  for (const [n, r] of Object.entries(HCOL)) {
    if (!r) continue;
    const e = r[2].reduce((t, v, i) => t + (v - c[i]) ** 2, 0);
    if (e < d) { d = e; best = n; }
  }
  if (Math.max(...c) - Math.min(...c) < 22 && c[0] > 110) return c[0] > 200 ? "White" : "Grey";
  return best;
};
const mine = (look) => !!(look && look.blMine) || look === window.state?.look || look === (typeof state !== "undefined" && state.look);
function person(look, g, stage, acc, opts) {
  look = look || {};
  const a = ageOf(stage), k = hash([look.seed, look.skin, look.eyes, g].join("|"));
  const s = rgb(look.skin), want = s ? s[0] * 0.299 + s[1] * 0.587 + s[2] * 0.114 : 180;
  /* a face that fits where the family comes from, then the closest skin */
  const from = heads(g, a), fits = from.filter((h) => DB.heads[h].t.includes(look.ethnicity));
  const L = (fits.length ? fits : from).slice().sort((x, y) => Math.abs(lum(x) - want) - Math.abs(lum(y) - want));
  /* and only faces about as close as the closest one */
  const gap = (h) => Math.abs(lum(h) - want), near = L.filter((h) => gap(h) <= gap(L[0]) + 22).slice(0, 5);
  const head = near[k % near.length];
  /* a new cut from the barber or salon gives a new hairstyle */
  let cut = [look.seed, look.hairCut, look.xHair && JSON.stringify(look.xHair), g].join("|");
  if (mine(look) && typeof state !== "undefined" && state.mod) {
    /* the salon previews a style in opts before it is chosen */
    const style = opts && opts.hair != null ? opts.hair : state.mod.style;
    const extra = opts && "xHair" in opts ? opts.xHair : typeof myXHair === "function" ? myXHair() : state.mod.xHair;
    /* somebody you have become keeps their own hair until the salon changes it */
    cut += state.blVisit && style == null && !(opts && "xHair" in opts ? extra : state.mod.xHair) ? look.blCut || "" : "|" + (style ?? "") + "|" + JSON.stringify(extra || "");
  } else if (look.blCut) cut += look.blCut;
  const h = hash(cut + "|" + a);
  const all = everyday(head, g, a, DB.groups.includes(look.ethnicity) ? look.ethnicity : '');
  const col = mine(look) && typeof state !== "undefined" && state.mod?.color ? state.mod.color : look.blCol || look.hair;
  const p = { g, a, head, hair: all.length ? all[h % all.length] : -1, col: hairColour(col, a, k), beard: -1, hat: -1, hatC: "Black", ear: -1, occ: "Casual" };
  if (g === "m" && ["young", "mid", "old"].includes(a) && look.beard) p.beard = (Number(look.beard) - 1 + DB.beard.length) % DB.beard.length;
  if (p.beard === 7 || p.beard === 8) p.beard = 9; /* loose sideburns look stuck on */
  if (g === "f" && ["young", "mid", "old"].includes(a) && k % 4 === 0) p.ear = k % 9;
  if (acc && acc.headwear) { p.hat = hash(acc.headwear) % DB.hat.length; p.hatC = Object.keys(PAL)[hash(acc.headwear + "c") % Object.keys(PAL).length]; }
  if (look.blBlue) p.blue = 1;
  return p;
}
/* a shapeshifter's true form: everything above the collar turns blue, and the eyes are two small lamps */
const BLUE = [44, 116, 214];
function blueHead(c, p, f, bust, q) {
  const H = DB.heads[p.head], x = c.getContext("2d"), k = document.createElement("canvas"); k.width = c.width; k.height = c.height; k.getContext("2d").drawImage(c, 0, 0);
  const cut = bust ? H.chin + 26 : 1100;
  x.save(); x.setTransform(q, 0, 0, q, 0, 0); x.globalCompositeOperation = "color"; x.fillStyle = "#1c7ff0"; x.fillRect(0, 0, 900, cut); x.globalCompositeOperation = "multiply"; x.fillStyle = "#a9ccff"; x.fillRect(0, 0, 900, cut);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "destination-in"; x.drawImage(k, 0, 0); x.restore();
  if (f === "blink") return;
  x.save(); x.setTransform(q, 0, 0, q, 0, 0); x.globalCompositeOperation = "lighter";
  for (const e of [H.eye[0], H.eye[1]]) { const g = x.createRadialGradient(e, H.eye[2], 1, e, H.eye[2], 27); g.addColorStop(0, "rgba(255,250,190,1)"); g.addColorStop(0.3, "rgba(255,226,90,.85)"); g.addColorStop(1, "rgba(255,200,40,0)"); x.fillStyle = g; x.fillRect(e - 34, H.eye[2] - 34, 68, 68); }
  x.restore();
}
const FEELS = (m) => (/cry/.test(m) ? "cry" : /ang|mad|fur/.test(m) ? "angry" : /sad|hurt|scared|worr|sick/.test(m) ? "sad" : /surpr|shock/.test(m) ? "surprised" : /love|flirt/.test(m) ? "flirty" : /shy|blush|embar/.test(m) ? "shy" : /laugh|excit|joy/.test(m) ? "laugh" : /neutral|calm|sleep|tired/.test(m) ? "calm" : "smile");
async function needsAll(p, feel) {
  const n = files(p);
  if (feel !== "calm") n.push("face" + DB.heads[p.head].s);
  do await Promise.all(n.map(img)); while (!n.every((x) => READY[x])); /* one may be dropped while another is still loading */
}
/* ---------- faces: the game asks for a 250 x 250 picture */
const faces = new Map();
async function faceCanvas(look, g, stage, mood, acc, opts) {
  await ready;
  const p = person(look, g === "f" ? "f" : "m", stage, acc, opts), feel = FEELS(mood || "happy").replace("laugh", "smile");
  const key = JSON.stringify(p) + feel;
  if (faces.has(key)) return faces.get(key);
  await needsAll(p, feel);
  const q = 0.42, [t] = scratch("face", q);
  compose(t, p, feel, true, 0.4, q); if (p.blue) blueHead(t, p, feel, true, q);
  const H = DB.heads[p.head], h = H.chin - H.top, s = h * 1.62, c = cnv(250, 250);
  c.getContext("2d").drawImage(t, (450 - s / 2) * q, (H.top - h * 0.24) * q, s * q, s * q, 0, 0, 250, 250);
  faces.set(key, c);
  if (faces.size > 250) faces.delete(faces.keys().next().value);
  return c;
}
/* a hat that's only in the portrait makes somebody look like two people: other people's bodies never wear one */
const gameAcc = npcAcc;
npcAcc = (look, s) => { const a = gameAcc(look, s); return a && a.headwear && look !== state.look && !look.crown ? { ...a, headwear: null } : a; };
const gameCompose = composeFace;
composeFace = function (stage, mood, look, g, acc, opts) {
  const split = opts && opts.split;
  /* glowing and animated mod effects need the game's own layers */
  if (split && !(["none", "bald"].includes(state.mod.effect) && state.mod.eyeFx === "none" && state.mod.skinFx === "none"))
    return gameCompose.apply(this, arguments);
  /* babies keep their own drawing until they stand up */
  if (!stage) return gameCompose.apply(this, arguments);
  const own = arguments;
  return faceCanvas(look || state.look, g || "m", stage, mood, acc, opts)
    .then((c) => (split ? [{ type: "face", c }] : c))
    .catch((e) => { console.warn("[av] face", e); return gameCompose.apply(this, own); });
};
/* ---------- full bodies: one hidden GL canvas draws them all */
const glc = cnv(800, 1600);
const gl = glc.getContext("webgl", { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
let prog, aP, aU, uV, uA;
function tex(img){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
function mesh(box,step){const nx=Math.max(2,Math.ceil(box[2]/step)),ny=Math.max(2,Math.ceil(box[3]/step)),rest=[],uv=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){rest.push(box[0]+box[2]*i/nx,box[1]+box[3]*j/ny);uv.push(i/nx,j/ny)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;ix.push(a,b,c,b,d,c)}const m={rest:new Float32Array(rest),pos:new Float32Array(rest.length),n:ix.length,p:gl.createBuffer(),u:gl.createBuffer(),i:gl.createBuffer()};gl.bindBuffer(gl.ARRAY_BUFFER,m.u);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return m}
function setup(){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p,u;uniform vec4 v;varying vec2 q;void main(){q=u;gl_Position=vec4(p.x*v.x+v.z,p.y*v.y+v.w,0.,1.);}'));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 q;uniform sampler2D s;uniform float a;void main(){gl_FragColor=texture2D(s,q)*a;}'));gl.linkProgram(prog);gl.useProgram(prog);aP=gl.getAttribLocation(prog,'p');aU=gl.getAttribLocation(prog,'u');uV=gl.getUniformLocation(prog,'v');uA=gl.getUniformLocation(prog,'a');gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
function draw(m,t,alpha=1){gl.bindBuffer(gl.ARRAY_BUFFER,m.p);gl.bufferData(gl.ARRAY_BUFFER,m.pos,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(aP);gl.vertexAttribPointer(aP,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.u);gl.enableVertexAttribArray(aU);gl.vertexAttribPointer(aU,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1f(uA,alpha);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
if (gl) setup();
const BODIES = new Map(), headC = cnv(900, 1100);
const outfitFor = (occ, k) => { const L = DB.bodies[k]; return L.find((b) => b.name === occ) || L[0]; };
const poseOf = (p, name) => p.occ === "Casual" && DB.poses?.[bodyKeyOf(p)]?.[name];
const LOADING = new Set();
/* name picks one of the owner's pose pictures: one flat body, no moving arms */
async function bodyFor(p, name) {
  const B = name ? poseOf(p, name) : outfitFor(p.occ, bodyKeyOf(p)), H = DB.heads[p.head], key = B.file + ":" + p.head + (p.blue ? "b" : "");
  if (BODIES.has(key)) return BODIES.get(key);
  const [sheet, skin] = await Promise.all([img(B.file), img(B.file.replace("body_", "skin_"))]);
  const T = {}, M = {};
  /* grown-ups, measured on the owner's reference: head size from the eye spacing, jaw just above the collar */
  const man = p.g === "m", nk0 = B.neck || [514, 611, B.chin + 9];
  const jawY = nk0[2] - 8;
  const hh = H.chin - H.top, size = Math.sqrt(hh * H.sw * (isKid(p.a) ? hh / H.sw : 1.42));
  const hs = ownBody(p.a) ? B.H / hh : (B.H / (p.g === "m" ? 335 : 286)) * (hh / size) ** 0.5 * 1.01;
  const hk = isKid(p.a) ? hs * 0.94 : (man ? 0.86 : 0.82) * (H.k || 1);
  for (const n of B.pose ? ["body"] : ["body", "armL", "armR"]) {
    const e = B[n];
    const art = skinned(crop(sheet, e), crop(skin, e), B.skin, p.blue ? BLUE : H.skin);
    if (n === "body" && isKid(p.a)) art.getContext("2d").clearRect(0, 0, art.width, (B.chin - 12 - e[5]) * (art.height / e[7]));
    /* the flat neck block goes: the head brings its own neck */
    if (n === "body" && !isKid(p.a)) {
      const x = art.getContext("2d"), y = nk0[2], w = (nk0[1] - nk0[0]) / 2;
      const W = art.width, sx = W / e[6], sy = art.height / e[7];
      if (!B.pose) x.clearRect(0, 0, W, (y - e[5]) * sy);
      /* bend the top of the body's neck to meet this face's own neck, easing back to the body 36 units down */
      const [L, R] = H.nk, row = Math.min(L.length - 1, Math.max(0, (H.jb + 20 - H.mouth) >> 2));
      const at = (t) => (563 + (t - (H.cx || 450)) * hk);
      const top = Math.round((y - e[5]) * sy), n = Math.round(48 * sy), img_ = x.getImageData(0, top, W, n), src = img_.data.slice();
      let d0 = null;
      for (let v = 0; v < n; v++) {
        const k = v / n;
        let ease = k * k * (3 - 2 * k);
        const solid = (X) => src[(v * W + Math.round((X - e[4]) * sx)) * 4 + 3] > 120;
        let a = 563, z = 563;
        while (a > 563 - 3 * w && solid(a - 2)) a -= 2;
        while (z < 563 + 3 * w && solid(z + 2)) z += 2;
        if (z - a < w) continue;
        /* shift the body's own outline by a shrinking amount, so its shoulder curve keeps its shape */
        if (!d0) d0 = [at(L[row]) - a, at(R[row]) - z];
        const from = [a - 40, a, z, z + 40];
        const to = [from[0], a + d0[0] * (1 - ease), z + d0[1] * (1 - ease), from[3]];
        for (let u = 0; u < W; u++) {
          const X = u / sx + e[4];
          if (X <= to[0] || X >= to[3]) continue;
          const m = X < to[1] ? 0 : X < to[2] ? 1 : 2;
          const q = (from[m] + (from[m + 1] - from[m]) * (X - to[m]) / (to[m + 1] - to[m]) - e[4]) * sx, q0 = Math.floor(q), f = q - q0;
          for (let c = 0; c < 4; c++) img_.data[(v * W + u) * 4 + c] = src[(v * W + q0) * 4 + c] * (1 - f) + src[(v * W + q0 + 1) * 4 + c] * f;
        }
      }
      x.putImageData(img_, 0, top);
    }
    T[n] = tex(art);
    M[n] = mesh([e[4], e[5], e[6], e[7]], n === "body" ? 18 : 9);
  }
  M.head = mesh([563 - (H.cx || 450) * hk, isKid(p.a) ? B.chin - Math.min(H.chin, H.jb - 16) * hk : jawY - H.jb * hk, 900 * hk, 1100 * hk], 14);
  const J = B.joints || outfitFor(p.occ, bodyKeyOf(p)).joints, mir = J[1].map((q) => [1124 - q[0], q[1]]);
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bones = (j) => { const u = len(j[0], j[1]), m = len(j[1], j[2]); return [[j[0], j[1], -0.14 * u, 0.32 * u], [j[1], j[2], -0.2 * m, 0.2 * m], [j[2], j[3], -0.08 * m, 0.08 * m]]; };
  const art = (Math.atan2(J[0][0][0] - J[0][2][0], J[0][2][1] - J[0][0][1]) * 180) / Math.PI;
  const o = { used: performance.now(), key, T, M, info: { B, bones: [bones(J[0]), bones(mir)], off: 23 - art, chin: B.chin, nk: isKid(p.a) ? 0 : (man ? 56 : 45) / hk }, head: "" };
  BODIES.set(key, o);
  while (BODIES.size > 16) {
    const [k, v] = [...BODIES].sort((a, b) => a[1].used - b[1].used)[0];
    if (performance.now() - v.used < 1000) break; /* on screen right now */
    BODIES.delete(k); v.dead = true;
    Object.values(v.T).forEach((t) => gl.deleteTexture(t));
  }
  return o;
}
function paint(view, t, clock) {
  const f = view.f;
  let o = f.o;
  if (!o) return;
  if (o.dead || !have(f.p)) { /* dropped to save memory: fetch it again */
    if (!f.again) { f.again = true; Promise.all([needsAll(f.p, f.feel), bodyFor(f.p)]).then(([, b]) => { f.o = b; }).catch((e) => console.warn("[av] body", e)).finally(() => { f.again = false; }); }
    return;
  }
  o.used = performance.now();
  cur = f.p; pose_ = f.pose;
  const anim = f.anim === "idle" || !ANIMS[f.anim] ? "idle" : f.anim;
  const want = view.closest(".bl-world[data-pose=sofa], .bl-world[data-pose=table]") ? "sit" : f.gesture === "kneel" ? "kneel" : anim === "wave" ? "wave"
    : anim === "jump" ? "cheer" : f.gesture === "no" || f.feel === "angry" ? "cross" : f.feel === "sad" || f.feel === "cry" ? "sad" : "";
  let posed = false;
  if (want && poseOf(f.p, want)) {
    const key = poseOf(f.p, want).file + ":" + f.p.head + (f.p.blue ? "b" : ""), ready_ = BODIES.get(key);
    if (ready_) { o = ready_; posed = true; }
    else if (!LOADING.has(key)) { LOADING.add(key); bodyFor(f.p, want).catch((e) => console.warn("[av] pose", e)).finally(() => LOADING.delete(key)); }
  }
  body_ = o.info;
  const P = state_(anim, t, clock);
  /* gestures and moods; arm angles ease in and out so nothing snaps */
  const g = f.gesture, mood = f.feel, arms = (l, r) => { P.al = P.al.map((v, i) => v + l[i]); P.ar = P.ar.map((v, i) => v + r[i]); };
  const to = (k, on) => (f[k] = (f[k] || 0) + ((on ? 1 : 0) - (f[k] || 0)) * 0.18);
  const talk = to("wTalk", g === "talk"), shy = to("wShy", g === "shy" || mood === "shy"), sad = to("wSad", mood === "sad" || mood === "cry"), mad = to("wMad", mood === "angry"), wow = to("wWow", mood === "surprised");
  if (g === "nod") P.tilt += Math.sin(clock * 9) * 3;
  if (g === "no") P.tilt += Math.sin(clock * 14) * 5;
  if (g === "walk") { const w = Math.sin(clock * 8); P.lift = Math.abs(w) * 22; P.sway += w * 10; arms([w * 7, w * 5, 0], [-w * 7, -w * 5, 0]); }
  if (g === "talk") P.tilt += Math.sin(clock * 6) * 2;
  if (g === "lean") { P.lean += 14; P.tilt += 4; }
  arms([talk * 8, talk * (56 + Math.sin(clock * 5) * 18), talk * Math.sin(clock * 7) * 8], [0, 0, 0]);
  arms([-shy * 7, -shy * 6, 0], [-shy * 7, -shy * 6, 0]); P.tilt += shy * 7; P.knee -= shy * 14;
  P.crouch += sad * 16; P.tilt += sad * 6; arms([-sad * 5, 0, 0], [-sad * 5, 0, 0]);
  P.lean += mad * 9; arms([mad * 8, mad * 14, 0], [mad * 8, mad * 14, 0]);
  P.lift += wow * 8; arms([wow * 12, wow * 30, 0], [wow * 12, wow * 30, 0]);
  /* standing still is never still: breath, a slow change of weight, loose arms, eyes that wander, and every few seconds something small to do */
  if (anim === "idle" && !g) {
    const c = clock + f.seed * 5, side = f.id % 2 ? 1 : -1, w = Math.sin(c * 0.8) + Math.sin(c * 0.33) * 0.6;
    P.sway += w * 9; P.knee += w * 5; P.lift += P.br * 5; P.tilt += Math.sin(c * 0.47) * 2.5 + Math.sin(c * 1.13);
    const drift = P.br * 2.5 + Math.sin(c * 1.3) * 1.5; arms([drift + w * 1.5, P.br * 2, 0], [drift - w * 1.5, P.br * 2, 0]);
    const n = Math.floor(c / 6), k = c % 6, e = k < 2.4 ? Math.sin((Math.PI * k) / 2.4) ** 2 : 0, act = (n * 7 + f.id) % 5;
    if (act === 0) { P.tilt += e * 7 * side; P.lean += e * 5 * side; } /* look over there */
    else if (act === 1) { P.sway += e * 20 * side; P.knee += e * 12 * side; P.tilt -= e * 4 * side; } /* weight onto one hip */
    else if (act === 2) { P.tilt -= e * 6 * side; P.br += e * 0.8; } /* a deep breath, head to one side. No arm lifts: sleeves tear */
    else if (act === 3) { P.lift += e * 16; arms([e * 4, 0, 0], [e * 4, 0, 0]); P.tilt += e * 3 * side; } /* stretch up */
    else { P.lift += Math.abs(Math.sin(k * 5)) * e * 9; P.sway += Math.sin(k * 5) * e * 8; } /* a little bounce */
  }
  /* a drawn pose already has its arms and legs: only breathe */
  if (posed && anim === "wave") P.fore = { a: P.wave || 0, at: FORE[f.p.g === "f" ? "f" : "m"] };
  if (posed) { P.sway = P.knee = P.feet = P.crouch = P.lean = 0; P.lift *= 0.2; P.tilt += Math.sin((clock + f.seed) * 0.9) * 1.5; }
  const blink = (clock + f.seed) % 3.7 < 0.13;
  const feel = P.feel || (blink ? "blink" : f.feel);
  const face = "face" + DB.heads[f.p.head].s;
  if (feel !== "calm" && !READY[face]) img(face).catch(() => {});
  const sig = feel + (feel === "cry" ? Math.floor(clock * 10) : "") + !!READY[face];
  if (sig !== o.head || o.who !== f.id) {
    compose(headC, { ...f.p, nk: body_.nk }, feel, false, clock); if (f.p.blue) blueHead(headC, f.p, feel, false, 1);
    if (o.T.head) gl.deleteTexture(o.T.head);
    o.T.head = tex(headC);
    o.head = sig; o.who = f.id;
  }
  /* as sharp as the screen can show, zoomed-in scenes too */
  const W = view.width, H = view.height, V = { x: 63, y: 0, w: 1000, h: 2000 }, k = W / V.w;
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4f(uV, (2 * k) / W, (-2 * k) / H, (2 * -V.x * k) / W - 1, 1);
  pose(o.M, P);
  if (o.M.armL) { draw(o.M.armL, o.T.armL); draw(o.M.armR, o.T.armR); } draw(o.M.body, o.T.body); draw(o.M.head, o.T.head);
  const x = view.getContext("2d");
  x.clearRect(0, 0, view.width, view.height);
  x.drawImage(glc, 0, glc.height - H, W, H, 0, 0, W, H);
}
/* only the figures on screen move */
const VIEWS = new Set();
let last = 0;
function tick(ms) {
  requestAnimationFrame(tick);
  if (ms - last < 33 || document.hidden) return;
  last = ms;
  const clock = ms / 1000;
  for (const v of VIEWS) {
    const f = v.f;
    if (!v.isConnected) { f.gone ||= ms; if (ms - f.gone > (f.seen ? 1500 : 8000)) { v.width = v.height = 0; VIEWS.delete(v); } continue; }
    f.gone = 0;
    f.seen = true;
    const r = v.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const tall = Math.min(r.height, r.width * 2) * Math.min(3, window.devicePixelRatio || 1);
    const size = [400, 800, 1200].find((n) => n >= tall * 0.95) || 1200;
    if (v.height !== size) { v.width = size / 2; v.height = size; }
    let t = clock - f.t0;
    if (f.anim !== "idle" && ANIMS[f.anim] && t > ANIMS[f.anim]) f.anim = "idle";
    try { paint(v, t, clock); f.bad = 0; } catch (e) { console.warn("[av] body", e); if (f.o) f.o.head = ""; if ((f.bad = (f.bad || 0) + 1) > 30) VIEWS.delete(v); }
  }
}
if (gl) requestAnimationFrame(tick);
BL.avStats = () => ({ pictureMB: Math.round((held * 4) / 1e6), bodies: BODIES.size, views: VIEWS.size });
/* which of their own outfits fits this moment */
function occasion(p, q) {
  const k = bodyKeyOf(q), has = (n) => DB.bodies[k].some((b) => b.name === n);
  const worn = (BL.clothes && p.age >= 3 ? BL.clothes.resolve(p) : p.outfit) || {};
  const look = JSON.stringify(p.bedOutfit || "") + " " + (p.setting || "") + " " + JSON.stringify(worn);
  /* the game names most moments (beach, clinic...); closet choices are matched by their pieces below */
  const named = (p.bedOutfit || p.outfit || {}).look || (typeof p.outfit === "string" ? p.outfit : p.outfit ? "" : p.setting);
  const NAMED = { beach: [k === "m" && String(p.seed).length % 2 ? "Rash" : "Swim"], lovebeach: ["Beach", "Swim"], wedding: ["Wedding", "Party"], clinic: ["Scrubs", "Work"], work: ["Office", "Work"],
    sleep: [String(p.seed).length % 2 ? "Robe" : "Pyjama", "Sleep"], club: ["Party"], sparkle: ["Party"], formal: ["Party"],
    party: ["Party"], smart: ["Date"], gym: ["Gym", "Sport"], kit: ["Gym", "Sport"], school: ["School", "Casual"] };
  const want = NAMED[named] || (/sleep|pyjama|bed|night/i.test(look) ? ["Sleep"]
    : /gym|sport|swim|jersey/i.test(look) ? ["Gym", "Sport"]
    : /dress|gown|formal|club|tux|party/i.test(look) ? ["Party", "Smart", "Date"]
    : /smart|blazer|suit|date/i.test(look) ? ["Date", "Smart", "Work"]
    : /work|office|uniform/i.test(look) ? ["Work", "Smart"]
    : /school|class/i.test(look) ? ["School", "Casual"]
    : /coat|winter|sweater|hoodie/i.test(look) ? ["Winter", "Cardigan", "Home"]
    : /home|cozy/i.test(look) ? ["Home", "Cardigan", "Casual"]
    : ["Casual"]);
  return want.find(has) || "Casual";
}
const ACTS = { wave: "wave", cheer: "jump", jump: "jump", groove: "dance", dance: "dance" };
let count = 0;
const base = BL.figure;
BL.figure = (p) => {
  const age = Number(p.age) || 0;
  /* babies keep their blanket, and animals or special bodies keep their own drawing */
  if (!DB || !gl || (age < 3 && !p.stand) || p.body || !p.look || p.look.fur) return base(p);
  const root = BL.el("div", "bl-fig grown bl-av");
  root.style.setProperty("--age", age < 3 ? 0.72 : age < 13 ? (0.8 + (age - 3) * 0.022).toFixed(2) : 1);
  root.style.setProperty("--hw", 65);
  root.style.setProperty("--chin", BL.HEAD ? BL.HEAD.chin : 60);
  root.style.setProperty("--wide", 1);
  const body = BL.el("div", "bl-body"), view = cnv(300, 600);
  view.setAttribute("aria-hidden", "true");
  view.style.cssText = "width:100%;height:100%;object-fit:contain;display:block";
  body.append(view);
  root.append(body);
  const q = person(p.look, p.g === "f" ? "f" : "m", stageOf(age), mine(p.look) && typeof wornAcc === "function" ? wornAcc() : null);
  q.occ = occasion(p, q);
  const h = hash(p.seed != null ? p.seed : JSON.stringify(p.look));
  const f = view.f = { p: q, id: ++count, o: null, anim: "idle", gesture: "", t0: 0, feel: "smile", seed: (h % 370) / 100, pose: ["Relaxed", "Relaxed", "Easy", "Shy", "Chic"][h % 5] };
  Promise.all([needsAll(q, "smile"), bodyFor(q)]).then(([, o]) => { f.o = o; }).catch((e) => console.warn("[av] body", e));
  VIEWS.add(view);
  /* a big laugh is a moment, not a resting face */
  let calm = 0;
  root.setMood = (m) => {
    clearTimeout(calm);
    f.feel = FEELS(m || "happy");
    if (f.feel === "laugh") calm = setTimeout(() => { if (f.feel === "laugh") f.feel = "smile"; }, 1800);
  };
  let timer = 0;
  root.act = (name, ms = 1600) => {
    clearTimeout(timer);
    root.dataset.act = "";
    void root.offsetWidth;
    root.dataset.act = name;
    f.t0 = performance.now() / 1000;
    f.anim = ACTS[name] || "idle";
    f.gesture = ACTS[name] ? "" : name;
    if (ms) timer = setTimeout(() => { root.dataset.act = ""; f.gesture = ""; }, ms);
  };
  root.setFace = (name) => { f.feel = !name ? "smile" : name === "sleepy" ? "blink" : /cry|tear/.test(name) ? "cry" : /blush/.test(name) ? "shy" : /laugh/.test(name) ? "laugh" : FEELS(name); };
  root.setMood(p.mood || "happy");
  return root;
};
ready.then(() => { try { renderAvatar(); } catch {} BL.refreshFigures && BL.refreshFigures(); }).catch((e) => console.warn("[av] data", e));
})();
