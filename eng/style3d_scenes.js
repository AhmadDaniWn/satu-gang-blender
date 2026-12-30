// ORAURUS-YANN - scene layer: reads a JSON script, builds characters/vehicles/worlds, renders frame f.
// Everything is deterministic from the frame number (no Math.random) so frames can be rendered in parallel.
'use strict';
let CFG=null;
const ID=x=>x;
// ---------- Indonesian names -> engine names ----------
const KENDARAAN={matic_retro:'retro',matic_sport:'sport',matic_bulat:'bulat',bebek:'bebek'};
const BESAR={mobil:{f:mobil,r:.33*VK,v:12,sz:2.6},angkot:{f:angkot,r:.34*VK,v:12,sz:2.8},bus:{f:bus,r:.52*VK,v:9,sz:6}};
const MOTOR_R={retro:.41,sport:.41,bulat:.38,bebek:.53};
const WARNA_KENDARAAN={mobil:'#c8262c',angkot:'#2f6fb5',bus:'#2f8f5a',speda:'#f0c030'};
const FACE_PRESET={
 SARI:{girl:1,mata:'besar',alis:'tipis',ciri:['lesung'],iris:'#6b3f26'},
 DEWI:{girl:1,mata:'sayu',alis:'tipis',mulut:'kecil',ciri:['tahi_lalat'],bibir:'#c94f6b',iris:'#2a1a17'},
 YUNA:{girl:1,mata:'bulat',alis:'naik',mulut:'kelinci',ciri:['bintik'],iris:'#8a5a30'},
 RINI:{girl:1,mata:'sipit',alis:'tipis',mulut:'lebar',kacamata:'oval',framewarna:'#c0506a',iris:'#2a1a17'},
 TARI:{girl:1,mata:'tajam',alis:'tajam',ciri:['tahi_lalat_dagu'],iris:'#4a2c22',bibir:'#b0405a'},
 MIRA:{girl:1,mata:'besar',alis:'sedih',mulut:'cemberut',ciri:['bintik'],iris:'#2a1a17'},
 OMA:{girl:1,mata:'sayu',alis:'tipis',kacamata:'bulat',ciri:['kerutan'],kantung:1,iris:'#4a2c22'},
 NANDA:{girl:1,mata:'normal',mulut:'lebar',ciri:['plester','alis_terbelah'],iris:'#6b3f26'},
 BUDI:{mata:'normal',alis:'tebal',hidung:'besar',mulut:'lebar',kumis:1,iris:'#2a1a17'},
 REZA:{mata:'tajam',alis:'tajam',hidung:'mancung',mulut:'kecil',ciri:['bekas_luka'],iris:'#2a1a17'},
 AGUS:{mata:'bulat',alis:'naik',hidung:'pesek',mulut:'kelinci',ciri:['bintik'],iris:'#2a1a17'},
 HADI:{mata:'sayu',kacamata:'kotak',jenggot:'tipis',jambang:1,kantung:1,iris:'#6b3f26'},
 JOKO:{mata:'sipit',alis:'tebal',jenggot:'penuh',kumis:1,iris:'#2a1a17'},
 KEVIN:{mata:'besar',alis:'naik',hidung:'kecil',mulut:'lebar',ciri:['perban_hidung'],iris:'#4a6b8f',behel:1},
 KAKEK:{mata:'sayu',alis:'tebal',hidung:'besar',mulut:'cemberut',kumis:1,hair_wajah:'#cfcfd4',ciri:['kerutan'],kantung:1,iris:'#4a2c22'},
 DODI:{mata:'normal',alis:'tebal',hidung:'pesek',mulut:'kecil',ciri:['bintik'],pipi:'tembem',jarak:'lebar',iris:'#2a1a17'}};
const GLOBAL_FACE=FACE_PRESET;
const SERAGAM={sd:{bawah:'#c8262c',dasi:'#c8262c',tas:'#2f6fb5'},smp:{bawah:'#27408b',dasi:'#27408b',tas:'#c8262c'},sma:{bawah:'#6b6f78',dasi:'#6b6f78',tas:'#2f3a4a'},pramuka:{atas:'#c49a5a',bawah:'#6b4a2a',dasi:'#c8262c',tas:'#3f5a3a',hijab:'#c49a5a'}};

function resolveChar(name,def){
 const base=Object.assign({},CAST[def.preset||(def.gender==='cewek'?'LIA':'GALIH')]);
 const m={gender:'girl',kulit:'skin',rambut:'hair',warna_rambut:'hairColor',baju:'top',dalaman:'inner',celana:'pants',sepatu:'shoes',kaus_kaki:'sock',tas:'pack',dasi:'tie',topi:'topi',helm:'helm',masker:'masker',syal:'syal'};
 if(def.seragam){const U=SERAGAM[def.seragam]||SERAGAM.smp,gl=def.gender?def.gender==='cewek':base.girl;base.seragam=1;base.top=U.atas||'#f4f4f0';base.inner='#ffffff';base.pants=U.bawah;base.tie=U.dasi;base.shoes=U.sepatu||'#1e1e22';base.sock='#f4f4f0';base.pack=U.tas||'#3f4b66';base.rok=gl?U.bawah:undefined;if(base.hair==='hijab')base.hairColor=U.hijab||'#f4f4f0'}
 for(const k of Object.keys(def)){if(k==='preset'||k==='wajah')continue;if(k==='gender'){base.girl=def[k]==='cewek'?1:0;continue}if(k==='payung'){continue}base[m[k]||k]=def[k]}
 if(def.seragam&&base.hair==='hijab'&&!def.warna_rambut){const U=SERAGAM[def.seragam]||SERAGAM.smp;base.hairColor=U.hijab||'#f4f4f0'}
 if(def.wajah!==undefined){let w=def.wajah;if(typeof w==='string')w=FACE_PRESET[w.toUpperCase()]||{};base.wajah=Object.assign({},w)}
 base.wajah=Object.assign({},base.wajah||{});base.wajah.girl=base.girl?1:0;
 if(!HAIR6[base.hair])base.hair=base.girl?'bob':'acak';
 if(def.payung&&typeof def.payung==='string'){const c=def.payung;base.umb=[c,shade(c,.85),shade(c,.6)]}
 base.name=name;return base}

function setup(cfg){CFG=cfg;CFG.fps=cfg.fps||30;let t0=0;
 CFG.adegan.forEach(a=>{a.start=t0;a.durasi=a.durasi||2;t0+=a.durasi});
 CFG.chars={};for(const[n,d]of Object.entries(cfg.karakter||{}))CFG.chars[n]=resolveChar(n,d);
 CFG.total=t0;return{frames:Math.round(t0*CFG.fps),fps:CFG.fps}}

// ---------- worlds ----------
const wrapK=(z,t)=>((z-V*t+50)%80+80)%80-50;
function kota(t,sc){const R=I(),hujan=sc.cuaca==='hujan',ground=hujan?'#3e434c':'#4a4d55',ex=eye[0],ez=eye[2];
 const near=(x,z,w,d)=>Math.abs(ex-x)<w/2+2.5&&Math.abs(ez-z)<d/2+2.5;
 box(R,[0,-.3,-10],[120,.6,130],hujan?'#6f8a5a':'#86a866',0,0);box(R,[0,-.29,-10],[8.4,.6,130],ground,0,0);
 for(const q of[-1,1]){box(R,[q*5.6,.07,-10],[2.4,.3,130],'#bdb7aa',.02,0);box(R,[q*4.3,.1,-10],[.2,.34,130],'#d8d2c4',.02,0);box(R,[q*7.1,.03,-10],[.6,.24,130],'#9aa58a',.02,0)}
 for(let i=0;i<32;i++){const z=wrapK(i*2.5,t);box(R,[0,.014,z],[.2,.02,1.1],'#ece8dc',0,0)}
 for(const q of[-1,1])box(R,[q*3.7,.012,-10],[.12,.02,130],'#ece8dc',0,0);
 // housing-complex houses, set back behind yards and low walls
 const WALL=['#f0e6d2','#e8d5b8','#dfe6d0','#d9e3ea','#f2dcd0','#e9e4ef'],ROOF=['#a8553f','#6b6f78','#8a4a3a','#555a66'];
 for(let i=0;i<8;i++)for(const q of[-1,1]){if(ex*q>8)continue;const j=i*2+(q>0?1:0),z=wrapK(i*10+(q>0?3:0),t),w=6.6,d=7,x=q*(14.6+H1(j)*.6),sgn=-q;
  const two=(j%3)===1,hh=two?5.6:3.2,wall=WALL[j%6],roof=ROOF[(j>>1)%4];
  if(!near(x,z,w+3,d+3)){
   box(R,[x,1.6,z],[w,3.2,d],wall,.1,.012);if(two){box(R,[x,4.4,z],[w-1.2,2.4,d-1],WALL[(j+2)%6],.1,.012)}
   for(const k of[-1,1])box(mul(tr(x+k*w*.26,hh+.55,z),rz(-k*.4)),[0,0,0],[w*.58,.24,d+1.4],roof,.06,.012);box(R,[x,hh+1.05,z],[.34,.24,d+1.4],shade(roof,.8),.05,.01);
   const xf=x+sgn*(w/2+.03);
   if(j%2===0){box(R,[xf,1.05,z-1.4],[.08,2.1,1.1],'#7a4a2a',.03,.01);box(R,[xf,1.9,z+1.5],[.08,1.0,1.6],'#6f8aa5',.03,.01);box(R,[xf+sgn*.05,1.9,z+1.5],[.05,1.08,1.7],'#f4f4f0',.02,0)}
   else{box(R,[xf,1.1,z+.9],[.08,2.2,2.8],'#b8bcc4',.03,.01);for(let r=0;r<4;r++)box(R,[xf+sgn*.04,.45+r*.5,z+.9],[.04,.06,2.8],'#9aa0aa',.01,0);box(R,[xf,1.05,z-2.2],[.08,2.1,.9],'#7a4a2a',.03,.01)}
   if(two)for(const dz of[-1.5,1.5])box(R,[x+sgn*(w/2-.6),4.4,z+dz],[.08,1.1,1.2],'#6f8aa5',.03,.01);
   box(R,[xf+sgn*.9,.08,z-1.2],[1.8,.16,3.2],'#cfc9bb',.03,0);
   // yard: low wall, pillars, hedge, tree
   const fx=q*9.4;box(R,[fx,.45,z],[.3,.9,d+2.2],'#e8dcc4',.04,.01);for(const k of[-1,1])box(R,[fx,.8,z+k*(d/2+1.1)],[.5,1.6,.5],'#cfc3a8',.05,.01);
   box(R,[q*10.1,.35,z],[.9,.7,d-1],'#4f8a48',.25,0);
   if(j%2===0){limb([q*11.6,0,z+d/2+.2],[q*11.6,2.0,z+d/2+.2],.2,'#8d7a4e');box(R,[q*11.6,2.6,z+d/2+.2],[1.8,1.4,1.8],'#4f8a48',.5,.01)}}}
 for(let i=0;i<7;i++){const z=wrapK(i*11+3,t),q=i%2?1:-1;if(ex*q>4.5||near(q*4.9,z,1,1))continue;box(R,[q*4.8,2.2,z],[.14,4.4,.14],'#5c5049',.04);box(R,[q*4.3,4.35,z],[1.1,.09,.09],'#5c5049',.02);box(R,[q*3.8,4.28,z],[.4,.14,.3],'#fff3b0',.05,0)}}
function studioFloor(sc){const R=I();box(R,[0,-.3,0],[160,.6,160],sc.lantai||'#c9c2b5',0,0)}
function skyFill(sc){const w=sc.waktu||'siang',hu=sc.cuaca==='hujan';let g;
 const P={pagi:['#7fb6e6','#cfe6f2','#ffe9c4'],siang:['#6fa6df','#bcd9ef','#eaf2f4'],sore:['#6f8fc9','#f3bfae','#ffd09a'],malam:['#141a35','#26305a','#414c7c'],maghrib:['#3b2f6b','#c0607a','#ff9d5c'],subuh:['#4a5c86','#9fb0c8','#f2cfae'],air:['#0d3a66','#072545','#020d1f']};
 const c=hu?['#3d4c63','#8697aa','#a9b7c4']:P[w]||P.siang;g=out.createLinearGradient(0,0,0,1100);g.addColorStop(0,c[0]);g.addColorStop(.6,c[1]);g.addColorStop(1,c[2]);out.fillStyle=g;out.fillRect(0,0,W,H)}
function clouds(t,sc){if(sc.cuaca!=='hujan')return;out.filter='blur(30px)';for(let i=0;i<22;i++){out.fillStyle=i%2?'rgba(45,56,76,.5)':'rgba(160,176,194,.3)';out.beginPath();out.ellipse((H1(i)*1400+t*14)%1400-150,H1(i+5)*520,190,60,0,0,7);out.fill()}out.filter='none'}

// ---------- classroom ----------
function kelas(t,sc){const R=I(),ak=subjects(sc);let x0=0,x1=0,z0=0,z1=0;ak.forEach(a=>{x0=Math.min(x0,a.x||0);x1=Math.max(x1,a.x||0);z0=Math.min(z0,a.z||0);z1=Math.max(z1,a.z||0)});
 const Wh=Math.max(9,Math.max(-x0,x1)+5),zb=z0-3.4,zf=z1+34,zm=(zb+zf)/2,zl=zf-zb,H=4.4;
 box(R,[0,-.3,zm],[Wh*2+1,.6,zl],sc.lantai||'#ecd9b0',0,0);
 for(let i=-Math.floor(Wh);i<=Math.floor(Wh);i++)box(R,[i*1,.004,zm],[.025,.01,zl],'#c9b58a',0,0);
 for(let z=Math.ceil(zb);z<zf;z+=1)box(R,[0,.004,z],[Wh*2,.01,.025],'#c9b58a',0,0);
 // walls: back, left, right
 const wc=sc.dinding||'#fff1cf',bc=sc.dinding_bawah||'#6fc79b';
 box(R,[0,H/2,zb-.15],[Wh*2+1,H,.3],wc,0,0);box(R,[0,.65,zb+.005],[Wh*2,1.3,.02],bc,0,0);box(R,[0,1.32,zb+.01],[Wh*2,.06,.03],'#fbf7ea',0,0);
 for(const q of[-1,1]){box(R,[q*(Wh+.15),H/2,zm],[.3,H,zl],wc,0,0);box(R,[q*(Wh-.005),.65,zm],[.02,1.3,zl],bc,0,0)}
 box(R,[0,H+.15,zm],[Wh*2+1,.3,zl],'#ffe6bd',0,0);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const lx=-Wh*.6+i*Wh*.4,lz=zb+3+j*((zf-zb-6)/3.4);box(R,[lx,H-.03,lz],[.22,.06,1.8],'#fffef4',.02,0)}
 // back wall decor
 const win=(x,y,w,h)=>{box(R,[x,y,zb+.03],[w+.24,h+.24,.06],'#f6f2e6',.02,.01);box(R,[x,y,zb+.07],[w,h,.03],'#a9d4f0',0,0);box(R,[x,y,zb+.1],[.06,h,.03],'#f6f2e6',0,0);box(R,[x,y,zb+.1],[w,.06,.03],'#f6f2e6',0,0);box(R,[x,y-h/2-.15,zb+.15],[w+.4,.07,.2],'#e7dfcc',.02,.006);box(R,[x-w*.42,y,zb+.16],[w*.2,h+.1,.07],'#e8a43a',.03,.008);box(R,[x+w*.42,y,zb+.16],[w*.2,h+.1,.07],'#e8a43a',.03,.008)};
 win(-4.7,2.6,2.8,2.1);win(-1.4,2.6,2.8,2.1);
 box(R,[2.2,2.6,zb+.05],[3.0,1.9,.07],'#c79a5e',.04,.012);box(R,[2.2,2.6,zb+.09],[2.76,1.66,.03],'#d9b27a',0,0);
 const PC=['#e8527a','#3a78c9','#e8b838','#3aa66a','#fbfbf4','#8a5ac9'];for(let i=0;i<9;i++)box(R,[1.3+(i%3)*.9+H1(i)*.1,3.15-Math.floor(i/3)*.62+H1(i+4)*.06,zb+.12],[.6,.46,.03],PC[i%6],0,.005);
 box(R,[4.6,1.95,zb+.04],[1.9,2.4,.06],'#cfe0d2',.03,.01);box(R,[4.6,2.4,zb+.08],[1.6,1.2,.02],'#5fa0d8',0,0);box(R,[4.6,1.4,zb+.08],[1.6,.9,.02],'#e6d9a8',0,0);
 {const cx=4.6,cy=3.65,cr=1.3;box(R,[cx,cy,zb+.07],[cr,cr,.09],'#fbfbf4',.65,.015);const a1=t/60*Math.PI*2,a2=t/720*Math.PI*2;for(const[ang,len,w]of[[a1,.5,.045],[a2,.34,.07]])limb([cx,cy,zb+.14],[cx+Math.sin(ang)*len,cy+Math.cos(ang)*len,zb+.14],w,'#23232a');box(R,[cx,cy,zb+.15],[.1,.1,.05],'#23232a',.05,0)}
 box(R,[-7.6,1.3,zb+.5],[2.6,2.6,.9],'#a6784a',.04,.012);box(R,[-7.6,1.9,zb+.96],[2.3,1.2,.04],'#5a3f26',.01,0);for(let i=0;i<7;i++)box(R,[-8.5+i*.3,.55,zb+.98],[.26,.55,.05],BUKU[i%5],.015,.005);box(R,[-7.6,1.3,zb+.96],[.04,2.6,.04],'#6b4a2a',0,0);
 box(R,[-5.9,.5,zb+.6],[.8,1.0,.8],'#e4a07a',.14,.012);box(R,[-5.9,1.6,zb+.6],[1.1,1.3,1.1],'#4f9a52',.4,.012);
 // side walls: door (left) and windows (right)
 box(R,[-Wh+.03,1.2,zb+5],[.06,2.4,1.2],'#a6784a',.02,.01);box(R,[-Wh+.07,1.2,zb+5.4],[.03,.06,.06],'#d8d8d8',.02,0);
 for(let i=0;i<3;i++){const z=zb+3+i*4.2;box(R,[Wh-.03,2.55,z],[.06,1.7,2.1],'#a9d4f0',0,0);box(R,[Wh-.06,2.55,z],[.03,.07,2.1],'#f6f2e6',0,0);box(R,[Wh-.06,2.55,z],[.03,1.7,.07],'#f6f2e6',0,0)}
 LIST.forEach(d=>d.nocast=1)}

// ---------- subtitle ----------
function wrapText(s,maxW){const words=s.split(' '),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(out.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);return lines}
function subtitle(sc,t){const l=(sc.dialog||[]).find(l=>t>=l.mulai&&t<l.selesai);if(!l)return;out.save();out.translate(W/2,1540);out.textAlign='center';out.textBaseline='middle';out.lineJoin='round';
 let size=104;out.font=size+'px Os';let ls=wrapText(l.teks,W-140);while(ls.length>2){size-=6;out.font=size+'px Os';ls=wrapText(l.teks,W-140)}
 if(l.nama){out.font='38px Os';const bw=out.measureText(l.nama).width+38;out.fillStyle=l.warna||'#ffa23e';out.beginPath();out.roundRect(-bw/2,-108,bw,54,9);out.fill();out.fillStyle='#14121c';out.fillText(l.nama,0,-80)}
 out.font=size+'px Os';out.strokeStyle='#17131a';out.lineWidth=14;out.fillStyle='#fff';ls.forEach((s,i)=>{out.strokeText(s,0,12+i*(size+14));out.fillText(s,0,12+i*(size+14))});out.restore()}

// ---------- actors ----------
function actorSize(a){if(a._sz)return a._sz;let sz=1;if(a.kendaraan){const k=a.kendaraan;sz=BESAR[k]?BESAR[k].sz:(k==='speda'?1.3:1.3)}return a._sz=sz}
const GAYA={lari:{T:.66,swing:1.15,pantul:2.4,angkat:2.5,putar:1.2,goyang:1,condong:0,D:.4,bobOff:.45,lari:1,kepala:.2},santai:{T:1.35,swing:.8,pantul:.8,angkat:.9,putar:.8,goyang:1.2,condong:0},riang:{T:1.05,swing:1.3,pantul:1.5,angkat:1.2,putar:1.1,goyang:1,condong:.02},gagah:{T:1.2,swing:1.2,pantul:.9,angkat:1,putar:1.3,goyang:.7,condong:-.03},buru_buru:{T:.85,swing:1.5,pantul:1.1,angkat:1.1,putar:1,goyang:.8,condong:.1},loyo:{T:1.5,swing:.5,pantul:.7,angkat:.6,putar:.6,goyang:1,condong:.12}},GAYA_URUT=['santai','riang','gagah','buru_buru','loyo'];
function drawActor(a,t,sc,speed){const tl0=t-sc.start;
 if(a.ke){const dx=a.ke[0]-a.x,dz=a.ke[1]-(a.z||0),D=Math.hypot(dx,dz),m0=(a.waktu_gerak||[0])[0],m1=a.waktu_gerak?a.waktu_gerak[1]:Math.min(sc.durasi-.2,m0+D/.8+.4),len=m1-m0,r=Math.min(.45,len/3),vm=D/(len-r),x=Math.min(len,Math.max(0,tl0-m0));
  const pos=x<r?vm*x*x/(2*r):x>len-r?D-vm*(len-x)*(len-x)/(2*r):vm*(x-r/2),v=x<r?vm*x/r:x>len-r?vm*(len-x)/r:vm,u=pos/D,amp=Math.min(1,v/.45),C=1.15,T=C/Math.max(v,.2);V=C/T;speed=V;
  const arah=Math.atan2(dx,dz),akhir=a.arah_akhir??arah,w=Math.min(1,Math.max(0,(tl0-m1)/.5));let d=akhir-arah;d=Math.atan2(Math.sin(d),Math.cos(d));
  a=Object.assign({},a,{x:a.x+dx*u,z:(a.z||0)+dz*u,aksi:amp>.02?'jalan':'diam',arah:arah+d*w*w*(3-2*w),langkah:amp>.02?{T,ph:pos/C-t/T+.3,amp,swing:.65*amp,pantul:.6*amp,putar:.45*amp,goyang:.4*amp,D:.6}:null})}const s0=LIST.length,pos=[a.x||0,0,a.z||0];const moving=a.aksi!=='diam',berlari=a.aksi==='lari';const kd=a.kendaraan;
 const seedPh=H1((a.x||0)*7+3);
 if(kd&&BESAR[kd]){const B=BESAR[kd];B.f(a.warna||WARNA_KENDARAAN[kd],moving?t*speed/B.r:0,a.warna2);moveItems(s0,mul(tr(pos[0],.012*Math.sin(t*23+pos[0])*(moving?1:0),pos[2]),mul(ry(a.arah||0),mul(rz(.006*Math.sin(t*1.7+pos[0])*(moving?1:0)),rx(.008*Math.sin(t*5.3)*(moving?1:0))))));return}
 const ch=Object.assign({},CFG.chars[a.nama]||CFG.chars[Object.keys(CFG.chars)[0]]);
 for(const k of['top','pants','shoes'])if(a[k])ch[k]=a[k];
 const emo=a.emosi||'netral',tt=t+seedPh*3;
 ch.gendong=a.gendong;const L=(sc.dialog||[]).find(l=>tl0>=l.mulai&&tl0<l.selesai);if(L&&L.aktor===a.nama){a=Object.assign({},a);if(L.emo)a.emosi=L.emo;if(L.gaya)a.gaya=L.gaya}const st={yaw:(a.lihat||0)*.6+.08*Math.sin(t*1.7+seedPh*6),roll:0,nod:.04,happy:emo==='senang',blink:(tt%2.6)<.13,open:emo==='tawa'||emo==='kaget'||(!!L&&L.aktor===a.nama&&Math.sin(t*17)>-.1),look:a.lihat||0};
 ch.muddy=sc.cuaca==='hujan'&&sc.lokasi!=='studio'&&sc.lokasi!=='kota'&&sc.lokasi!=='kelas';
 if(kd&&KENDARAAN[kd]||kd==='speda'){
  const tp=KENDARAAN[kd];ch.walk=false;ch.umb=null;ch.x=0;if(tp){if(a.helm!==false&&!ch.helm&&ch.hair!=='hijab')ch.helm=a.helm_warna||'#d9382f';ch.ride=rideCfg(tp);scooter(tp,moving?t*speed/MOTOR_R[tp]:0,a.warna_kendaraan)}
  else{ch.ride=bikeRide(moving?t:0);speda(a.warna||WARNA_KENDARAAN.speda,moving?t:0,a.keranjang?'keranjang':null)}
  if(a.helm_warna&&tp)ch.helm=a.helm_warna;
  person(ch,t,st);moveItems(s0,mul(tr(pos[0],.014*Math.sin(t*27)*(moving?1:0),pos[2]),mul(ry(a.arah||0),mul(rz(.02*Math.sin(t*1.5+pos[0])*(moving?1:0)),rx(.012*Math.sin(t*6.1)*(moving?1:0))))));return}
 if(a.aksi==='duduk'){duduk(a,ch,pos,t,st,seedPh,s0);return}
 // pedestrian
 ch.walk=moving;ch.x=0;
 ch.D=ch.bobOff=ch.kepala=undefined;
 {const ni=Math.max(0,Object.keys(CFG.chars).indexOf(a.nama)),gn=berlari?'lari':(a.gaya||ch.gaya||GAYA_URUT[ni%5]),g=GAYA[gn]||GAYA.santai;
  if(!berlari&&(a.serentak||ch.serentak)){ch.ph=0;ch.T=1.2;ch.lari=0}else{Object.assign(ch,g);ch.lari=berlari?1:0;if(berlari){ch.T=.6+.12*H1(ni*5.3+2);ch.condong=.03*H1(ni*2.1);ch.tutup=!!a.tutup_kepala}else{ch.tutup=false}ch.ph=a.fase!==undefined?a.fase:H1(ni*3.7+1+(a.x||0)*.13)}}
 if(a.payung===true)ch.umb=ch.umb||CAST.GALIH.umb;else if(a.payung===false)ch.umb=null;else ch.umb=(sc.cuaca==='hujan'&&moving&&!berlari)?(ch.umb||CAST.GALIH.umb):null;
 if(typeof a.payung==='string'){ch.umb=[a.payung,shade(a.payung,.85),shade(a.payung,.6)]}
 ch.item=a.barang||null;ch.itemColor=a.warna_barang||ch.itemColor;if(a.helm_warna)ch.helm=a.helm_warna;
 if(a.gemetar)pos[0]+=.025*Math.sin(t*41);if(a.tanah){ch.walk=false;ch.duduk={lean:a.lean??.18};ch.ride={oy:-.62,oz:-.05,fy:.1,fz:.75,hx:.3,hy:.62,hz:.45}}
 if(a.gendong){st.nod=.34}if(a.langkah)Object.assign(ch,a.langkah);ch.wajah=Object.assign({},ch.wajah,{emo:a.emosi||'netral',luka:a.luka});if(a.kasur){ch.walk=false;ch.duduk={lean:.08};ch.ride={oy:0,oz:-.05,fy:.02,fz:.6,hx:.3,hy:1.05,hz:.4}}if(a.emosi==='sedih'||a.emosi==='menangis')st.nod+=.14;{const sw=.05*Math.sin(t*5),G={tunjuk:[null,[.42,1.85+sw,.95]],dagu:[null,[.08,1.72+sw*.4,.52]],jidat:[null,[.08,2.34,.5]],garuk:[null,[.55,2.5+sw*2,.12]],pinggang:[[-.45,1.05,.08],[.45,1.05,.08]],bahu:[[-.85,1.55,.35],[.85,1.55,.35]],pegang:[null,[.36,1.55,.66]],makan:[null,[.18,1.62+Math.max(0,Math.sin(t*5))*.28,.55]],rekam:[[-.2,1.75,.75],[.2,1.75,.75]]}[a.gaya];ch.gL=G&&G[0]||undefined;ch.gR=G&&G[1]||undefined}
 const n1=LIST.length;person(ch,t,st);if(a.bawa){const sw=.05*Math.sin(t*5);let p=a.gaya==='makan'?[.18,1.62+Math.max(0,Math.sin(t*5))*.28,.66]:a.gaya==='rekam'?[0,1.8,.86]:a.gaya==='tunjuk'?[.42,1.85+sw,1.06]:a.gaya==='dagu'?[.08,1.72,.66]:a.gaya==='pegang'?[.36,1.55,.78]:[.5,1.0,.22];PROP[a.bawa](p,t)}
 if(a.topi)box(I(),[0,2.47,-.02],[.68,.24,.66],'#0e0e10',.07,.012);if(a.baring)moveItems(s0,mul(tr(0,.35,1.3),rx(-1.5708)));moveItems(s0,mul(tr(pos[0],a.y??0,pos[2]),ry(a.arah||0)));
 if(moving&&(ch.umb||sc.cuaca==='hujan'))PX.push({x:pos[0],T:ch.T||1.2,ph:ch.ph||0,z:pos[2]});if(ch.umb&&moving)UXS.push(pos[0])}

// ---------- sitting at a school desk ----------
const KURSI=['#ff8a3d','#3d8cf0','#38c07a','#f5b820','#e8504a'],BUKU=['#e8453f','#3d8cf0','#38c07a','#f5b820','#9a62e0'];
function bangku(a,ch,sd){const R=I(),mj=a.meja||'#e8b878',ks=a.kursi||KURSI[Math.floor(sd*97)%5],lg='#7d848f',K=(CFG.skala_properti||1.5);
 box(R,[0,.41,-.05],[.62,.08,.6],ks,.04,.01);box(R,[0,.8,-.36],[.6,.54,.07],ks,.04,.01);
 for(const x of[-.25,.25])for(const z of[-.29,.19])box(R,[x,.19,z],[.06,.38,.06],lg,.02,0);
 box(R,[0,.735,.74],[1.62,.08,1.0],mj,.035,.01);box(R,[0,.69,.74],[1.54,.03,.94],shade(mj,.75),0,0);
 for(const x of[-.74,.74])for(const z of[.3,1.18])box(R,[x,.36,z],[.07,.72,.07],lg,.025,0);
 box(R,[0,.5,1.18],[1.44,.32,.04],shade(mj,.8),.015,.008);
 const pk=ch.pack||'#3f5660';box(R,[0,.98,-.52],[.58,.64,.22],pk,.09,.012);box(R,[0,.88,-.65],[.42,.28,.07],shade(pk,.8),.04,.008);box(R,[0,1.24,-.52],[.3,.06,.06],shade(pk,.7),.02,.006);
 const bk=BUKU[Math.floor(sd*13)%5],bz=.56;
 box(R,[.06,.795,bz],[.3*K+.1,.04,.22*K+.1],bk,.015,.007);box(R,[.08,.82,bz],[.3*K+.05,.02,.22*K],'#fbf8ee',.005,0);box(R,[.08,.835,bz],[.012,.01,.22*K],'#9aa3ad',0,0);
 box(R,[.55,.82,bz-.02],[.045*K,.045*K,.2*K],'#e8b838',.02,.006);box(R,[.55,.82,bz-.02-.11*K],[.045*K,.045*K,.04*K],'#e8527a',.015,.004);
 box(R,[-.55,.84,.98],[.3*K,.1*K,.12*K],BUKU[Math.floor(sd*29)%5],.04,.008)}
function duduk(a,ch,pos,t,st,seedPh,s0){
 const sd=H1(pos[0]*3.1+pos[2]*1.7+9),kg=a.kegiatan||['menulis','dengar','ngobrol','menulis'][Math.floor(sd*4)];
 ch.walk=false;ch.umb=null;ch.x=0;ch.item=null;ch.muddy=false;ch.helm=null;
 const r={oy:-.3,oz:-.05,fy:.3,fz:.5,hx:.34,hy:1.09,hz:.42};let lean=.12;
 if(kg==='menulis'){r.hz+=.03*Math.sin(t*4.6+sd*6);r.hx+=.02*Math.sin(t*2.3+sd*5);st.nod=.3;lean=.2;st.look=0;st.yaw=.04*Math.sin(t*.8+sd*5)}
 else if(kg==='ngobrol'){const d=a.lihat||(sd>.5?1:-1);st.yaw=d*.7+.05*Math.sin(t*2+sd*7);st.look=d;st.open=Math.sin(t*7+sd*9)>.35;st.happy=true;ch.duduk={lean:.06};
  lean=.06;st.nod=.02}
 else if(kg==='angkat_tangan'){r.hyR=2.05;r.hxR=.44+.04*Math.sin(t*5+sd);r.hzR=.1;lean=.02;st.nod=-.05;st.happy=true}
 else if(kg==='tidur'){lean=.5;st.nod=.5;st.blink=true;r.hz=.3}
 else{st.nod=.05;st.yaw=.06*Math.sin(t*.7+sd*5)}
 ch.duduk={lean};ch.ride=r;
 bangku(a,ch,sd);person(ch,t,st);
 moveItems(s0,mul(tr(pos[0],0,pos[2]),ry(a.arah||0)))}

// ---------- camera ----------
function subjects(sc){return sc.aktor||[]}
function focusPoint(sc,k){const ak=subjects(sc),f=sc.kamera&&sc.kamera.fokus;let list=ak;if(f&&f!=='semua'){const m=ak.filter(a=>a.nama===f||a.kendaraan===f);if(m.length)list=m}
 let x=0,z=0,sz=1;list.forEach(a=>{x+=a.x||0;z+=a.z||0;sz=Math.max(sz,actorSize(a))});const n=Math.max(1,list.length);
 let dy=0;if(list.length&&list.every(a=>a.aksi==='duduk'))dy=-.3;let spread=0;list.forEach(a=>{spread=Math.max(spread,Math.abs((a.x||0)-x/n))});return{x:x/n,z:z/n,sz,spread,dy}}
function camera(sc,tl){const K=Object.assign({tipe:'depan',dorong:'tetap'},sc.kamera||{}),fp=focusPoint(sc),k0=Math.min(1,tl/Math.max(.01,sc.durasi)),k=k0*k0*(3-2*k0);
 const base=(K.jarak||9.5)*Math.max(1,fp.sz*.95)+fp.spread*(K.tebar!==undefined?K.tebar:3.6);const h=(K.tinggi!==undefined?K.tinggi:1.4)*Math.max(1,fp.sz*.55);
 const dz=K.dorong==='masuk'?lerp(1.18,.84,k):K.dorong==='keluar'?lerp(.84,1.18,k):1,D=base*dz;let e,c=[fp.x,K.sasaran!==undefined?K.sasaran:h,fp.z],fv=K.fov||30;
 const t=K.tipe;
 if(t==='bebas'){const m=lerp(1,K.zoom||.9,k);const g=K.geser||[0,0,0],cc=K.c.map((v,i)=>v+g[i]*k),ee=K.e.map((v,i)=>v+g[i]*k).map((v,i)=>cc[i]+(v-cc[i])*m);return{e:[ee[0]+.02*Math.sin(tl*1.3),ee[1]+.02*Math.sin(tl*.9),ee[2]],c:cc,fv:K.fov||30}}
 if(t==='depan'){e=[fp.x+D*(K.geser!==undefined?K.geser:.35),h*.8+.4,fp.z+D]}
 else if(t==='depan_rendah'){e=[fp.x+D*.25,h*.35,fp.z+D]}
 else if(t==='samping'){e=[fp.x+D,h*.9,fp.z+D*.12]}
 else if(t==='samping_depan'){e=[fp.x+D*.8,h*.7,fp.z+D*.65]}
 else if(t==='belakang'){e=[fp.x+D*.2,h*.9,fp.z-D];c=[fp.x,h,fp.z+2]}
 else if(t==='orbit'){const a=lerp(K.dari??2.4,K.ke??.5,k);e=[fp.x+Math.sin(a)*D,h*.9+.3,fp.z+Math.cos(a)*D]}
 else if(t==='dekat'){e=[fp.x+D*.16,2.35+fp.dy,fp.z+D*.5];c=[fp.x,2.2+fp.dy,fp.z];fv=K.fov||24}
 else if(t==='atas'){e=[fp.x+D*.3,h*3.5+3,fp.z+D*.7]}
 else e=[fp.x+D*.3,h+1,fp.z+D];
 if(K.getar!==false){const sh=sc.cuaca==='hujan'?.0:.0;e=[e[0]+.05*Math.sin(tl*.9)+.02*Math.sin(tl*2.3)+sh,e[1]+.04*Math.sin(tl*1.1)+.012*Math.sin(tl*3.1),e[2]+.04*Math.sin(tl*.7)];c=[c[0]+.03*Math.sin(tl*1.3),c[1]+.02*Math.sin(tl*.8),c[2]]}
 return{e,c,fv}}

// Hide tall world props (trees, poles, fences, huts) that stand between the camera and any actor.
function cullProps(e,list){const pts=list.map(a=>[a.x||0,a.z||0]);if(!pts.length)pts.push([0,0]);
 LIST=LIST.filter(d=>{if(d.M[13]<.25)return true;const px=d.M[12],pz=d.M[14];
  for(const[ax,az]of pts){const dx=ax-e[0],dz=az-e[2],L2=dx*dx+dz*dz;if(L2<1)continue;const u=((px-e[0])*dx+(pz-e[2])*dz)/L2;if(u<-.05||u>1.03)continue;
   if(Math.hypot(px-(e[0]+dx*u),pz-(e[2]+dz*u))<2.8)return false}return true})}
// ---------- frame ----------
function sceneAt(g){return CFG.adegan.find(a=>g<a.start+a.durasi)||CFG.adegan[CFG.adegan.length-1]}
function hasMoving(sc){return subjects(sc).some(a=>a.kendaraan&&a.aksi!=='diam')}
let _pc=null;function postCanvas(){if(!_pc){_pc=document.createElement('canvas');_pc.width=W;_pc.height=H}return _pc}
function render(f){const g=f/CFG.fps,sc=sceneAt(g),tl=Math.min(g-sc.start,sc.durasi),t=g;
 const loc=sc.lokasi||'sawah',hujan=sc.cuaca==='hujan'&&loc!=='kelas';
 const veh=hasMoving(sc),walkers=subjects(sc).some(a=>!a.kendaraan&&a.aksi!=='diam');
 let speed=sc.kecepatan;if(speed===undefined){const ks=subjects(sc).filter(a=>a.kendaraan&&a.aksi!=='diam').map(a=>a.kendaraan==='speda'?4:KENDARAAN[a.kendaraan]?10:BESAR[a.kendaraan].v);speed=ks.length?Math.min(...ks):(subjects(sc).some(a=>a.aksi==='lari')?3.4:.8)}
 if(loc==='studio'||loc==='kelas')speed=0;V=speed;
 const cam=camera(sc,tl);eye=cam.e;VP=mul(persp(cam.fv*Math.PI/180,W/H,.1,160),look(cam.e,cam.c));
 LIST=[];PX=[];UXS=[];window.NOFOG=loc==='kelas';window.WARM=loc==='kelas'?1:(sc.waktu==='sore'?.6:0);
 if(loc==='studio')studioFloor(sc);else if(loc==='kota')kota(t,sc);else if(loc==='kelas')kelas(t,sc);else if(loc==='ranu')ranu(t,sc);else if(loc==='tenda')tendaDalam();else if(loc==='air'){}else if(LOK[loc])LOK[loc](t,sc,tl);else world(t);
 LIST.forEach(d=>d.bg=1);if(loc==='sawah'||loc==='kota')cullProps(cam.e,subjects(sc));
 subjects(sc).forEach(a=>{const n0=LIST.length;drawActor(a,t,sc,speed);if(a.lebar){const p=[a.x||0,0,a.z||0];moveItems(n0,mul(tr(p[0],0,p[2]),mul([a.lebar,0,0,0,0,1,0,0,0,0,a.lebar,0,0,0,0,1],tr(-p[0],0,-p[2]))))}if(a.skala){const p=[a.x||0,0,a.z||0];moveItems(n0,mul(tr(p[0],0,p[2]),mul([a.skala,0,0,0,0,a.skala,0,0,0,0,a.skala,0,0,0,0,1],tr(-p[0],0,-p[2]))))}});if(FG[loc])FG[loc](t,sc,tl);
 shadowPass();
 out.save();out.clearRect(0,0,W,H);skyFill(sc);clouds(t,sc);
 flush(1);out.filter=sc.dof?`blur(${sc.dof}px)`:'none';out.drawImage(gc,0,0,W,H);out.filter='none';afterBg(t,sc,tl);
 const sawahRain=hujan&&loc==='sawah';
 if(sawahRain){puddles(t);if(PX.length)splashes(t,0)}
 if(hujan)rain(t,280,45,2100,2,.3,10);
 flush(0);out.drawImage(gc,0,0,W,H);
 if(sawahRain&&PX.length)splashes(t,1);if(hujan&&UXS.length)drips(t);
 if(hujan){rain(t,130,95,2900,3.5,.45,500);out.filter='blur(3px)';rain(t,26,230,4200,7,.3,900);out.filter='none'}
 if(sc.petir){for(const pt of sc.petir){const fl=Math.max(0,1-Math.abs(tl-pt)*14)+.6*Math.max(0,1-Math.abs(tl-pt-.17)*18);if(fl>0){out.fillStyle=`rgba(225,235,255,${.3*fl})`;out.fillRect(0,0,W,H)}}}
 if((sc.waktu||'siang')==='malam'){out.fillStyle='rgba(10,18,60,.42)';out.fillRect(0,0,W,H)}
 if(sc.waktu==='sore'){out.fillStyle='rgba(255,140,60,.14)';out.fillRect(0,0,W,H)}
 if(sc.waktu==='pagi'){out.fillStyle='rgba(255,220,170,.08)';out.fillRect(0,0,W,H)}
 const v=out.createRadialGradient(540,960,520,540,960,1250);v.addColorStop(0,'rgba(10,20,40,0)');v.addColorStop(1,`rgba(10,20,40,${hujan?.55:loc==='kelas'?.2:.38})`);out.fillStyle=v;out.fillRect(0,0,W,H);
 if(CFG.sinematik!==false&&sc.sinematik!==false){out.fillStyle='#000';out.fillRect(0,0,W,120);out.fillRect(0,H-120,W,120)}
  // ultra grade: bloom + gentle contrast/saturation
 if(CFG.ultra!==false){const tmp=postCanvas(),tc=tmp.getContext('2d'),cv=document.getElementById('out');tc.clearRect(0,0,W,H);tc.filter='brightness(1.1) contrast(1.4)';tc.drawImage(cv,0,0);tc.filter='none';out.save();out.globalCompositeOperation='screen';out.globalAlpha=.2;out.filter='blur(24px)';out.drawImage(tmp,0,0);out.restore()}
 // fades
 const fi=CFG.fade_in!==undefined?CFG.fade_in:0,fo=CFG.fade_out!==undefined?CFG.fade_out:.5;
 if(g<fi){out.fillStyle=`rgba(0,0,0,${1-g/fi})`;out.fillRect(0,0,W,H)}
 if(g>CFG.total-fo){out.fillStyle=`rgba(0,0,0,${(g-(CFG.total-fo))/fo})`;out.fillRect(0,0,W,H)}
 overlay(t,sc,tl);subtitle(sc,tl);out.font='bold 38px Os,sans-serif';out.textAlign='left';out.fillStyle='rgba(255,255,255,.6)';out.restore();
 return document.getElementById('out').toDataURL('image/jpeg',.97)}

// ---------- studio portraits (used by katalog.py) ----------
function studio(o){const t=o.t||0;eye=o.e;VP=mul(persp((o.fv||24)*Math.PI/180,W/H,.1,160),look(o.e,o.c));LIST=[];PX=[];UXS=[];V=0;
 const R=I();box(R,[0,-.3,0],[160,.6,160],o.floor||'#c9c2b5',0,0);LIST.forEach(d=>d.bg=1);
 for(const n of o.cast){const s0=LIST.length;
  if(n.veh&&BESAR[n.veh]){BESAR[n.veh].f(n.warna||WARNA_KENDARAAN[n.veh],0,n.warna2);moveItems(s0,mul(tr(n.x||0,0,n.z||0),ry(n.rot||0)));continue}
  const c=Object.assign({},CAST[n.name]||CAST.GALIH,n.over||{});if(n.wajah)c.wajah=Object.assign({},FACE_PRESET[n.wajah]||{});c.wajah=Object.assign({},c.wajah||{});c.wajah.girl=c.girl?1:0;c.x=0;c.walk=false;c.muddy=false;if(!n.payung)c.umb=null;
  const st={yaw:n.yaw??.3,roll:0,nod:0,happy:!!n.happy,blink:false,open:!!n.open,look:0};
  if(n.veh==='speda'){speda(n.warna||'#f0c030',t,n.keranjang?'keranjang':null);c.ride=bikeRide(t);c.umb=null}
  else if(n.veh&&KENDARAAN[n.veh]){scooter(KENDARAAN[n.veh],0,n.warna_kendaraan);c.ride=rideCfg(KENDARAAN[n.veh]);c.umb=null;if(n.helm)c.helm=n.helm}
  if(n.barang){c.item=n.barang;c.itemColor=n.warna_barang}
  person(c,t,st);moveItems(s0,mul(tr(n.x||0,0,n.z||0),ry(n.rot||0)))}
 shadowPass();out.save();out.clearRect(0,0,W,H);const gg=out.createLinearGradient(0,0,0,1920);gg.addColorStop(0,o.top||'#dfe6ee');gg.addColorStop(.55,o.mid||'#c7d2de');gg.addColorStop(1,o.bot||'#b2bfcc');out.fillStyle=gg;out.fillRect(0,0,W,H);
 flush(1);out.drawImage(gc,0,0,W,H);flush(0);out.drawImage(gc,0,0,W,H);out.restore();return document.getElementById('out').toDataURL('image/jpeg',.97)}
window.setup=setup;window.render=render;window.studio=studio;window.OR={CAST,HAIR6,GIRL_H,BOY_H,FACE_PRESET,HOLD:Object.keys(HOLD)};

function ranu(t,sc){const R=I();
 box(R,[0,-.3,12],[70,.6,29],'#5d6f46',0,0);box(R,[0,-.34,-2.6],[70,.6,2],'#8a785a',0,0);
 box(R,[0,-.42,-33],[90,.6,60],sc.waktu==='malam'?'#1c3450':'#3f7f96',0,0);
 for(let i=0;i<40;i++){box(R,[(H1(i)*30-15)+.3*Math.sin(t*.6+i),-.11,-5-H1(i+9)*30],[.8+H1(i+2)*1.6,.01,.06],'#8fb8c8',0,0)}
 for(const[mx,mh,mw,mz,c]of[[-17,9,24,-56,'#38543f'],[16,11,28,-58,'#41604c'],[1,16,30,-70,'#566b78']])for(let k=0;k<22;k++)box(R,[mx+(H1(k+mw)-.5)*.6,mh*k/22,mz],[mw*(1-k/23),mh/22+.06,2],c,.05,0);
 for(let i=0;i<26;i++){const q=i%2?1:-1,x=q*(6+H1(i*3)*9),z=-1+H1(i*7)*9-(i%5),h=2+H1(i)*2.2;limb([x,0,z],[x,h*.4,z],.22,'#4a3628');for(let k=0;k<4;k++)box(R,[x,h*.4+k*h*.2,z],[1.5-k*.33,h*.22,1.5-k*.33],'#2f5238',.25,.01)}
 for(let i=0;i<70;i++)box(R,[H1(i+40)*14-7,.08,H1(i+80)*9-2],[.05,.18,.05],'#7f9a52',0,0);
 if(sc.tenda!==false)for(const[x,c]of[[-2.9,'#d9672f'],[3,'#2f7a8c']]){for(const k of[-1,1])box(mul(tr(x+k*.62,.75,-2.4),rz(-k*.86)),[0,0,0],[1.95,.09,2.2],c,.03,.012);box(R,[x,.5,-3.45],[1.3,1,.06],shade(c,.6),.3,0);box(R,[x,.45,-1.3],[.7,.9,.05],'#1b1a22',.25,0)}
 if(sc.jaket){const y=-.08+.02*Math.sin(t*1.4);box(R,[0,y,-5.2],[1.1,.14,.85],'#c8452f',.06,.01);for(const k of[-1,1])limb([k*.45,y,-5.3],[k*1.05,y,-4.9],.2,'#c8452f')}
 if(sc.api){const fx=sc.api[0],fz=sc.api[1];for(let i=0;i<8;i++){const a=i*.785;box(R,[fx+.45*Math.cos(a),.08,fz+.45*Math.sin(a)],[.22,.16,.22],'#77746e',.07,.008)}
  limb([fx-.35,.08,fz-.2],[fx+.35,.2,fz+.2],.12,'#4a3022');limb([fx+.35,.08,fz-.2],[fx-.35,.2,fz+.2],.12,'#4a3022');
  for(let i=0;i<6;i++){const h=.25+.22*Math.abs(Math.sin(t*9+i*2.1)),w=.2-i*.015;box(R,[fx+(H1(i)-.5)*.35,.2+h/2,fz+(H1(i+6)-.5)*.3],[w,h,w],i%2?'#ffd23f':'#ff7a1f',.08,0)}}}
function tendaDalam(){const R=I();box(R,[0,-.3,0],[14,.6,14],'#3d4a52',0,0);
 for(const k of[-1,1])box(mul(tr(k*2.5,1.9,-.5),rz(k*.5)),[0,0,0],[.15,4.6,9],'#a9552c',.03,0);box(R,[0,2,-3.6],[8,5,.2],'#8c4524',0,0);
 box(R,[0,1.6,-3.45],[.07,3.4,.05],'#d8d2c4',0,0);box(R,[0,.07,.1],[1.5,.14,3.4],'#2f6f62',.07,.01);box(R,[-1.7,.35,-2],[.9,.7,.6],'#3f4b66',.2,.01)}
function afterBg(t,sc,tl){if(!sc.kabut)return;out.save();out.filter='blur(40px)';for(let i=0;i<16;i++){const a=sc.kabut*(.16+.14*H1(i+2));out.fillStyle=`rgba(190,205,220,${a})`;out.beginPath();out.ellipse((H1(i)*1500+t*(12+H1(i+1)*22))%1600-260,620+H1(i+5)*520,330,75,0,0,7);out.fill()}out.restore()}
function overlay(t,sc,tl){
 if(sc.gelapMalam){out.fillStyle=`rgba(8,14,45,${sc.gelapMalam})`;out.fillRect(0,0,W,H)}
 if(sc.api){const g=out.createRadialGradient(540,1250,30,540,1250,800);g.addColorStop(0,`rgba(255,140,40,${.2+.05*Math.sin(t*11)})`);g.addColorStop(1,'rgba(255,140,40,0)');out.save();out.globalCompositeOperation='screen';out.fillStyle=g;out.fillRect(0,0,W,H);out.restore()}
 if(sc.lokasi==='air'){out.fillStyle='rgba(8,45,95,.55)';out.fillRect(0,0,W,H);for(let i=0;i<60;i++){const y=1950-((t*(120+H1(i)*260)+H1(i+3)*2000)%2000),x=H1(i+7)*1080+18*Math.sin(t*3+i);out.strokeStyle='rgba(200,235,255,.6)';out.lineWidth=3;out.beginPath();out.arc(x,y,4+H1(i+11)*16,0,7);out.stroke()}}
 if(sc.gelap){out.fillStyle=`rgba(0,0,0,${Math.min(1,sc.gelap*(tl/sc.durasi+.5))})`;out.fillRect(0,0,W,H)}
 if(sc.hitam){out.fillStyle='#000';out.fillRect(0,0,W,H)}
 for(const x of sc.teks||[]){if(tl<x.mulai||tl>=x.selesai)continue;out.save();out.globalAlpha=Math.min(1,(tl-x.mulai)*3);let sz=Math.round((x.besar||58)*(sc.hitam?1.2:1));out.font=`bold ${sz}px serif`;const ls=wrapText(x.teks,920);out.textAlign='center';out.textBaseline='middle';out.lineJoin='round';out.lineWidth=10;out.strokeStyle='#000';out.fillStyle=x.warna||'#fff';ls.forEach((l,i)=>{const y=(x.y||330)+i*sz*1.3;out.strokeText(l,540,y);out.fillText(l,540,y)});out.restore()}}

const LOK={},FG={};
function rumah(R,x,z,w,warna,atap){box(R,[x,1.5,z],[w,3,3],warna,.05,.01);for(const k of[-1,1])box(mul(tr(x+k*w*.25,3.55,z),rz(-k*.42)),[0,0,0],[w*.62,.18,3.6],atap,.04,.012);box(R,[x,2.9,z-.1],[w*.6,.9,2.8],warna,.05,0);box(R,[x-w*.2,.95,z+1.52],[.9,1.9,.06],'#6b4630',.05,0);box(R,[x+w*.22,1.6,z+1.52],[1.1,.9,.06],'#3f5a6e',.04,.01);box(R,[x,.12,z+2.2],[w+.3,.24,1.4],'#b9ab95',.03,0)}
function sawit(R,x,z){limb([x,0,z],[x+.2,3.6,z],.28,'#6b5138');for(let i=0;i<7;i++){const a=i*.9;limb([x+.2,3.6,z],[x+.2+1.5*Math.cos(a),3.1+.3*(i%2),z+1.2*Math.sin(a)],.16,'#3f6a3a')}}
LOK.kampung=(t,sc)=>{const R=I();box(R,[0,-.3,0],[60,.6,50],'#7c8f55',0,0);box(R,[0,-.28,1],[60,.6,8],'#b08a62',0,0);
 rumah(R,-5.2,-6,4.4,'#e9dcc0','#8a4a3a');rumah(R,.6,-7.5,4,'#cfe0d6','#6b6f78');rumah(R,6,-6,4.4,'#eecfb4','#a8553f');for(const x of[-9,-2.4,3.4,9.5])sawit(R,x,-9-H1(x+20)*2);
 if(sc.angkot){const x=3.3,z=-3;box(R,[x,1.25,z],[3.2,1.5,1.7],'#e0a62c',.2,.014);box(R,[x-.2,1.6,z+.86],[2.3,.6,.05],'#2e4a63',.05,0);for(const k of[-1,1])box(R,[x+k*1.05,.42,z+.8],[.75,.75,.35],'#22242a',.3,.01)}};
LOK.teras=(t,sc)=>{LOK.kampung(t,{});const R=I();rumah(R,0,-3.4,7,'#e9dcc0','#8a4a3a')};
function ruang(R,dinding,lantai){box(R,[0,-.3,0],[16,.6,14],lantai,0,0);box(R,[0,3,-4],[16,6,.2],dinding,0,0)}
LOK.kamar=(t,sc)=>{const R=I();box(R,[0,-.3,0],[16,.6,14],'#6d5140',0,0);box(R,[0,3,-7],[14,8,.2],'#131a3a',0,0);box(R,[1.6,4.3,-6.8],[.8,.8,.1],'#e9eef7',.4,0);for(let i=0;i<5;i++)box(R,[-4+i*2,.9,-6.6],[1.4,2.2+H1(i),.2],'#1d2a2e',.5,0)};
FG.kamar=(t,sc,tl)=>{const R=I(),W='#8d8a9c',ox=sc.jx||0;
 box(R,[ox-4,3,-2],[6,7,.25],W,0,0);box(R,[ox+4,3,-2],[6,7,.25],W,0,0);box(R,[ox,.45,-2],[2,1.1,.25],W,0,0);box(R,[ox,5.1,-2],[2,3,.25],W,0,0);
 for(const[x,y,w,h]of[[-1.05,2.3,.14,2.7],[1.05,2.3,.14,2.7],[0,3.65,2.2,.14],[0,1.0,2.3,.18]])box(R,[ox+x,y,-1.85],[w,h,.12],'#5a3d2c',.03,.01);
 const g=sc.gorden||[0,0,0,1],k=Math.min(1,Math.max(0,(tl-g[2])/(g[3]-g[2]||1))),o=g[0]+(g[1]-g[0])*k;
 for(const q of[-1,1])for(let i=0;i<4;i++){const wi=.27*(1-.72*o),x=q*(1.08-wi*(i+.5));box(R,[ox+x,2.3+(sc.angin?0:0),-1.68+(i%2)*.07+(sc.angin?.09*Math.sin(t*3+i):0)],[wi+.02,2.66,.07],i%2?'#8a3f55':'#9c4a62',.03,0)}
 if(sc.ranjang){const b=sc.ranjang;box(R,[b,.3,.1],[1.9,.6,2.9],'#4a3428',.08,.012);box(R,[b,.66,.1],[1.8,.22,2.8],'#d9d4c8',.1,.01);box(R,[b,.84,-1],[1.3,.22,.6],'#f2efe8',.1,.01)}
 if(sc.pintu){box(R,[1.9,1.6,-1.82],[1.4,3.2,.06],'#1d1612',.02,0);box(R,[1.9,3.25,-1.76],[1.6,.14,.1],'#5a3d2c',.02,0)}
 box(R,[-2.6,.5,-1.3],[.8,1,.8],'#5a3d2c',.06,.01);box(R,[-2.6,1.25,-1.3],[.3,.45,.3],sc.redup?'#8a7a5a':'#ffd98a',.1,0)};
LOK.dapur=(t,sc)=>{const R=I();ruang(R,'#6a574a','#3d322c');for(let i=0;i<14;i++)box(R,[(H1(i)-.5)*4,1+H1(i+3)*3.4,-3.85],[.4+H1(i+7),.3+H1(i+9)*.9,.05],'#0f0c0b',.15,0);
 box(R,[0,.55,-2.6],[4,1.1,1],'#3b2517',.05,.012);for(const x of[-.7,.5])box(R,[x,1.2,-2.4],[.6,.2,.6],'#111',.2,.01);box(R,[1.4,1.4,-2.6],[.5,.55,.5],'#a7a9ad',.2,.01);for(let i=0;i<9;i++)box(R,[(H1(i+30)-.5)*5,.06,(H1(i+40)-.5)*3],[.3,.12,.2],'#14100e',.03,0);
 for(let i=0;i<6;i++){const u=(t*.3+H1(i))%1;box(R,[-.7+H1(i+2)*1.4,1.4+u*3,-2.4],[.12+u*.3,.12+u*.3,.1],'#57504c',.1,0)}};
{const d=LOK.dapur;LOK.dapur=(t,sc)=>{d(t,sc);if(sc.api){const R=I();for(let i=0;i<18;i++){const h=.4+.9*Math.abs(Math.sin(t*11+i*1.7));box(R,[-1.8+H1(i)*3.6,1.2+h/2,-3.15],[.28,h,.2],i%2?'#ffd23f':'#ff6a1f',.1,0)}}}}
LOK.rs=(t,sc)=>{const R=I();ruang(R,'#8fa8ad','#6a7d82');box(R,[0,.75,-1],[3.6,.3,1.7],'#e8ecee',.1,.012);for(const x of[-1.6,1.6])box(R,[x,.35,-1],[.15,.7,1.4],'#8b949c',.03,0);box(R,[0,1.15,-1],[2.6,.55,1.2],'#f4f6f7',.25,.012);box(R,[-1.5,1.1,-1],[.6,.3,1],'#cfd8dc',.15,.01);
 box(R,[1.1,2.5,-2],[1.2,.9,.3],'#2a3440',.08,.012);for(let i=0;i<9;i++)box(R,[.65+i*.11,2.5+((i+Math.floor(t*6))%9===4?.22:0),-1.83],[.1,.05,.02],'#5cff9a',.01,0)};
LOK.kubur=(t,sc)=>{const R=I();box(R,[0,-.3,0],[60,.6,50],'#6d7a52',0,0);box(R,[0,.14,-.6],[1.2,.34,2.6],'#8a5f43',.15,.012);box(R,[0,.75,-2.05],[.16,1.1,.12],'#d8cdb8',.04,.01);for(let i=0;i<22;i++)box(R,[(H1(i)-.5)*1.2,.34,-.6+(H1(i+5)-.5)*2.3],[.1,.05,.1],i%2?'#e87d9a':'#f4efe6',.02,0);for(let i=0;i<10;i++)box(R,[-7+i*1.5,.4,-5-(i%3)],[.14,.8,.1],'#b9b0a0',.03,.01);for(const x of[-7,-3,4,8])sawit(R,x,-9)};
LOK.tahlil=(t,sc)=>{const R=I();ruang(R,'#a9855f','#6b4a38');box(R,[0,.03,-.2],[6,.06,3.6],'#3f7a62',.02,0);for(const x of[-3,3]){box(R,[x,2.6,-3.8],[1.3,1.5,.1],'#141a35',.03,.01)}box(R,[0,3.4,-3.8],[2,.9,.08],'#2f5a46',.03,.012);for(let i=0;i<7;i++)box(R,[-1.8+i*.6,.14,.7],[.34,.14,.34],'#e9e2d0',.07,.008);box(R,[0,4.3,-2],[.5,.25,.5],'#ffe2a0',.1,0)};
LOK.konter=(t,sc)=>{const R=I();ruang(R,'#d9c9a8','#8d8578');for(let i=0;i<4;i++){box(R,[0,1.8+i*.7,-3.75],[5,.08,.4],'#7a5a3c',.02,0);for(let k=0;k<11;k++)box(R,[-2.3+k*.46,2.05+i*.7,-3.75],[.24,.38,.08],['#e0533f','#3f7fc4','#f2c230','#4aa66a'][(i+k)%4],.04,0)}box(R,[0,4.8,-3.7],[4,.8,.1],'#c8362f',.05,.012)};
FG.konter=()=>{const R=I();box(R,[1.5,.6,.7],[2,1.2,.7],'#3f6f8a',.06,.012);box(R,[1.5,1.24,.7],[2.1,.1,.8],'#cfe6ee',.03,0)};
{const d=LOK.dapur;LOK.dapur=(t,sc,tl)=>{d(t,sc,tl);const R=I();box(R,[0,1.15,-2.55],[4.2,.14,1.1],'#8d8478',.03,.014);
 for(const x of[-.9,.7]){box(R,[x,1.5,-2.35],[.85,.45,.6],'#17171a',.22,.016);box(R,[x,1.76,-2.35],[.95,.09,.7],'#5c5f66',.04,.012);box(R,[x+.65,1.66,-2.35],[.5,.09,.1],'#17171a',.03,.01)}
 for(let i=0;i<4;i++){box(R,[-1.5+i,2.9,-3.6],[.08,.7,.08],'#1a1614',.02,.008);box(R,[-1.5+i,2.45,-3.6],[.42,.34,.16],'#232022',.14,.014)}
 for(const x of[-1.4,0,1.4])box(R,[x,.55,-2.05],[1.15,.85,.06],'#1f130c',.04,.014)}}

paintFace=function(M,size,happy,blink,open,look_,F){F=F||{};const c=fx,g=F.girl,e=F.emo||'netral',INK='#2a1a17';c.clearRect(0,0,512,512);c.lineCap='round';c.lineJoin='round';
 const smile=e==='senang',sad=e==='sedih'||e==='menangis',fear=e==='takut'||e==='kaget',angry=e==='marah',skep=e==='skeptis',faint=e==='pingsan',empty=e==='kosong';
 if(F.luka){for(const[x,y,rx,ry]of[[120,290,62,44],[392,135,46,58],[370,390,52,34],[150,90,70,30]]){const gr=c.createRadialGradient(x,y,4,x,y,rx);gr.addColorStop(0,'rgba(95,35,30,.75)');gr.addColorStop(1,'rgba(95,35,30,0)');c.fillStyle=gr;c.beginPath();c.ellipse(x,y,rx,ry,.4,0,7);c.fill()}}
 for(const q of[-1,1]){const x=256+q*106,y=220;
  let inY=132,outY=136;if(sad){inY=106;outY=148}if(fear){inY=84;outY=118}if(angry){inY=166;outY=112}if(skep){inY=q>0?100:150;outY=q>0?112:146}
  c.strokeStyle=INK;c.lineWidth=g?11:18;c.beginPath();c.moveTo(x-q*46,inY);c.quadraticCurveTo(x,(inY+outY)/2-12,x+q*48,outY);c.stroke();
  if(blink||faint||smile){c.lineWidth=16;c.beginPath();c.moveTo(x-46,y+6);c.quadraticCurveTo(x,y+(smile?-30:28),x+46,y+6);c.stroke()}
  else{const ew=fear?52:52,eh=fear?58:angry||skep?24:sad||empty?30:48;c.save();c.beginPath();c.ellipse(x,y+4,ew,eh,0,0,7);c.fillStyle='#fdf8f2';c.fill();c.clip();c.fillStyle=F.iris||'#6b3f26';c.beginPath();c.arc(x+look_*18,y+(sad?12:4),fear?20:33,0,7);c.fill();c.fillStyle='#1d100c';c.beginPath();c.arc(x+look_*20,y+(sad?13:5),fear?10:18,0,7);c.fill();if(!empty){c.fillStyle='#fff';c.beginPath();c.arc(x+look_*18+11,y-8,9,0,7);c.fill()}c.restore();
   c.lineWidth=13;c.beginPath();c.ellipse(x,y+4,ew,eh,0,Math.PI,2*Math.PI);c.stroke()}
  if(e==='menangis'){c.strokeStyle='rgba(140,200,255,.95)';c.lineWidth=15;c.beginPath();c.moveTo(x+q*20,y+36);c.quadraticCurveTo(x+q*34,y+90,x+q*28,y+140);c.stroke()}
  if(smile){c.fillStyle='rgba(242,110,120,.4)';c.beginPath();c.ellipse(256+q*158,300,46,24,0,0,7);c.fill()}}
 c.fillStyle='rgba(140,75,55,.5)';c.beginPath();c.ellipse(258,290,9,6,0,0,7);c.fill();
 const lip=g?'#b8505f':'#4a2620';c.strokeStyle=lip;c.lineWidth=13;
 if(open||e==='kaget'){const h=fear?52:sad?22:32,w=fear?38:40;c.fillStyle='#5e2224';c.beginPath();c.ellipse(256,362,w,h*.8,0,0,7);c.fill();c.stroke()}
 else{c.beginPath();if(smile){c.moveTo(212,342);c.quadraticCurveTo(256,398,300,342)}else if(sad||fear){c.moveTo(220,374);c.quadraticCurveTo(256,338,292,374)}else if(angry){c.moveTo(218,366);c.quadraticCurveTo(256,350,294,366)}else if(skep){c.moveTo(220,364);c.quadraticCurveTo(268,362,298,340)}else if(faint){c.ellipse(256,362,18,12,0,0,7)}else{c.moveTo(224,356);c.quadraticCurveTo(256,366,288,356)}c.stroke()}
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fc);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 reset();gl.useProgram(T);const h=size/2,bf=x=>{const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(x),gl.STREAM_DRAW);return q};
 const p=bf([-h,-h,0,h,-h,0,h,h,0,-h,-h,0,h,h,0,-h,h,0]),u=bf([0,0,1,0,1,1,0,0,1,1,0,1]);at(p,T,'p',3);at(u,T,'u',2);gl.uniformMatrix4fv(gl.getUniformLocation(T,'M'),false,M);gl.uniformMatrix4fv(gl.getUniformLocation(T,'VP'),false,VP);
 gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,6);gl.disable(gl.BLEND)};
{const k=FG.kamar;FG.kamar=(t,sc,tl)=>{k(t,sc,tl);if(sc.selimut!==undefined){const R=I(),b=sc.ranjang;box(R,[b,1.05,.62],[1.72,.5,1.75],'#7b6aa0',.18,.012)}}}
FG.tahlil=(t,sc)=>{if(!sc.nikah)return;const R=I();for(const x of[-1.7,1.7])box(R,[x,1.6,-1.4],[.18,3.2,.18],'#d8b45a',.05,.01);for(let i=0;i<34;i++){const a=Math.PI*i/33;box(R,[-1.7*Math.cos(a),3.1+.8*Math.sin(a),-1.4],[.28,.28,.28],['#f4f0e6','#e87d9a','#5f9a55'][i%3],.12,0)}};
{const r=LOK.rs;LOK.rs=(t,sc,tl)=>{r(t,sc,tl);const R=I();box(R,[1.9,1.5,-1],[.07,3,.07],'#c5ccd2',.02,0);box(R,[1.9,2.85,-1],[.34,.5,.14],'#cfe8f2',.08,.01);box(R,[-1.5,1.35,-1],[.55,.45,.55],'#d9b39a',.18,.012)}}

const TX={'#7c8f55':1,'#6d7a52':1,'#b08a62':2,'#8a5f43':2,'#6d5140':3,'#6b4a38':3,'#5a3d2c':3,'#4a3428':3,'#3b2517':3,'#4a3022':3,'#8d8a9c':4,'#e9dcc0':4,'#cfe0d6':4,'#eecfb4':4,'#a9855f':4,'#d9c9a8':4,'#8fa8ad':4,'#6a574a':4,'#b9ab95':4,'#8a4a3a':5,'#6b6f78':5,'#a8553f':5,'#8a3f55':6,'#9c4a62':6,'#7b6aa0':6,'#3f7a62':6,'#d9d4c8':6,'#f2efe8':6};
{const wrap=(n,pl,pc)=>{const f=LOK[n];LOK[n]=(t,sc,tl)=>{window.PL=pl;window.PC=typeof pc==='function'?pc(t,sc):pc;f(t,sc,tl)}};
wrap('kamar',[-2.3,1.9,-.6],(t,sc)=>sc.redup?[.25,.15,.07]:[1.5,.95,.45]);wrap('dapur',[0,2,-1.6],(t,sc)=>sc.api?[2.4+Math.sin(t*13)*.5,1.1,.3]:[.3,.25,.22]);
wrap('tahlil',[0,4,-1],[1.3,1,.6]);wrap('konter',[0,3.6,0],[.55,.5,.42]);wrap('rs',[-1,3.6,0],[.45,.55,.6]);wrap('kampung',[0,9,0],[0,0,0]);wrap('teras',[0,3,-1],[.25,.18,.1]);wrap('kubur',[0,9,0],[0,0,0])}
function ranu(t,sc){const R=I();
 box(R,[0,-.3,12],[70,.6,29],'#5d6f46',0,0);box(R,[0,-.34,-2.6],[70,.6,2],'#8a785a',0,0);
 box(R,[0,-.42,-33],[90,.6,60],sc.waktu==='malam'?'#1c3450':'#3f7f96',0,0);
 for(let i=0;i<40;i++){box(R,[(H1(i)*30-15)+.3*Math.sin(t*.6+i),-.11,-5-H1(i+9)*30],[.8+H1(i+2)*1.6,.01,.06],'#8fb8c8',0,0)}
 for(const[mx,mh,mw,mz,c]of[[-17,9,24,-56,'#38543f'],[16,11,28,-58,'#41604c'],[1,16,30,-70,'#566b78']])for(let k=0;k<22;k++)box(R,[mx+(H1(k+mw)-.5)*.6,mh*k/22,mz],[mw*(1-k/23),mh/22+.06,2],c,.05,0);
 for(let i=0;i<26;i++){const q=i%2?1:-1,x=q*(6+H1(i*3)*9),z=-1+H1(i*7)*9-(i%5),h=2+H1(i)*2.2;limb([x,0,z],[x,h*.4,z],.22,'#4a3628');for(let k=0;k<4;k++)box(R,[x,h*.4+k*h*.2,z],[1.5-k*.33,h*.22,1.5-k*.33],'#2f5238',.25,.01)}
 for(let i=0;i<70;i++)box(R,[H1(i+40)*14-7,.08,H1(i+80)*9-2],[.05,.18,.05],'#7f9a52',0,0);
 if(sc.tenda!==false)for(const[x,c]of[[-2.9,'#d9672f'],[3,'#2f7a8c']]){for(const k of[-1,1])box(mul(tr(x+k*.62,.75,-2.4),rz(-k*.86)),[0,0,0],[1.95,.09,2.2],c,.03,.012);box(R,[x,.5,-3.45],[1.3,1,.06],shade(c,.6),.3,0);box(R,[x,.45,-1.3],[.7,.9,.05],'#1b1a22',.25,0)}
 if(sc.jaket){const y=-.08+.02*Math.sin(t*1.4);box(R,[0,y,-5.2],[1.1,.14,.85],'#c8452f',.06,.01);for(const k of[-1,1])limb([k*.45,y,-5.3],[k*1.05,y,-4.9],.2,'#c8452f')}
 if(sc.api){const fx=sc.api[0],fz=sc.api[1];for(let i=0;i<8;i++){const a=i*.785;box(R,[fx+.45*Math.cos(a),.08,fz+.45*Math.sin(a)],[.22,.16,.22],'#77746e',.07,.008)}
  limb([fx-.35,.08,fz-.2],[fx+.35,.2,fz+.2],.12,'#4a3022');limb([fx+.35,.08,fz-.2],[fx-.35,.2,fz+.2],.12,'#4a3022');
  for(let i=0;i<6;i++){const h=.25+.22*Math.abs(Math.sin(t*9+i*2.1)),w=.2-i*.015;box(R,[fx+(H1(i)-.5)*.35,.2+h/2,fz+(H1(i+6)-.5)*.3],[w,h,w],i%2?'#ffd23f':'#ff7a1f',.08,0)}}}
function tendaDalam(){const R=I();box(R,[0,-.3,0],[14,.6,14],'#3d4a52',0,0);
 for(const k of[-1,1])box(mul(tr(k*2.5,1.9,-.5),rz(k*.5)),[0,0,0],[.15,4.6,9],'#a9552c',.03,0);box(R,[0,2,-3.6],[8,5,.2],'#8c4524',0,0);
 box(R,[0,1.6,-3.45],[.07,3.4,.05],'#d8d2c4',0,0);box(R,[0,.07,.1],[1.5,.14,3.4],'#2f6f62',.07,.01);box(R,[-1.7,.35,-2],[.9,.7,.6],'#3f4b66',.2,.01)}
LOK.ranu=(t,sc)=>{window.PL=sc.api?[sc.api[0],.8,sc.api[1]]:[0,9,0];window.PC=sc.api?[2+.3*Math.sin(t*11),1,.35]:[0,0,0];ranu(t,sc)};
function pohon(R,x,z,h){limb([x,0,z],[x,h*.55,z],.3,'#4a3628');for(let k=0;k<4;k++)box(R,[x,h*.45+k*h*.17,z],[2-k*.42,h*.19,2-k*.42],k%2?'#2f5238':'#38603f',.3,.012)}
function papan(R,x,z,w){limb([x-w/2+.1,0,z],[x-w/2+.1,1.5,z],.14,'#5a3d2c');limb([x+w/2-.1,0,z],[x+w/2-.1,1.5,z],.14,'#5a3d2c');box(R,[x,1.5,z],[w,.6,.12],'#8a6a44',.05,.012)}
LOK.jalur=(t,sc)=>{window.PL=[0,9,0];window.PC=[0,0,0];const R=I();box(R,[0,-.3,0],[50,.6,110],'#6d7a52',0,0);box(R,[0,-.29,0],[3.4,.6,110],'#b08a62',0,0);
 for(let i=0;i<64;i++){const q=i%2?1:-1;pohon(R,q*(2.9+H1(i)*3.5),-38+i+H1(i+3),4+H1(i+7)*4)}for(let i=0;i<60;i++)box(R,[(i%2?1:-1)*(1.9+H1(i+9)*1.4),.12,-30+i],[.3,.24,.3],'#53703f',.1,0);if(sc.papan)papan(R,-2,sc.papan,1.5)};
LOK.pos=(t,sc)=>{LOK.jalur(t,{});const R=I();for(const[x,z,s]of[[-1.5,-.6,1],[1.8,-1,.8],[-2.6,1.2,.6]])box(R,[x,s*.35,z],[s*1.1,s*.7,s*.9],'#7d7a74',.25,.014)};
LOK.base=(t,sc)=>{window.PL=[0,9,0];window.PC=[0,0,0];const R=I();box(R,[0,-.3,0],[60,.6,50],'#6d7a52',0,0);box(R,[0,-.29,1],[9,.6,14],'#b08a62',0,0);
 for(const x of[-2.3,2.3])box(R,[x,2,-7],[.6,4,.6],'#8d8478',.05,.014);box(R,[0,4.2,-7],[5.8,.8,.5],'#5a3d2c',.04,.014);rumah(R,-6,-6,4,'#e9dcc0','#8a4a3a');rumah(R,6,-8,4,'#cfe0d6','#6b6f78');
 for(let i=0;i<20;i++)pohon(R,-14+i*1.5+H1(i),-12-H1(i+2)*5,5+H1(i+5)*3);box(R,[-1.3,.62,.1],[1.7,.14,.7],'#8a6a44',.04,.012);for(const x of[-2,-.6])box(R,[x,.3,.1],[.14,.6,.6],'#5a3d2c',.02,0);
 for(let i=0;i<3;i++)box(R,[1.7+i*.5,.4,-.9],[.45,.8,.4],['#c8452f','#3a6fb5','#6b7a3a'][i],.2,.014)};
LOK.tenda=(t,sc)=>{window.PL=[0,1.4,.4];window.PC=[.8,.55,.3];const n=LIST.length;tendaDalam();if(sc.goyang)moveItems(n,tr(.09*Math.sin(t*31),.05*Math.sin(t*47),0));const R=I();if(sc.garam)for(let i=0;i<60;i++)box(R,[-1.4+i*.047+H1(i)*.04,.04,1.35+H1(i+2)*.2],[.06,.05,.06],'#f7f7f2',.02,0)};
FG.base=(t,sc)=>{const R=I()};
{const o=overlay;overlay=(t,sc,tl)=>{o(t,sc,tl);const x=sc.papanTeks;if(x){out.save();out.font='bold 52px serif';out.textAlign='center';out.fillStyle='rgba(12,12,12,.7)';out.fillRect(90,250,900,100);out.fillStyle='#f3e6cf';out.fillText(x,540,318);out.restore()}}}

function sandalAt(x,y,z,rot,warna){const R=I(),M=mul(tr(x,y,z),ry(rot||0));box(mul(M,tr(0,0,0)),[0,0,0],[.3,.09,.62],warna||'#f2b632',.04,.012);box(M,[-.07,.08,.08],[.04,.05,.28],'#c8362f',.015,.006);box(M,[.07,.08,.08],[.04,.05,.28],'#c8362f',.015,.006)}
const PROP={
 kopi:p=>{box(I(),p,[.2,.28,.2],'#f4f1ea',.06,.01);box(I(),[p[0],p[1]+.15,p[2]],[.15,.02,.15],'#4a2c18',.01,0)},
 gorengan:p=>{box(I(),[p[0],p[1]-.08,p[2]],[.24,.2,.16],'#d8b98a',.05,.01);box(I(),[p[0],p[1]+.09,p[2]],[.2,.16,.12],'#c98a2e',.07,.01)},
 hp:p=>{box(I(),p,[.26,.46,.06],'#15161c',.03,.01);box(I(),[p[0],p[1],p[2]-.035],[.21,.38,.01],'#6fd0ff',.01,0)},
 kaca:p=>{const R=I();for(let i=0;i<12;i++){const a=i*.524;box(R,[p[0]+.19*Math.cos(a),p[1]+.2+.19*Math.sin(a),p[2]],[.09,.09,.06],'#2b2b30',.03,.006)}box(R,[p[0],p[1]-.08,p[2]],[.07,.22,.07],'#6b4630',.02,.008)},
 senter:p=>{box(I(),p,[.14,.14,.36],'#c8362f',.04,.01);box(I(),[p[0],p[1],p[2]+.2],[.19,.19,.07],'#fff3b0',.05,.006)},
 sapu:p=>{limb([p[0],p[1]+.3,p[2]],[p[0]+.15,.25,p[2]+.3],.07,'#b08a55');box(I(),[p[0]+.16,.18,p[2]+.32],[.45,.34,.16],'#8a6a2e',.05,.012)},
 sandal:p=>{sandalAt(p[0],p[1],p[2],.3)}};
function rumahSisi(sisi,z,warna,atap,pintu){const n=LIST.length;rumah(I(),0,0,4.6,warna,atap);moveItems(n,mul(tr(sisi*5,0,z),ry(-sisi*1.5708)))}
LOK.gang=(t,sc)=>{window.PL=[0,9,0];window.PC=[0,0,0];window.WARM=1;const R=I();
 box(R,[0,-.3,-6],[40,.6,60],'#7c8f55',0,0);box(R,[0,-.29,-6],[4.6,.6,60],'#a9a298',0,0);box(R,[2.55,-.2,-6],[.42,.44,60],'#3d4a4a',0,0);box(R,[2.3,.04,-6],[.1,.1,60],'#8d8478',0,0);
 rumahSisi(-1,1,'#e9dcc0','#8a4a3a');rumahSisi(-1,-4.6,'#cfe0d6','#6b6f78');rumahSisi(1,1.6,'#eecfb4','#a8553f');rumahSisi(-1,-10.4,'#d9c9a8','#a8553f');rumahSisi(1,-10.4,'#cfd6ea','#8a4a3a');
 box(R,[4.3,.6,-4.4],[1.6,1.2,3.4],'#8a6a44',.05,.014);box(R,[3.55,1.28,-4.4],[.5,.1,3.5],'#c9a46a',.03,.012);for(const z of[-6,-2.8])limb([3.6,0,z],[3.6,3,z],.12,'#5a3d2c');box(R,[4.2,3.1,-4.4],[2.2,.18,3.9],'#3f7a62',.04,.014);box(R,[4.9,2.2,-4.4],[.3,1.8,3.4],'#d9c9a8',.04,.012);
 for(let i=0;i<9;i++)box(R,[3.55,1.48,-5.7+i*.32],[.2,.3,.2],['#e0533f','#f2c230','#4aa66a'][i%3],.06,.008);
 box(R,[0,.25,-16],[3.4,.5,2.2],'#8a6a44',.04,.014);for(const x of[-1.6,1.6])for(const z of[-17,-15])limb([x,0,z],[x,2.6,z],.14,'#5a3d2c');box(R,[0,2.75,-16],[4,.3,2.8],'#a8553f',.05,.014);
 for(const s of[-1,1])for(let i=0;i<9;i++){const z=3.6-i*1.9,x=s*2.95;box(R,[x,.22,z],[.34,.44,.34],'#b5643f',.08,.012);box(R,[x,.64,z],[.5,.42,.5],'#3f7a3a',.2,.012)}
 for(let i=0;i<18;i++)box(R,[-3.3,.4,-1.6-i*.12],[.06,.8,.06],'#e9e2d0',.01,.004);
 for(const z of[-12,-2,5]){limb([-2.5,0,z],[-2.5,5.4,z],.13,'#6b5138');box(R,[0,5.2,z],[5.2,.03,.03],'#1c1c1c',0,0)}for(const x of[-2.5,-1.9])box(R,[x,5.35,-3.5],[.025,.025,18],'#1c1c1c',0,0);
 {const n=LIST.length;box(R,[0,.75,0],[.5,.45,1.35],'#c8362f',.18,.016);for(const z of[-.65,.65])box(R,[0,.34,z],[.2,.68,.68],'#1c1c20',.3,.012);box(R,[0,1.05,-.15],[.42,.16,.8],'#22242a',.08,.01);limb([0,.8,.55],[0,1.35,.72],.09,'#8b949c');box(R,[0,1.36,.74],[.75,.08,.08],'#22242a',.03,.008);moveItems(n,mul(tr(sc.motorX??-2,0,sc.motorZ??2.9),ry(.5)))}
 const K=sc.kucing;if(K){const u=Math.min(1,Math.max(0,(sc.tl-K.mulai)/(K.lama||2))),x=K.x+(K.ke[0]-K.x)*u,z=K.z+(K.ke[1]-K.z)*u,go=u>0&&u<1,n=LIST.length,O='#e8892b',b=go?Math.abs(Math.sin(t*9))*.05:0;
  box(R,[0,.42+b,0],[.42,.38,.78],O,.16,.014);box(R,[0,.72+b,.46],[.46,.4,.38],O,.16,.014);for(const s of[-1,1]){box(R,[s*.15,.98+b,.45],[.12,.17,.08],O,.04,.008);box(R,[s*.11,.76+b,.66],[.08,.1,.03],'#1d120c',.03,0);for(const q of[-.26,.28])box(R,[s*.14,.14+(go?Math.max(0,Math.sin(t*9+s*q*12))*.1:0),q],[.13,.28,.15],O,.05,.01)}
  box(R,[0,.66+b,.66],[.07,.05,.03],'#e87d8a',.02,0);for(let i=0;i<3;i++)box(R,[0,.63+b,-.2+i*.2],[.43,.02,.07],'#b9601a',.01,0);limb([0,.5+b,-.38],[.12*Math.sin(t*3),1.0+b,-.66],.11,O);
  if(K.gigit&&u<(K.lepas??9))sandalAt(0,.56+b,.82,1.5708);moveItems(n,mul(tr(x,0,z),ry(go||u<1?Math.atan2(K.ke[0]-K.x,K.ke[1]-K.z):(K.hadap??0))))
  if(K.gigit&&K.lepas!==undefined&&u>=K.lepas)sandalAt(K.ke[0]+.15,.06,K.ke[1]+.75,1.2)}
 for(const s of sc.sandal||[])sandalAt(s[0],s[1],s[2],s[3],s[4]);
 if(sc.jejak)for(let i=0;i<5;i++)box(R,[sc.jejak[0]+(i%2)*.34,.02,sc.jejak[1]+i*.55],[.22,.01,.42],'#4f4a44',.1,0);
 if(sc.kursi){const[x,z]=sc.kursi;box(R,[x,.72,z],[.8,.1,.75],'#3f7fc4',.04,.012);box(R,[x,1.2,z-.35],[.8,.9,.09],'#3f7fc4',.05,.012);for(const a of[-.32,.32])for(const b of[-.3,.3])box(R,[x+a,.36,z+b],[.09,.72,.09],'#3f7fc4',.02,.008)}
 if(sc.pot_sembunyi){box(R,[sc.pot_sembunyi[0],.45,sc.pot_sembunyi[1]],[.8,.9,.8],'#b5643f',.15,.016);box(R,[sc.pot_sembunyi[0],1.2,sc.pot_sembunyi[1]],[1.1,.8,1.1],'#3f7a3a',.35,.016)}};
{const r=LOK.gang;LOK.gang=(t,sc,tl)=>r(t,Object.assign({},sc,{tl}),tl)}
{const o=overlay;overlay=(t,sc,tl)=>{o(t,sc,tl);if(sc.layar){out.save();
  if(sc.layar==='cctv'){out.globalCompositeOperation='saturation';out.fillStyle='#777';out.fillRect(0,0,W,H);out.globalCompositeOperation='source-over';for(let y=260;y<1500;y+=8){out.fillStyle='rgba(0,0,0,.18)';out.fillRect(0,y,W,3)}}
  out.lineWidth=60;out.strokeStyle='#15161c';out.strokeRect(70,230,940,1260);out.fillStyle='#e63b3b';out.beginPath();out.arc(150,310,18,0,7);out.fill();out.font='bold 40px sans-serif';out.fillStyle='#fff';out.textAlign='left';out.fillText(sc.layar==='cctv'?'CCTV TERAS  06:12':'REC  LIVE - Gang Melati',185,324);out.restore()}
  if(sc.akhir!==undefined&&tl>=sc.akhir){out.fillStyle='#000';out.fillRect(0,0,W,H);out.textAlign='center';out.fillStyle='#f2c530';out.font='bold 92px serif';out.fillText('BERSAMBUNG…',540,860);out.fillStyle='#fff';out.font='bold 48px serif';out.fillText('Episode 2: TETANGGA PALING KEPO',540,980)}}}

// awan bervolume (lapisan gumpalan dengan sisi bayangan) dan gunung prosedural
clouds=function(t,sc){out.save();const fbm=x=>Math.sin(x*1.7)*.5+Math.sin(x*3.9+2)*.3+Math.sin(x*9.1+5)*.2;
 for(let c=0;c<5;c++){const bx=((H1(c)*1500+t*(6+H1(c+4)*9))%1600)-260,by=170+H1(c+9)*330;for(const[dy,col]of[[22,'rgba(160,178,205,.55)'],[0,'rgba(255,250,240,.8)']]){out.filter=dy?'blur(18px)':'blur(10px)';out.fillStyle=col;for(let i=0;i<9;i++){const k=c*13+i;out.beginPath();out.arc(bx+i*34,by+dy+fbm(k)*26,26+46*Math.sin(Math.PI*(i+.5)/9)+H1(k)*14,0,7);out.fill()}}}
 out.filter='blur(3px)';for(const[base,amp,col,off]of[[900,150,'#9fb3c6',0],[960,90,'#86a392',7]]){out.fillStyle=col;out.beginPath();out.moveTo(0,1200);for(let x=0;x<=1080;x+=30)out.lineTo(x,base-amp*(.6+.5*fbm(x/260+off)));out.lineTo(1080,1200);out.fill()}out.restore()};
{const o=overlay;overlay=(t,sc,tl)=>{if(sc.lokasi==='gang'&&!sc.layar&&!window.EKSPOR){out.save();out.globalCompositeOperation='screen';
  // sinar matahari dari kanan
  for(let i=0;i<4;i++){const g=out.createLinearGradient(1080,0,200,1300);g.addColorStop(0,`rgba(255,214,140,${.075+.02*Math.sin(t*.7+i)})`);g.addColorStop(1,'rgba(255,214,140,0)');out.fillStyle=g;out.filter='blur(22px)';out.beginPath();out.moveTo(1150,40+i*90);out.lineTo(1150,95+i*90);out.lineTo(-60,900+i*310);out.lineTo(-60,780+i*310);out.fill()}
  out.filter='none';for(let i=0;i<70;i++){const x=(H1(i)*1080+t*(8+H1(i+1)*14))%1080,y=(H1(i+2)*1400+Math.sin(t*.6+i)*30+200);out.fillStyle=`rgba(255,238,200,${.12+.2*H1(i+3)})`;out.beginPath();out.arc(x,y,1.5+H1(i+4)*2.8,0,7);out.fill()}out.restore();
  const v=out.createRadialGradient(540,900,500,540,960,1200);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(25,12,5,.32)');out.fillStyle=v;out.fillRect(0,0,W,H)}
 o(t,sc,tl)}}
window.ekspor=function(f){window.EKSPOR=1;render(f);const g=f/CFG.fps,sc=sceneAt(g),tl=Math.min(g-sc.start,sc.durasi),cam=camera(sc,tl),it=[],muka={};
 const items=LIST.slice(),peta={};
 for(const d of items){if(d.g)it.push([d.g.k||'ring',d.M.map(v=>+v.toFixed(4)),d.col]);else{const key=JSON.stringify(d.a);let h=0;for(const ch of key)h=(h*31+ch.charCodeAt(0))|0;const id='m'+(h>>>0);if(!window.SUDAH)window.SUDAH={};if(!window.SUDAH[id]){paintFace(d.M,...d.a);muka[id]=fc.toDataURL('image/png');window.SUDAH[id]=1}it.push(['muka',d.M.map(v=>+v.toFixed(4)),id,d.a[0]])}}
 out.clearRect(0,0,W,H);if(CFG.sinematik!==false){out.fillStyle='#000';out.fillRect(0,0,W,120);out.fillRect(0,H-120,W,120)}overlay(g,sc,tl);subtitle(sc,tl);
 return{it,muka,cam:{e:cam.e,c:cam.c,fv:cam.fv},dof:sc.dof||0,layar:sc.layar||'',atas:document.getElementById('out').toDataURL('image/png')}};
