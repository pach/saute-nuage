// Dessine puis envoie les images à serveur.py, qui les range dans public/img
const TR=[['prairie','champ','foret'],['village','atterro','crete'],['pierrier','vignes','prairie'],['champ','crete','atterro'],['falaise','cables','village'],['lac','champ','atterro'],['foret','crete','prairie'],['champ','lac','neve']], CL=900;
const dire=t=>{ document.getElementById('log').textContent+='\n'+t; };
const envoyer=(n,b)=>fetch('/img/'+n,{method:'POST',body:b}).then(r=>{ if(!r.ok) throw new Error(n+' '+r.status); });
const blob=(e,type='image/webp',q=.86)=>new Promise(r=>e.toBlob(r,type,q));
const INK='#33415c';
function plume(col,sh){ solid(smooth([[-9,7],[-8,0],[-3,-6],[4,-9],[10,-10],[8,-4],[4,1],[-2,5]],1,1.5),{fill:col,shade:sh,edge:INK,w:1,gap:2,len:5,al:.45,sh:[-1,-2]}); line([[-13,11],[-8,6],[-1,-1],[6,-7]],INK,1.1,.9,.1); line([[-3,1],[-6,1.5]],INK,.7,.6,.1); line([[1,-3],[-2,-4]],INK,.7,.6,.1); }
function ballon(col,sh,ic){ solid(smooth([[0,-24],[13,-20],[18,-9],[14,3],[6,11],[-6,11],[-14,3],[-18,-9],[-13,-20]],1,2),{fill:col,shade:sh,edge:INK,w:1.4,gap:2.6,len:9,al:.45,sh:[-5,-4]}); solid(oval(0,-7,10.5,10.5),{fill:'#fffaf0',edge:INK,w:.9,ol:.6}); c.save(); c.translate(0,-7); ic(); c.restore(); line([[-5,11],[-4,17]],INK,.9,.9,.1); line([[5,11],[4,17]],INK,.9,.9,.1); solid(poly([[-5,17],[5,17],[4,24],[-4,24]],2),{fill:'#c98f55',shade:'#7a4a2c',edge:INK,w:1,gap:2,len:4}); }
const T2=(p,w=1.8,col=INK)=>line(p,col,w,1,.1);
const IC={ bulle(){ [-4,0,4].forEach((x,i)=>{ T2([[x,5-i%2*2],[x+1.5,1],[x-1,-2],[x,-6+i%2]],1.8,'#e2701c'); }); T2([[-3,-3],[0,-7],[3,-3]],1.8,'#e2701c'); },
 vent(){ T2(smooth([[-8,-3],[2,-3],[5,-5],[3,-7]],false),1.8,'#2a7fb0'); T2(smooth([[-8,1],[6,1]],false),1.8,'#2a7fb0'); T2(smooth([[-6,5],[2,5],[4,7]],false),1.8,'#2a7fb0'); },
 secours(){ solid(smooth([[-7,0],[-5,-6],[0,-8],[5,-6],[7,0]],1,1.5),{fill:'#ef5a34',edge:INK,w:1}); T2([[-7,0],[0,7],[7,0]],1); T2([[0,-1],[0,7]],1); },
 aimant(){ c.lineWidth=4; c.lineCap='butt'; c.strokeStyle='#d8432b'; c.beginPath(); c.moveTo(-5,6); c.lineTo(-5,-1); c.arc(0,-1,5,Math.PI,0); c.lineTo(5,6); c.stroke(); c.fillStyle='#cfd6e2'; c.fillRect(-7,3,4,4); c.fillRect(3,3,4,4); },
 eclaircie(){ solid(oval(0,0,4.4,4.4),{fill:'#ffc63e',edge:'#b87418',w:1}); for(let i=0;i<8;i++){ const a=i*Math.PI/4; T2([[Math.cos(a)*6.2,Math.sin(a)*6.2],[Math.cos(a)*8.8,Math.sin(a)*8.8]],1.4,'#d8901c'); } },
 or(){ c.scale(.62,.62); plume('#ffc63e','#b87418'); } };
const COULB={bulle:['#ffab5e','#c2561c'],vent:['#8fd0ee','#2f78a8'],secours:['#ff8d78','#a83638'],aimant:['#c9b6ee','#6a4fa8'],eclaircie:['#ffe27a','#c98f1c'],or:['#a6dfb0','#3d8a55']};
// fanions des records : origine au pied du mât, tissu qui flotte vers la droite ; rayé pour « toutes ailes »
const FANIONS={moi:['#2fd3c3','#0f6a72'],club:['#ffc63e','#b87418'],tous:['#ef5a34','#94222c']};
function fanion([col,sh],raye){ const N=5,L=26,mi=u=>-43.5+2.6*Math.sin(u*5.4)*(.35+.65*u),d=u=>9.2-4.4*u,bord=(u,s)=>[.6+L*u,mi(u)+s*d(u)];
  const bande=(a,b,f,o)=>{ const n=6,h=[],k=[]; for(let i=0;i<=n;i++){ const u=a+(b-a)*i/n; h.push(bord(u,-1)); k.unshift(bord(u,1)); } if(b===1) h.push([.6+L*.84,mi(1)]); solid([...h,...k],{fill:f,shade:o,edge:INK,w:1,gap:2.2,len:7,al:.42,sh:[-2,-3]}); };
  if(raye) for(let i=0;i<N;i++) bande(i/N,(i+1)/N,i%2?'#fffaf0':col,i%2?'#b3a6bb':sh); else bande(0,1,col,sh);
  line([[0,0],[.2,-28],[0,-54]],INK,2.6,1,.15); solid(oval(0,-54.6,1.9,1.9),{fill:'#fffaf0',edge:INK,w:.9}); }
function lisse(w,h,f){ const e=canvas(w,h),x=e.getContext('2d'); f(x,w,h); return {e,w:w/2,h:h/2,ox:w/4,oy:h/4}; }
function objets(){ const o={}, m=(k,w,h,fn,s=2)=>{ seed(k.length*37+k.charCodeAt(0)); o[k]=sprite(w,h,s,w/2,h/2,fn,.4); };
  m('plume',34,34,()=>plume('#fffaf0','#9fb0cf')); m('plume-or',34,34,()=>plume('#ffc63e','#b87418'));
  for(const k in IC) m('b-'+k,46,62,()=>ballon(...COULB[k],IC[k]),2);
  [0,1,2].forEach(i=>m('buse'+i,54,30,()=>hawk(0,0,1,[.25,.05,-.35][i]),2));
  m('fleche',28,24,()=>{ line([[-9,-8],[0,4],[9,-8]],'#fffaf0',6,1,.1); line([[-9,-8],[0,4],[9,-8]],'#e2492c',3,1,.1); });
  m('eclair',60,190,()=>{ const p=poly([[14,-90],[-4,-34],[12,-30],[-14,24],[6,28],[-20,88]],4).slice(0,-46); line(p,'#ffe9a0',7,.55,.2); line(p,'#fffdf0',2.8,1,.2); });
  m('treuil',60,40,()=>{ solid(poly([[-22,12],[-22,-4],[18,-4],[22,12]],3),{fill:'#e8a13c',shade:'#96561c',edge:INK,w:1.2}); solid(oval(-2,-6,11,11),{fill:'#cfd6e2',shade:'#66708a',edge:INK,w:1.2}); solid(oval(-2,-6,4,4),{fill:'#7d86a0',edge:INK,w:1}); [-14,14].forEach(x=>solid(oval(x,13,5,5),{fill:'#4b5468',edge:INK,w:1})); });
  m('manche',44,18,()=>{ const sk=[[-19,6.6],[-10,5.8],[-1,5],[8,4.2],[17,3.3]]; for(let i=0;i<4;i++){ const [a,q]=sk[i],[d,f]=sk[i+1]; solid(poly([[a,-q],[d,-f],[d,f],[a,q]],2),{fill:i%2?'#fffaf0':'#ef5a34',shade:i%2?'#b3a6bb':'#94222c',edge:'#5b2a30',w:.8,gap:2,len:5,al:.4,sh:[0,-2]}); } });
  m('feuille',16,12,()=>solid(smooth([[-6,2],[-1,-4],[6,-3],[2,3]],1,1),{fill:'#d9b24a',edge:'#7a5a2a',w:.8}));
  for(const k in FANIONS)for(const r of ['','-raye']){ seed(500+k.length); o['fanion-'+k+r]=sprite(34,60,2.4,4,58,()=>fanion(FANIONS[k],r),.4); }
  o.cu=cumulus(); o.wi=wisps(); E=ENVS.orage; o.cb=cb(); E=ENVS.midi; D=0;
  // formes blanches, colorées par la carte graphique
  o.trait=lisse(64,16,(x,w,h)=>{ const g=x.createLinearGradient(0,0,w,0); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.35,'#fff'); g.addColorStop(1,'#fff'); x.strokeStyle=g; x.lineCap='round'; x.lineWidth=9; x.beginPath(); x.moveTo(6,8); x.lineTo(w-6,8); x.stroke(); });
  o.fil=lisse(64,8,(x,w)=>{ x.fillStyle='#fff'; x.fillRect(0,2,w,4); }); o.blanc=lisse(16,16,(x,w,h)=>{ x.fillStyle='#fff'; x.fillRect(0,0,w,h); });
  o.ombre=lisse(128,32,(x)=>{ x.scale(1,.25); const g=x.createRadialGradient(64,64,4,64,64,62); g.addColorStop(0,'#fff'); g.addColorStop(.7,'rgba(255,255,255,.8)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); });
  o.halo=lisse(128,128,(x)=>{ const g=x.createRadialGradient(64,64,4,64,64,62); g.addColorStop(0,'#fff'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); });
  o.colonne=lisse(64,256,(x,w,h)=>{ for(let i=0;i<w;i++){ const u=Math.sin(i/(w-1)*Math.PI)**1.3,g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,`rgba(255,255,255,${u*.35})`); g.addColorStop(.6,`rgba(255,255,255,${u})`); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(i,0,1,h); } });
  o.rideau=lisse(256,16,(x,w,h)=>{ const g=x.createLinearGradient(0,0,w,0); g.addColorStop(0,'#fff'); g.addColorStop(.45,'rgba(255,255,255,.82)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); });
  return o; }
function ranger(o){ const W=2048,p=canvas(W,1024),x=p.getContext('2d'),v={}; let X=2,Y=2,hl=0; Object.entries(o).sort((a,b)=>b[1].e.height-a[1].e.height).forEach(([k,q])=>{ if(X+q.e.width+4>W){ X=2; Y+=hl+4; hl=0; } if(Y+q.e.height>1024) throw new Error('planche objets pleine : '+k); x.drawImage(q.e,X,Y); v[k]=[X,Y,q.e.width,q.e.height,+q.ox.toFixed(2),+q.oy.toFixed(2),q.w,q.h]; X+=q.e.width+4; hl=Math.max(hl,q.e.height); }); return {p,v}; }
const LAND_SEED=()=>seed(9);
// parachute de secours : rond, à fuseaux ; l'origine est le point d'accroche, aux épaules
function parachute(){ seed(77); return sprite(116,112,2,58,108,()=>{ const N=6,bord=i=>[-50+i*100/N,-58+6*Math.sin(i/N*Math.PI)];
  for(let i=0;i<=N;i++) line([[0,0],bord(i)],'#4c4a62',.8,.85,.1);
  const cote=(i,n=9)=>Array.from({length:n},(_,k)=>{ const u=k/(n-1),b=bord(i); return [b[0]*Math.cos(u*Math.PI/2),lerp(b[1],-102,Math.sin(u*Math.PI/2))]; });
  for(let i=0;i<N;i++){ const a=cote(i),b=cote(i+1).reverse(),[x0,y0]=bord(i),[x1,y1]=bord(i+1); solid([...a,...b,[(x0+x1)/2,(y0+y1)/2-5]],{fill:i%2?'#fffaf0':'#ef5a34',shade:i%2?'#b3a6bb':'#94222c',edge:'#5b2a30',w:1.1,gap:2.6,len:9,al:.4,sh:[-3,-3]}); } }); }
async function vignettes(){ const V=Object.keys(MODELES),L=Object.keys(SELLETTES),P=Object.keys(PILOTES),n=V.length+L.length+P.length,e=canvas(n*200,152),pr=c; c=e.getContext('2d'); c.scale(2,2);
  [...V,...L,...P].forEach((k,i)=>{ const v=i<V.length,l=!v&&i<V.length+L.length; c.save(); c.beginPath(); c.rect(i*100,0,100,76); c.clip(); if(v){ MOD=MODELES[k]; CALQUE='v'; const S=10.8/Math.max(1,MOD.env*.9); trace3(i*100+50+(MOD.winglet?3:0),32+S*6+(MOD.winglet?4:0),S,{psi:.75,elev:.3},0); } else { SEL=SELLETTES[l?k:'assise']; PIL=PILOTES[l?'classique':k]; CALQUE='p'; const o=SEL.pod?[SEL.cone?48:36,51,SEL.cone?17.5:20]:[44,52,22]; trace3(i*100+o[0],o[1],o[2],{psi:.6},0); } c.restore(); });
  MOD=MODELES.duvet; PIL=PILOTES.classique; SEL=SELLETTES.assise; CALQUE=null; c=pr; await envoyer('etal.webp',await blob(e,'image/webp',.92)); return {voile:V,sellette:L,pilote:P}; }
const ranger2=async(nom,calque)=>{ const v=fabriquerVoile(calque); for(let i=0;i<v.pl.length;i++) await envoyer(nom+'-'+i+'.webp',await blob(v.pl[i])); await envoyer(nom+'.json',JSON.stringify(v.v)); dire(nom+' : '+v.pl.length+' planches, coupées : '+(v.bords.join(' ')||'aucune')); return v.pl.length; };
/** Les voiles seules (?voiles), ou avec les pilotes (?ailes) : le reste des images ne bouge pas. */
async function voilesSeules(){ const ix=await (await fetch('/img/index.json')).json(); await toutesVoiles(ix); if(location.search.includes('ailes')) await tousPilotes(ix); ix.v=Date.now(); await envoyer('index.json',JSON.stringify(ix)); dire('terminé'); window.TERMINE=true; }
async function toutesVoiles(ix){ ix.voiles={}; for(const k in MODELES){ MOD=MODELES[k]; ix.voiles[k]=await ranger2('voile-'+k,'v'); } MOD=MODELES.duvet; }
async function tousPilotes(ix){ ix.pilotes={}; for(const k in PILOTES)for(const l in SELLETTES){ PIL=PILOTES[k]; SEL=SELLETTES[l]; ix.pilotes[k+'-'+l]=await ranger2('pilote-'+k+'-'+l,'p'); } PIL=PILOTES.classique; SEL=SELLETTES.assise; }
async function fabriquer(){ const t0=performance.now(),ix={v:Date.now(),images:{},sols:[],TR,CL}; E=ENVS.midi; D=0; const s=scenery();
  const im={far:s.far,mid:s.mid,'ciel-midi':skyArt(900,360)}; for(const k of ['matin','soir','orage']){ E=ENVS[k]; D=0; im['ciel-'+k]=skyArt(900,360); } E=ENVS.midi; D=0;
  const G=[]; TR.forEach((t,i)=>{ const n=TR.length, plus=[TR[(i+n-1)%n][2],...t,TR[(i+1)%n][0]]; /* les voisins débordent : dessinés aussi, avec le même hasard */ G[i]=terrain(t); im['terre-'+i]=sprite(CL,290,2.4,-300,150,()=>{ LAND_SEED(i); land(plus,CL,0,0,i); }); im['terre-'+i].ox=0; }); im.mont=dessinerMontagne(); im.secours=parachute(); dire('décors dessinés');
  for(const [k,q] of Object.entries(im)){ const b=await blob(q.e); ix.images[k]={w:q.w,h:q.h,ox:q.ox,oy:q.oy}; await envoyer(k+'.webp',b); }
  ix.sols=G.map(g=>{ const h=[]; for(let x=0;x<=CL;x+=3) h.push(+(-g.y(Math.min(x,CL-.01))).toFixed(1)); return h; }); ix.montagne=[]; for(let x=-1200;x<=0;x+=4) ix.montagne.push(+(-ym(x)).toFixed(1));
  const o=ranger(objets()); await envoyer('objets.webp',await blob(o.p,'image/webp',.9)); ix.objets=o.v; dire('objets rangés');
  await toutesVoiles(ix);
  await tousPilotes(ix);
  ix.etal=await vignettes();
  const tt=titreDe('c'); await envoyer('titre.webp',await blob(tt.e,'image/webp',.92));
  for(const n of [192,512]) await envoyer('icone-'+n+'.png',await blob(icones('c',n),'image/png'));
  await envoyer('index.json',JSON.stringify(ix)); dire('terminé en '+((performance.now()-t0)/1000).toFixed(0)+' s'); window.TERMINE=true; }
if(/go|voiles|ailes/.test(location.search)) (/voiles|ailes/.test(location.search)?voilesSeules:fabriquer)().catch(e=>{ dire('ERREUR '+e.stack); window.TERMINE='erreur'; });
