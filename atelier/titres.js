// Trois propositions de titre pour « Saute-nuage », et leurs icônes
const ENC='#33415c', PAP='#fffaf0', NUA='#fffdf6';
const Z={S:[20,[[[19,4],[10,-1],[2,2],[1,10],[10,15],[19,20],[18,28],[10,31],[0,26]]],1],A:[22,[[[0,30],[11,0],[22,30]],[[5,20],[17,20]]]],U:[20,[[[0,0],[0,18],[3,27],[10,30],[17,27],[20,18],[20,0]]],1],T:[22,[[[0,0],[22,0]],[[11,0],[11,30]]]],E:[17,[[[17,0],[0,0],[0,30],[17,30]],[[0,15],[14,15]]]],N:[23,[[[0,30],[0,0],[23,30],[23,0]]]],G:[25,[[[23,5],[15,0],[5,3],[0,15],[5,27],[15,30],[24,26]],[[24,26],[24,18],[16,18]]],1]};
const voies=k=>Z[k][1].map(s=>Z[k][2]?smooth(s,false,1.5):s);
/** Lettre épaisse : halo papier, contour encre, matière hachurée. */
function lettre(k,x,y,o){ const {w=9,z=1,rot=0,fond,ombre,clair,raies}=o,P=70,s=4,L=Z[k][0]; const e=canvas((L+P*2)*s,(30+P*2)*s),pr=c; const tr=(lw,col)=>{ c.lineCap=c.lineJoin='round'; c.lineWidth=lw; c.strokeStyle=col; voies(k).forEach(p=>{ path(p); c.stroke(); }); };
  c=e.getContext('2d'); c.scale(s,s); c.translate(P,P); tr(w,fond); c.globalCompositeOperation='source-atop'; const B=[[-12,-12],[L+12,-12],[L+12,42],[-12,42]];
  if(raies) for(let i=-3;i<8;i++){ c.fillStyle=raies[((i%raies.length)+raies.length)%raies.length]; c.beginPath(); c.moveTo(-14,i*11); c.lineTo(L+14,i*11-13); c.lineTo(L+14,i*11-2); c.lineTo(-14,i*11+11); c.fill(); }
  strokes(B,ombre,{a:-.9,gap:2.7,w:1.1,al:.42,len:11}); c.save(); c.translate(-1.8,-2.2); c.globalCompositeOperation='source-atop'; c.restore(); strokes(B,clair,{a:-.8,gap:6.5,w:1.1,al:.7,len:9}); grain(-20,-20,L+40,70,.4); c=pr;
  c.save(); c.translate(x,y); c.scale(z,z); c.translate(L/2,30); c.rotate(rot); c.translate(-L/2,-30); tr(w+9,PAP); tr(w+3,ENC); c.drawImage(e,-P,-P,L+P*2,30+P*2); c.restore(); return L*z; }
let NG; const nuage=(x,y,z)=>{ NG=NG||cumulus(); put(NG,x,y,z); };
const saut=(pts)=>{ const q=smooth(pts,false,2); for(let i=0;i<q.length-4;i+=7) line(q.slice(i,i+4),ENC,1.5,.8,.1); };
const LAG={fond:'#2bb5a8',ombre:'#0e5f59',clair:'#a5ece2'}, COR={fond:'#f0664a',ombre:'#93281a',clair:'#ffc4b2'}, SOL={fond:'#ffc63e',ombre:'#b06f10',clair:'#fff0b8'}, BLA={fond:NUA,ombre:'#93a3cc',clair:'#ffffff'};
const TITRES={
 // A : les lettres sautent par-dessus le nuage qui sert de trait d'union
 a:{w:418,h:124,dessin(){ let x=0; const y1=[36,28,17,8,4]; [...'SAUTE'].forEach((k,i)=>{ x+=lettre(k,x,y1[i]+38,{...COR,rot:[-.16,-.12,-.08,-.04,0][i]})+15; }); nuage(x+12,80,.3); x+=36; [...'NUAGE'].forEach((k,i)=>{ x+=lettre(k,x,[4,8,17,28,36][i]+38,{...LAG,rot:[0,.04,.08,.12,.16][i]})+15; }); saut([[118,30],[140,8],[186,-2],[234,8],[258,30]]); trace3(188,34,4.6,{psi:.55,bank:.1,deb:0},0); }},
 // B : lettres en nuage, bien rondes, sur deux lignes
 b:{w:318,h:142,dessin(){ let x=4; [...'SAUTE'].forEach((k,i)=>{ x+=lettre(k,x,10+[3,0,2,-1,1][i],{...BLA,w:11,z:1.2,rot:[-.06,.03,-.02,.03,-.03][i]})+19; }); x=64; nuage(28,112,.36); [...'NUAGE'].forEach((k,i)=>{ x+=lettre(k,x,76+[1,-1,2,0,-1][i],{...[COR,COR,COR,COR,COR][i],w:10.5,z:1.2,rot:[.03,-.03,.02,-.02,.05][i]})+18; }); }},
 // C : lettres taillées dans la voile, posées sur un grand cumulus
 c:{w:272,h:158,dessin(){ nuage(122,150,1.36); const r=['#2bb5a8','#fffaf0','#f0664a']; let x=8; [...'SAUTE'].forEach((k,i)=>{ x+=lettre(k,x,14+Math.abs(i-2)*3,{...LAG,ombre:'#24505c',raies:r,w:10.5,z:1.22,rot:(i-2)*.035})+18; }); x=6; [...'NUAGE'].forEach((k,i)=>{ x+=lettre(k,x,74+Math.abs(i-2)*3,{fond:ENC,ombre:'#1b2438',clair:'#7f8fb0',w:10,z:1.22,rot:(i-2)*.035})+18; }); }},
};
function icones(k,n){ const e=canvas(n,n),pr=c; c=e.getContext('2d'); c.scale(n/200,n/200); const fd={a:'#ffc63e',b:'#5fb2de',c:'#8fcdea'}[k]; c.fillStyle=fd; c.fillRect(0,0,200,200); seed(5); hatch([[0,0],[200,0],[200,200],[0,200]],{a:'#ffe08a',b:'#a4d8f0',c:'#c9e9f5'}[k],{a:-.1,gap:9,al:.7,w:3,len:50});
  if(k==='a'){ nuage(100,172,.92); saut([[14,132],[40,70],[100,44],[160,70],[186,132]]); c.save(); c.translate(100,96); trace3(0,0,8.2,{psi:.55,bank:.1,deb:0},0); c.restore(); }
  if(k==='b'){ nuage(100,196,1.35); c.save(); c.translate(100,118); trace3(0,0,13,{psi:.55,bank:.12,deb:.9,pas:1.2},0); c.restore(); }
  if(k==='c'){ nuage(100,204,1.25); c.save(); c.translate(98,140); trace3(0,0,14.5,{psi:.4,bank:.1,deb:0},0); c.restore(); }
  grain(0,0,200,200,.35); c=pr; return e; }
const titreDe=k=>{ seed(77); return sprite(TITRES[k].w,TITRES[k].h,3,16,8,()=>TITRES[k].dessin(),.2); };
async function planche(){ E=ENVS.midi; D=0; const ciel=skyArt(900,360),dec=scenery(); D=0; for(const k of 'abc'){ const s=2,W=660,H=300,e=canvas(W*s,H*s),x=e.getContext('2d'); x.scale(s,s); x.drawImage(ciel.e,0,0,W,H); x.drawImage(dec.far.e,-200,120,dec.far.w,dec.far.h); x.drawImage(dec.mid.e,-120,205,dec.mid.w,dec.mid.h); const t=titreDe(k),z=Math.min(400/t.w,215/t.h); x.drawImage(t.e,25+(400-t.w*z)/2,Math.max(18,(225-t.h*z)/2),t.w*z,t.h*z); x.save(); x.beginPath(); x.roundRect(476,62,140,140,32); x.clip(); x.drawImage(icones(k,420),476,62,140,140); x.restore(); document.body.append(e); e.style.width='660px'; e.dataset.k=k; await envoyer('proposition-'+k+'.png',await blob(e,'image/png')); } window.TERMINE=true; }
