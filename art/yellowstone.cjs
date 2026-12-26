'use strict';

// Yellowstone • three plates for the geothermal chapter. All dimensions are in
// a 1600 × 900 view. Keep the second stop aligned to the sign at (900, 540).
module.exports = function yellowstone(scene) {
  if (![0, 1, 2].includes(scene)) throw new RangeError('Expected a frame from 0 to 2');
  let seed = 62;
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const { cos, sin, abs, PI, round } = Math;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const f = t => Math.round(t * 10) / 10;
  const xy = (x,y) => f(x)+','+f(y);
  const pt = p => xy(...p);
  const mix = (a,b,t) => a+(b-a)*t;
  const interp = (p,q,t) => [mix(p[0],q[0],t),mix(p[1],q[1],t)];
  const opacity = a => a===1 ? '' : ' opacity="'+a+'"';
  const fill = c => c[0]==='@' ? 'url(#'+c.slice(1)+')' : c;
  let svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="900" viewBox="0 0 1600 900">';
  const put = s => {svg+=s};
  const path = (d,c,a=1) => put('<path d="'+d+'" fill="'+fill(c)+'"'+opacity(a)+'/>');
  const poly = (ps,c,a=1) => path('M'+ps.map(pt).join(' ')+'Z',c,a);
  const line = (d,c,w,a=1) => put('<path d="'+d+'" fill="none" stroke="'+fill(c)+'" stroke-width="'+f(w)+'"'+opacity(a)+'/>');
  const circle = (x,y,r,c,a=1) => put('<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+fill(c)+'"'+opacity(a)+'/>');
  const rect = (x,y,w,h,c,a=1) => put('<path d="M'+xy(x,y)+'h'+f(w)+'v'+f(h)+'h-'+f(w)+'Z" fill="'+fill(c)+'"'+opacity(a)+'/>');
  const begin = (t='',a=1) => put('<g'+(t?' transform="'+t+'"':'')+opacity(a)+'>');
  const end = () => put('</g>');
  function grad(id,stops,kind='v') {
    const tag = kind==='r'?'radialGradient':'linearGradient';
    const dir = kind==='v'?' x2="0" y2="1"':kind==='d'?' x2="1" y2="0.45"':'';
    put('<'+tag+' id="'+id+'"'+dir+'>');
    stops.forEach((s,i)=>{
      let [c,a='1',pos=i/(stops.length-1)]=s.split('/');
      put('<stop offset="'+pos+'" stop-color="#'+c+'" stop-opacity="'+a+'"/>');
    });
    put('</'+tag+'>');
  }
  put('<defs>');
  grad('sky',['599299','91bbba/1/.32','fddeb2/1/.74','f5c492']);
  grad('halo',['fffccb/.97','fff4c1/.65','ffda94/0'],'r');
  grad('fog',['fbf6cd/0','fff2c8/.86','fef8d1/0']);
  grad('ice',['ffffea/.86','d5f0d9/.53','a3e6db/0']);
  grad('cloud',['fff2cd','eae9cb/0']);
  grad('flats',['c8d5b9','e7c592','c07951','814830']);
  grad('rust',['efc16e','c26230','973f2c']);
  grad('ochre',['f8dfa3','ffb344','ed7e30']);
  grad('Gold',['ffeba1','ffe08b','ffc456']);
  grad('glass',['f8f2cd','cceab8','85ddbf']);
  grad('jade',['c4f1d8','65d9c6','34bfb9']);
  grad('aqua',['64d7c7','15b2b7','168eaa']);
  grad('pool',['185479','126399','118eae','39bdbd'],'r');
  grad('rim',['fffadb/0','ffe599/.8','fff7ce/0']);
  grad('rail',['db9a59','8f4c30','58382a'],'d');
  grad('hills',['497474','82a19a']);
  grad('boards',['dead74','aa6843','774932']);
  grad('stem',['7c4931','412922']);
  grad('pale',['fff7d7/.96','fcf7d8/.61','fff3cc/0'],'r');
  grad('sunlight',['ffdc9c/.44','fbe1a3/0'],'r');
  grad('shade',['1d342f/0','183e3c/.05','183235/.52']);
  // Branch silhouettes share a single definition per species and aspect.
  for(let j=0;j<5;j++) {
    put('<g id="p'+j+'">');
    path('M-1.1 0L0 -100 1.6 0Z','currentColor');
    let d='',lit='';
    const width=9+j*1.3;
    for(let i=0;i<15;i++) {
      const y = -101+i*5.35;
      for(const side of [-1,1]) {
        const w = (2+width*Math.pow(i/14,.75))*(.65+.51*rnd())*side;
        d+='M0 '+f(y)+'l'+xy(w*.56,6.3)+' '+xy(-w*.12,-.24)+' '+xy(.56*w,4.4)+' '+xy(-w*.32,-.5)+' '+xy(.48*w,3.7)+' '+xy(-w*1.16,-3)+'Z';
        if(side>0) lit+='M0 '+f(y+1)+'l'+xy(w*.99,9.5)+' '+xy(-w*.82,-5)+'Z';
      }
    }
    path(d,'currentColor');
    path(lit,'#face7e',.18);
    put('</g>');
  }
  // Two scales of stippled block-print texture. Tiling keeps output small.
  put('<pattern id="grain" width="154" height="157" patternUnits="userSpaceOnUse">');
  for(const c of ['#fff1cd','#0e3545']) {
    let d='';
    for(let i=0;i<525;i++) d+='M'+round(154*rnd())+' '+round(157*rnd())+'h'+(i%8===1?2:1)+'v1h-'+(i%8===1?2:1)+'Z';
    path(d,c,.17);
  }
  put('</pattern></defs>');
  const pine = (x,y,height,id) => put('<use xlink:href="#p'+id+'" transform="translate('+xy(x,y)+') scale('+(round(height*10)/1000)+')"/>');
  const sunX=[1066,1197,952][scene], sunY=[158,140,121][scene];
  rect(0,0,1600,480,'@sky');
  circle(sunX,sunY,485,'@halo');
  circle(sunX,sunY,scene===0?52:66,'#fff9d2');
  // The same mountain saddle and line of sun remain visible across the turn.
  const dx=[0,131,-114][scene];
  begin('translate('+dx+' 0)');
  path('M-330 148 Q-120 124 35 125 Q168 94 286 123 L490 139 298 141 594 167 188 144 -80 154ZM332 185Q482 183 596 168 Q742 175 809 188 L621 183 563 193Z','#fff1ca',.48);
  path('M939 185Q1030 185 1134 177 C1224 150 1247 173 1324 146 C1445 101 1505 144 1572 112 L1898 99 1910 149 1581 142 1500 170 1720 168 1516 188Z','#fff4cf',.75);
  path('M110 88L282 85Q365 63 486 87L691 111 453 101 370 95 441 110ZM1227 61Q1459 53 1594 8L1906 0 1692 70 1521 53Z','#fff5d9',.32);
  for(let i=0;i<25;i++) {
    let x=rnd()*1880-152, y=97+rnd()*130;
    path('M'+xy(x,y)+'l'+xy(77+rnd()*165,-3-rnd()*4)+' 41,2Z','#fff7dc',.28);
  }
  // Linear profiles with smaller breaks cut into the skyline.
  function ridge(controls,shade,rough,fall) {
    const ps=[], lineY=[];
    for(let i=1;i<controls.length;i++){
      const p=controls[i-1], q=controls[i];
      const steps=Math.ceil((q[0]-p[0])/6);
      for(let k=0;k<steps;k++) {
        let [x,y]=interp(p,q,k/steps);
        y+=rough*(.48*sin(x*.091)+rnd()-.5);
        ps.push([x,y]);
        if (x>0) lineY[Math.floor(x)]=y;
      }
    }
    poly([...ps,[1920,fall],[-300,fall]],shade);
    return x=>{for(let i=0;i<9;i++) if(lineY[Math.floor(x)+i]) return lineY[Math.floor(x)+i];return 320;};
  }
  ridge([[-300,205],[-2,159],[134,212],[191,184],[301,235],[441,182],[506,213],[574,207],[672,251],[794,200],[872,239],[1014,210],[1155,263],[1337,216],[1410,222],[1580,162],[1716,224],[1920,122]],'#97ada2',5,440);
  path('M441 177L556 232 472 210 448 215 403 244 418 206ZM794 197L875 237 826 221 829 242 805 220 774 229ZM1023 213L1157 266 1071 252 1003 223Z','#f7dfac',.54);
  ridge([[-300,217],[-2,250],[177,182],[258,238],[340,214],[430,263],[594,205],[643,221],[705,181],[793,240],[839,246],[949,287],[1089,254],[1222,277],[1430,228],[1491,231],[1588,199],[1716,241],[1920,155]],'@hills',6,444);
  path('M705 181L738 205 751 207 798 239 833 245 902 277 796 259 724 229 736 246 723 241 707 212 701 224 683 219ZM594 205L660 233 607 222 630 248 598 232 585 235ZM177 182L259 234 201 218 228 252 188 222 175 225Z','#f9d9a4',.62);
  path('M791 240L840 248 945 284 856 265 817 257ZM630 226L705 181 650 248 697 233 574 306 653 227ZM334 214L256 243 200 308Z','#43636d',.48);
  rect(-300,229,2180,135,'@fog',.57);
  const y0 = scene===0?42:scene===1?-21:-12;
  begin('translate(0 '+y0+')');
  ridge([[-320,218],[49,231],[166,240],[314,276],[395,270],[478,302],[619,258],[733,284],[871,279],[1028,310],[1333,261],[1436,288],[1572,242],[1805,211],[1920,228]],'#54807c',8,420);
  path('M-240 293Q335 277 533 283C642 280 723 298 779 314Q479 299 205 377ZM800 312Q929 307 1163 285T1930 232L1920 320Z','@ice',.64);
  const baseY = (x)=>315-72*Math.pow(abs((x-800)/975),1.7) + 15*sin(.009*x)+8*cos(x*.017);
  put('<g color="#38645f">');
  let ps=[];
  for(let x=-180;x<1830;x+=5+rnd()*4) {
    const y=baseY(x);
    pine(x,y+14,17+15*rnd(),round(rnd()*3));
    ps.push([x,y]);
  }
  poly([...ps,[1920,420],[-211,420]],'#38645f');
  end();
  rect(-200,267,2100,144,'@fog',.72);
  // Irregular groups of lodgepole pine, mirrored below the edge of the flats.
  for(let j=0;j<2;j++) {
    put('<g color="'+(j?'#204443':'#396562')+'">');
    const shift = j*16;
    let p=[];
    for(let x=-200;x<1850;x+=7+7*rnd()) {
      const y=352+shift+5*cos(.019*x)+4*sin(.008*x);
      const h=(.35+1.65*Math.pow(abs(x-840)/1100,1.3))*(36+25*rnd()+17*cos(x*.019)+12*sin(x*.064+3*j));
      pine(x,y+10,h+12,round(rnd()*4));
      p.push([x,y-3]);
    }
    poly([...p,[1900,427],[-232,427]],j?'#244845':'#396562');
    end();
  }
  path('M-250 299Q18 380 400 339C606 312 800 349 987 342C1200 321 1385 317 1630 350L1899 355 1800 403 -200 391Z','@ice',.44);
  circle(1066,sunY,292,'@sunlight');
  end();
  end();
  const edge = 378+y0;
  put('<defs><clipPath id="shore"><rect y="'+edge+'" width="1600" height="900"/></clipPath></defs>');
  put('<g clip-path="url(#shore)">');
  rect(0,edge,1600,900-edge,'@flats');
  rect(0,edge-38,1600,86,'@fog',.62);
  const [cx,cy,rx,ry] = [[810,553,564,121],[1110,472,569,94],[747,552,942,170]][scene];
  for(let i=0;i<200;i++) {
    const x=1700*rnd()-100,y=edge+rnd()**2*(918-edge),size=2+(y-edge)/67;
    path('M'+xy(x,y)+'l'+xy(size*(2+rnd()*27),-rnd()*size)+' '+xy(-size*14,size*.78)+'Z',pick(['#554739','#dfdfbb','#ffdf9e','#a34328','#fff9c7']),pick([.35,.56,.29]));
  }
  // Nested irregular contours give way to finger-like outflows across the basin.
  function shape(q,t) {
    const k=Math.max(0,q-.64);
    const r=q*(1+sin(3*t+1)*.038+.022*cos(7*t)+.018*sin(9*t)+(.006+.032*k)*(cos(t*17+q*5)+sin(t*19)+.58*cos(37*t+q*4)+.46*sin(t*57+q*6)));
    return [cx+rx*r*(cos(t)-.08*sin(t)*sin(t)),cy+ry*r*sin(t)*(.93+.09*sin(t))];
  }
  function ring(r,c) {
    const p=[];
    for(let i=0;i<250;i++)p.push(shape(r,PI*i/125));
    poly(p,c);
  }
  ring(1.26,'@rust');
  for(let i=0;i<120;i++) {
    const t=2*PI*(i+rnd())/120;
    const brush=.005+rnd()**1.4*.053;
    const l=1.13+rnd()**2*(sin(t)<-.35?.19:1.89);
    let a=[],b=[];
    for(let j=0;j<=11;j++) {
      const k=j/11, q=mix(.88,l,k);
      const u=t+.012*sin(j*1.2+t*16)+.012*(j%2)+.02*k*cos(6*t);
      const w=brush*(1-k)*(.65+.35*rnd());
      a.push(shape(q,u-w)); b.push(shape(q,u+w));
    }
    poly([...a,...b.reverse()],pick(['#f29335','#aa4823','#feba56','#a64524','#e9bc74','#fcc475','#ffe7b9']),pick([.34,.74,.54]));
  }
  for(const [q,c] of [[1.11,'@ochre'],[1.035,'@Gold'],[.97,'@glass'],[.90,'@jade'],[.802,'@aqua'],[.713,'@pool']])ring(q,c);
  for(let i=0;i<77;i++){
    const q=.67+rnd()*.55, u=6.28*rnd(),k=.008+.035*rnd();
    let d='M'+pt(shape(q,u));
    for(let j=1;j<9;j++) d+=' '+pt(shape(q,u+j*k));
    line(d,pick(['#fdf6b7','#fff6d7','#ffefe0']),.8+.8*rnd(),.39);
  }
  // Light scattered by the thermal water and the sun's path across the flats.
  for(let i=0;i<270;i++) {
    const x=rnd()*2-1,y=(rnd()*2-1)*Math.sqrt(1-x*x);
    path('M'+xy(cx+x*rx*.89,cy+y*ry*.87)+'l'+xy(2+rnd()**3*45,-rnd()*1.3)+' -4,1.4Z',pick(['#ffedc0','#76edd9','#fffce0','#f5e6b7']),.49);
  }
  for(let i=0;i<163;i++){
    const y=edge+(cy-edge+ry*1.45)*rnd();
    const x=sunX+(rnd()-rnd())*(y-edge+56)*.72;
    path('M'+xy(x,y)+'l'+xy(3+27*rnd()**2,-1)+' -8,2Z','#fff7c6',.78);
  }
  end();
  rect(0,edge-21,1600,43,'@fog',.48);
  for(let i=0;i<32;i++){
    const x=rnd()*1650-130,y=edge+rnd()*13-7;
    path('M'+xy(x,y)+'l'+xy(20+190*rnd(),-.85)+' -7,2.5Z','#fff0c7',.65);
  }
  function plume(x,y,s,a,flip=1) {
    begin('translate('+xy(x,y)+') scale('+f(s*flip)+' '+f(s)+')',a);
    path('M-132 38C-190-11-57-2-91-62C-101-85-192-83-190-141C-189-163-226-175-263-176C-292-180-253-234-351-248C-258-246-277-203-202-202Q-108-203-107-150C-101-100 3-139 19-72Q22-32 124-23L161 19Z','@ice',.75);
    path('M-236 4Q-166-38-80-44C-164-111-36-116-160-189Q-78-176-56-131C-40-100-53-111-5-97C34-81 28-44 71-53Q144-71 173 10Z','@ice',.74);
    circle(-65,-90,105,'@pale',.47);
    circle(18,-43,91,'@pale',.41);
    path('M-30-5C-92-65 72-85 -127-127C-10-124 85-95 38-45Q31-34 163-21L213 33Z','@cloud',.8);
    path('M-385-176Q-262-151-242-90C-235-56-113-78-132-6C-135 2-26-8-34 8Q-150-52-207-57C-324-65-254-145-385-176Z','#fffbdc',.54);
    path('M-477 18Q-397-22-263-25T-80-31Q58-38 174 12L399 44 -415 77Z','@ice',.68);
    end();
  }
  if(scene===0) {
    plume(1302,457,.45,.93); plume(549,484,.6,.92); plume(973,486,1.1,.93);
    plume(258,470,.46,.62,-1);
  } else if(scene===1) {
    plume(1510,422,1,.93); plume(880,421,.7,.87); plume(482,404,.6,.85);
  } else {
    plume(1301,430,1.4,.92); plume(678,471,1.3,.97); plume(252,485,1,.82);
    plume(1499,641,1.7,.73); plume(432,648,1.55,.85);
    plume(999,554,.65,.58);
  }
  // A pair of tiny silhouettes provide scale near the mountain skyline.
  for(const [x,y,r] of [[579,119,10],[618,107,8],[632,120,5]]) {
    begin('translate('+xy(x+dx,y)+') scale('+f(r/10)+')');
    path('M-16 -3Q-4 -3 0 1Q7 -5 14 -5Q4 -2 0 4Q-8 -2 -16 -3Z','#285053',.82);end();
  }
  // Two edge lines in screen perspective; each pier shares its top with the handrail.
  function bridge(L,R,N) {
    const hz=scene===0?397:370;
    const cut=(p,t)=>[p[0],hz+(p[1]-hz)*(1-t)];
    const deck=(p,q,u)=>{
      const z=(q[1]-hz)/(p[1]-hz);
      return interp(p,q,u/(u+z*(1-u)));
    };
    const h=scene===0?.145:.615;
    for(let j=L.length-2;j>=0;j--){
      const A=L[j],B=R[j],C=L[j+1],D=R[j+1];
      const n=N[j];
      poly([cut(A,-.047),cut(B,-.047),cut(D,-.047),cut(C,-.047)],'#322d25');
      poly([A,B,D,C],'@boards');
      for(let i=0;i<n;i++){
        const a=deck(A,C,i/n),b=deck(B,D,i/n), c=deck(A,C,(i+.95)/n),d=deck(B,D,(i+.95)/n);
        poly([a,b,d,c],pick(['#f7be73','#b27f54','#ebbc83','#dba369','#905330']),.71);
        line('M'+pt(a)+' '+pt(b),'#512b21',Math.max(.6,(a[1]-hz)*.004),.74);
        if(scene===1&&j===0) {
          for(let k=0;k<6;k++){
            const u=.98*rnd(), v=.21+rnd()*.5;
            let p=interp(interp(a,c,v),interp(b,d,v),u);
            line('M'+pt(p)+'h'+f((a[1]-hz)*rnd()*.55),'#6b3924',rnd()*1.6,.4);
          }
        }
      }
      for(const [p,q,sign] of [[A,C,-1],[B,D,1]]) {
        const nPost = Math.ceil(n/6);
        for(let i=nPost;i>=0;i--) {
          const a=deck(p,q,i/nPost),b=cut(a,h+.025),w=(a[1]-hz)*h*.077;
          const [x,y]=a;
          if(sign===1) poly([a,[x-5*w,y],[x-19*w,y+6*w],[x-14*w,y+6*w]],'#3b2b20',.48);
          rect(x-w,b[1],w*2,y-b[1]+w*.6,'@stem');
          rect(x+w*.35,b[1],w*.67,y-b[1],'#eda559');
        }
        for(const k of [h*.35,h]) {
          poly([cut(p,k),cut(q,k),cut(q,k-h*.114),cut(p,k-h*.114)],'#5a3927');
          poly([cut(p,k),cut(q,k),cut(q,k+h*.04),cut(p,k+h*.04)],'#ffce80');
        }
      }
    }
  }
  if(scene===0){
    bridge([[960,1010],[147,701],[106,527],[326,465]],[[1755,893],[259,640],[164,534],[350,472]],[86,24,18]);
    path('M0 652L68 683 111 734 196 774 236 838 306 869 330 901 0 900ZM1340 904L1412 853 1428 821 1493 781 1551 781 1602 742V900Z','#1a3931');
    for(const side of [-1,1]){
      put('<g color="#173c36">');
      for(let j=0;j<20;j++){
        const x=side<0? -25+338*rnd():1298+rnd()*330;
        const y=925+150*rnd();
        pine(x,y,(109+420*Math.pow(abs(x-800)/841,4))*(.52+rnd()*.63),2+round(rnd()*2));
      }end();
    }
    put('<g color="#122e2c">');pine(20,938,884,3);pine(137,919,536,2);pine(1531,948,620,4);pine(1640,898,753,2);end();
  } else if(scene===1) {
    bridge([[-940,1040],[126,513],[112,474],[612,396]],[[2070,1000],[516,506],[451,487],[626,404]],[43,12,29]);
    begin('translate(900 540) rotate(-3)');
    rect(-21,35,52,62,'#422c21');
    rect(14,35,17,60,'#a2693e');
    path('M-117-72L108-72 121-65 121 74 113 80 -108 80 -117 72Z','#402e26');
    rect(-117,-72,225,144,'@rail');
    rect(-117,-72,225,6,'#f3bf7b');
    rect(-105,-59,201,119,'#ffe5a7');
    rect(-102,-56,195,113,'#19484a');
    for(const x of [-93,84])for(const y of [-46,46])circle(x,y,2.4,'#f5c47b');
    begin('translate(-4 0)');
    circle(0,-11,31,'#f7ad59');
    path('M-81 13L-47-15 -34-11 -11-27 23 4 44-14 82 13V35H-82Z','#19484a');
    path('M-81 13L-47-15 -34-11 -11-27 23 4 44-14 82 13H72L44-7 23 12 -11-19 -34-4 -47-8 -73 13Z','#fff1c5');
    for(let y=21;y<42;y+=9) {
      let w=72-(y-21)*2.4; line('M-'+f(w)+','+y+'H'+f(w),'#8eded0',3.4);
    }
    end();end();
  }else{
    path('M-20 728L1640 940V990L-20 817Z','#402a22');
    path('M-22 712L1598 928L1600 943L-22 735Z','#eab776');
    path('M-22 736L1600 943V955L-22 747Z','#9a603a');
    for(const x of [102,986]) {
      begin('translate('+xy(x,705+x*.129)+')');
      rect(-35,0,68,180,'@stem');rect(19,0,14,180,'#8d5535');
      path('M-35 0L-22-9 45-2 33 10Z','#dfa261');circle(-6,48,6,'#211d1b');end();
    }
  }
  rect(0,645,1600,255,'@shade',.52);
  rect(0,0,1600,900,'@grain');
  return svg+'</svg>';
};
