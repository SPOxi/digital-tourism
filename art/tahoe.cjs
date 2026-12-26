/* Lake Tahoe • three original colour plates. All coordinates are in the 1600 × 900
   picture plane. The pole grips in the second plate are centred at (800,396).
   Only the viewpoint and the foreground change. The same saddle, sun and bay
   connect the three views. No font, bitmap, network request or package needed. */
'use strict'

module.exports = function tahoe(scene) {
  if (![0, 1, 2].includes(scene)) throw new RangeError('Tahoe plate must be 0, 1 or 2')
  let seed = 72
  const rnd = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  const int = (a, b) => Math.round(a + (b - a) * rnd())
  const out = []
  const add = str => out.push(str)
  const fade = alpha => alpha === 1 ? '' : ' opacity="' + alpha + '"'
  const open = (attrs = '') => add('<g ' + attrs + '>')
  const end = () => add('</g>')
  const group = (x, y, k = 1, h = k) => open('transform="translate(' + x + ' ' + y + ') scale(' + k + ' ' + h + ')"')
  const path = (d, color, a = 1) => add('<path d="' + d + '" fill="' + color + '"' + fade(a) + '/>')
  const line = (d, color, w, a = 1) => add('<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '"' + fade(a) + '/>')
  const rect = (x, y, w, h, f, a = 1, r = 0) => add('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + fade(a) + '/>')
  const dot = (x, y, r, f, a = 1) => add('<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + fade(a) + '/>')
  const use = (id, x, y, k, rev = false) => {
    k = +k.toFixed(3)
    add('<use xlink:href="#' + id + '" transform="translate(' + x + ' ' + y + ') scale(' + (rev ? -k : k) + ' ' + k + ')"/>')
  }
  const gradient = (name, colors, diagonal = false) => {
    add('<linearGradient id="' + name + '" x2="' + (diagonal ? 1 : 0) + '" y2="1">')
    colors.forEach((c, i) => add('<stop offset="' + Math.round(100 * i / (colors.length - 1)) + '%" stop-color="#' + c + '"/>'))
    add('</linearGradient>')
  }
  const coord = points => points.map(p => p.join(' ')).join('L')
  const deep = '#142f3b', ink = '#193c48', gold = '#fff0ce'
  add('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="900" viewBox="0 0 1600 900"><defs>')
  gradient('sky', ['35778c', '79b0bb', 'b5d5cd', 'fce1b7', 'f3b187'])
  gradient('lake', ['92bec4', '3b95a7', '137f96', '156e83', '194c62'])
  gradient('ridge', ['42677f', '6c93a4', 'acc5c4'])
  gradient('woods', ['1f5160', '346c74', '698f90'])
  gradient('drift', ['fff5d8', 'fff5e1', 'e5ece1', 'afcdd6'], true)
  gradient('shade', ['abc9d2', '75a0b7', '4c7c95'], true)
  gradient('gleam', ['ebf2ea', 'fff9db', 'ffd3a7'], true)
  add('<radialGradient id="glow"><stop stop-color="#fff5cf"/><stop offset=".3" stop-color="#ffe0a3" stop-opacity=".6"/><stop offset="1" stop-color="#ffce9f" stop-opacity="0"/></radialGradient>')

  // A repeating, two-colour lithographic tooth. No full-screen noise filter.
  add('<pattern id="paper" width="103" height="113" patternUnits="userSpaceOnUse">')
  for (let j = 0; j < 2; j++) {
    let d = ''
    for (let i = 0; i < 360; ++i) d += 'M' + int(0, 103) + ' ' + int(0, 113) + 'h' + (i % 8 === 0 ? 2.6 : .9)
    line(d, j ? '#fff6db' : '#27344a', 1, j ? .24 : .14)
  }
  add('</pattern>')

  // Branch fans drawn from the top down. Different bough lengths and offset
  // snow caps break the symmetry of the firs along the trail.
  function spruce(id, snow, lit, simple) {
    open('id="' + id + '"')
    const under = lit ? '#2c5960' : '#163b45'
    const mid = lit ? '#497576' : '#23515a'
    const crown = lit ? '#709695' : '#356770'
    path('M-7 0L-2 -380L2 -380L9 0Z', lit ? '#425555' : '#192f37')
    path('M2 0L0 -349L6 -71L8 -1Z', lit ? '#c08055' : '#7d6551')
    for (let side of [-1, 1]) {
      group(0, 0, side, 1)
      for (let i = 0; i < (simple ? 9 : 15); ++i) {
        const r = i / (simple ? 8 : 14)
        const y = int(-397, -391) + Math.round(r * 279) + int(-5, 5)
        const w = Math.round((10 + 101 * r) * (.66 + .42 * rnd()))
        const h = int(25, 41) + Math.round(14 * r)
        const p = (u, v) => ' ' + Math.round(u * w) + ' ' + Math.round(y + v * h)
        path('M-3 ' + y + 'L' + p(.35, .32) + p(.31, .2) + p(.71, .65) + p(.72, .53) + p(1, .9) + p(.85, .87) + p(1.07, 1.17) + p(.63, .99) + p(.75, 1.23) + p(.36, 1.03) + p(.44, 1.4) + ' -3 ' + (y + h) + 'Z', under)
        if (!simple) path('M-1 ' + y + 'L' + p(.52, .51) + p(.66, .55) + p(.95, .93) + p(.5, .74) + p(.55, .89) + p(.16, .68) + ' -1 ' + (y + h) + 'Z', i % 3 && side > 0 ? crown : mid)
        if (rnd() < snow * (.74 + (i % 3) * .16)) {
          const cap = 'M-1 ' + y + 'Q' + p(.14, -.13) + p(.28, .12) + 'Q' + p(.51, .19) + p(.55, .36) + 'Q' + p(.83, .38) + p(.89, .64) + 'Q' + p(1.13, .77) + p(1.03, .91)
          path(cap + 'Q' + p(.94, 1.09) + p(.77, .81) + 'Q' + p(.49, .93) + p(.42, .69) + 'Q' + p(.21, .71) + p(.14, .5) + 'L-1 ' + (y + 18) + 'Z', side > 0 ? '#c0d6da' : '#82a7b8')
          if (!simple) path(cap + 'Q' + p(.81, .75) + p(.78, .65) + 'L' + p(.44, .54) + p(.27, .32) + 'L-1 ' + (y + 7) + 'Z', side > 0 && lit ? '#ffefcb' : '#d9e5df')
        }
      }
      end()
    }
    if (!simple) {
      for (let j=0;j<7;j++) {
        const a = j%2===0 ? 1 : -1
        group(a, -357+j*40, a*(.46+j*.095), .62+j*.065)
        path('M-14 8Q-6 -5 10 0L34 17L23 16L34 28L9 19L5 25L-16 12L-24 17Z',under)
        path('M-14 7Q-8 -4 4 -4Q15 -4 23 8L32 12Q20 14 14 10L5 13Z', a>0 ? '#bfd4d6' : '#91afc1')
        path('M-12 4Q-4 -8 9 -4L20 4L11 2L5 5Z', lit && a>0 ? '#fff0ce' : '#dce7df')
        end()
      }
    }
    path('M0 -404L6 -365L1 -370L-5 -350L-4 -374L-8 -368Z', under)
    end()
  }
  spruce('spruce', .8, true, false)
  spruce('fir', .66, false, false)
  spruce('reed', .49, false, true)
  spruce('mist', .46, true, true)

  // Enamel chair, wire rope grip, bent tube hanger, slatted seat and foot rail.
  if (scene === 0) {
    open('id="chair" stroke-linecap="round" stroke-linejoin="round"')
    line('M-14 -5L15 4', deep, 10)
    line('M-8 -4L11 2', '#8a9e9b', 3)
    dot(0, 5, 7, deep)
    dot(1, 6, 3, gold)
    line('M0 7L-5 27V84Q-5 97 -17 99L-64 101Q-78 101 -78 116L-79 166Q-79 179 -67 181L45 191Q63 192 63 180L63 120Q63 106 49 105L-14 100', deep, 8)
    line('M2 10L-3 28V80M-75 116V151M65 124V174M-9 99L46 102', '#cedad5', 2)
    line('M-72 157L-48 144L80 151V179L58 189M-47 145V181M76 153L77 179L-46 170L-76 178', deep, 5)
    path('M-69 162L-49 154L77 161L59 174L-68 167Z', '#ffb163')
    path('M-70 164L60 171L60 180L-70 174Z', '#bf4526')
    path('M-74 124Q-74 119 -69 119L54 127Q60 128 60 134V161L-74 153Z', deep)
    path('M-71 125Q-71 122 -67 122L53 130Q56 130 56 135V154L-71 146Z', '#da5432')
    path('M-71 123L55 130L55 134L-69 127Z', '#ffac5c')
    line('M-28 126V150M15 129V152M-67 143L51 150', '#9c3927', 2)
    line('M-57 189L-46 216L62 224L68 194M-44 218L16 223', deep, 5)
    line('M-44 215L53 222', '#c7dfda', 1.5)
    line('M-49 180V191M-47 190L-61 211M49 188V206', deep, 3)
    dot(-78, 144, 5, '#c1774c')
    dot(62, 150, 5, '#e1a467')
    end()
  }
  add('</defs>')

  // The horizon changes with the height of the observer.
  const horizon = [366, 420, 451][scene]
  const sun = [1014, 926, 911][scene]
  rect(0, 0, 1600, horizon + 2, 'url(#sky)')
  dot(sun, horizon - 175, 380, 'url(#glow)')
  dot(sun, horizon - 175, 58, '#fff6d9')
  function streak(x, y, w, h, a) {
    group(x, y, w, h)
    path('M0 0 Q.05 -.68 .32 -.72L.45 -.82L.36 -.62Q.58 -.72 .69 -.1L1 .23L.64 .2L.71 .47L.05 .08L-.31 .01Z', '#fff3d7', a)
    end()
  }
  for (const c of [[31, 84, 312, 24, .48], [314, 95, 123, 3, .57], [1190, 89, 418, 27, .56], [1290, 110, 182, 7, .65], [1038, 209, 337, 12, .66], [690, 174, 172, 7, .54], [115, 184, 517, 7, .52]]) streak(...c)
  for (let j = 0; j < 16; j++) {
    const x = int(0, 1660), y = int(horizon - 179, horizon - 85)
    path('M' + x + ' ' + y + 'l' + int(128, 351) + ' ' + int(-7, 6) + 'l-98 5Z', '#fff3d4', .4)
  }
  group(0, horizon)
  const arc = [[-10,-120],[114,-137],[202,-82],[372,-145],[401,-130],[476,-162],[555,-128],[625,-144],[701,-99],[774,-76],[836,-91],[922,-56],[1058,-109],[1160,-134],[1232,-153],[1284,-126],[1362,-135],[1441,-93],[1528,-153],[1620,-128]]
  const crags = [[-12,-210],[84,-191],[168,-218],[238,-172],[270,-183],[355,-137],[422,-92],[506,-137],[529,-130],[589,-166],[631,-126],[663,-118],[737,-65],[780,-84],[837,-62],[901,-37],[940,-48],[968,-47],[1033,-96],[1062,-90],[1112,-132],[1139,-123],[1207,-195],[1246,-153],[1286,-170],[1314,-149],[1362,-165],[1420,-111],[1572,-171],[1640,-144]]
  function range(peaks, near) {
    const edge = []
    for (let i = 1; i < peaks.length; i++) {
      const [x,y] = peaks[i-1], [x1,y1] = peaks[i]
      const n = Math.ceil((x1-x)/9), run = [[x,y]]
      for (let j = 1; j < n; ++j) run.push([Math.round(x + (x1-x)*j/n), Math.round(y + (y1-y)*j/n) + int(-6, 5)])
      run.push([x1,y1])
      edge.push(run)
    }
    const edgePath = 'M' + coord(edge.flat()) + 'L1630 2H-20Z'
    path(edgePath, near ? 'url(#ridge)' : '#99abac')
    edge.forEach(run => {
      const [x, y] = run[0], [x1, y1] = run[run.length-1], lit = y < y1
      const h = Math.ceil(-Math.min(y,y1) * (near ? .58 : .43))
      const face = 'M' + coord(run)
      const foot = []
      if (near) {
        path(face + 'L' + (x1-41) + ' -16L' + (x-30) + ' -25Z', lit ? '#a7bcc2' : '#254b65', lit ? .59 : .29)
      }
      for (let i=run.length-1;i>=0;--i) {
        const [a,b] = run[i]
        const drop = Math.round(h * (.13 + .69 * rnd()))
        foot.push([a-Math.round(drop * .86), Math.min(-18,b+drop)])
        if (drop>24) foot.push([a-14, b+9])
      }
      path(face+'L'+coord(foot)+'Z', near ? lit ? '#ffebc8' : '#bad1d6' : '#fff2cf', near ? .95 : .7)
      if (lit && near) path(face+'L'+(x1-33)+' '+(y1+16)+'L'+(x+4)+' '+(y+14)+'Z','#fff9dc',.73)
    })
  }
  range(arc,false)
  range(crags,true)
  // Snow gullies, with glacial blues in the shaded folds.
  path('M589 -165L567 -101L553 -105L523 -71L545 -115Z M1207 -194L1199 -131L1183 -112L1185 -140L1148 -100Z M168 -218L128 -136L111 -137L77 -102Z M1286 -170L1329 -113L1292 -130L1279 -154Z', '#ebf0dc', .86)
  path('M589 -164L608 -122L588 -131L584 -111L576 -99Z M1207 -192L1238 -131L1211 -150L1224 -116L1204 -130Z M168 -216L154 -171L150 -181L117 -139Z', '#477286', .75)
  path('M0 -105L112 -128L186 -112L233 -122L337 -77L365 -76L495 -33L541 -51L654 -38L744 -21L841 -29L903 -14L1028 -32L1064 -52L1140 -57L1167 -45L1274 -80L1320 -68L1413 -91L1508 -78L1610 -120V1H0Z','#548391')
  path('M0 -88L210 -63L405 -19L547 -19L733 -5L847 -12L895 -7L1005 -18L1175 -34L1311 -37L1450 -63L1600 -76V2H0Z','#7b9fa5')
  path('M0 -3L718 0L871 -4L866 -2L1600 -5V1H0Z', '#ffe7bd', .78)
  end()

  const waterHeight = 900 - horizon
  rect(0, horizon, 1600, waterHeight, 'url(#lake)')
  group(0, horizon, 1, [1,.82,.73][scene])
  path('M0 0H760L536 15L598 17L430 23L612 32L0 56ZM1600 0H946L1101 12L1033 19L1160 24L1010 42L1140 46L799 90L1490 66L1600 23Z', '#457887', .65)
  path('M1600 55L1000 96L1234 108L1076 123L839 137L1349 125L1322 111L1600 106Z M0 94L526 111L489 129L966 174L539 178L0 154Z', '#a4d5cc', .32)
  path('M0 117L685 207L624 216L480 202L757 248L908 258L730 263L952 285L126 270L0 196Z', '#239b9a', .81)
  for (let i=0;i<250;i++) {
    const x=int(0,1600), y=int(2,312)
    path('M'+x+' '+y+'l'+int(18,153)+' '+int(-3,2)+'l-18 '+(y>146 ? 2 : 1)+'Z',i%4 ? '#98cfc9' : '#235b76',.36)
  }
  for (let i=0;i<120;i++) {
    const y = int(2,267), dx = int(-1,1) * rnd() * (33+y*.39)
    const x = Math.round(sun - .23*y + dx)
    path('M'+x+' '+y+'l'+int(3,47)+' -1l-6 '+(i%4===1 ? 3 : 2)+'Z',gold, i<50 ? .92 : .5)
  }
  // Forested tongues of land. The first shoreline is reflected in the snowmelt.
  function cape(points, ground, scale, accent) {
    const reverse = points[0][0]>points[1][0], s=reverse?-1:1
    const [lastX,lastY]=points[points.length-1]
    const edge=[]
    for(let j=1;j<points.length;j++) {
      const [x,y] = points[j-1], [a,b] = points[j]
      for (let k=0;k<1;k+=6/Math.abs(a-x)) {
        let X=Math.round(x+(a-x)*k),Y=Math.round(y+(b-y)*k)
        edge.push([X,Y],[X+2*s,Y-int(2,scale)],[X+4*s,Y])
      }
    }
    const shore='L'+lastX+' '+lastY+'L'+points[0][0]+' '+(lastY+7)+'Z'
    path('M'+coord(edge)+shore,ground)
    line('M'+lastX+' '+lastY+'l'+(-s*85)+' 0l'+(-s*151)+' 5l'+(-s*265)+' 1',accent,2,.9)
    path('M'+lastX+' '+(lastY+4)+'l'+(-s*180)+' 10l'+(s*52)+' 3l'+(-s*352)+' 15v-14Z',ground,.47)
  }
  cape([[-5,-112],[79,-105],[137,-78],[267,-62],[315,-39],[476,-16],[535,3],[631,14],[725,33]],'#426b79',8,'#bedacb')
  cape([[1605,-139],[1469,-124],[1411,-95],[1308,-74],[1233,-25],[1187,-18],[1090,21],[1060,19],[1019,47]],'#426e78',9,'#e3e8cd')
  cape([[-5,-45],[146,-6],[222,17],[364,38],[436,59],[511,65],[612,87]],'#28566a',10,'#a7d9d3')
  cape([[1605,-30],[1539,-35],[1423,2],[1373,40],[1292,53],[1229,93],[1196,99],[1151,122]],'url(#woods)',12,'#ffebc5')
  cape([[-5,24],[166,73],[251,114],[380,120],[503,154],[637,173],[680,164],[725,196]],'#184955',16,'#89d4c3')
  path('M-6 192L719 196L653 218L690 222L476 235L608 263L327 241L0 246Z','#1d606d',.65)
  path('M1600 139L1440 161L1236 193L1138 220L1018 231L883 279L1001 262L938 294L1599 354Z','#63b5b5')
  cape([[1605,68],[1510,99],[1431,90],[1338,154],[1222,176],[1154,210],[1110,208],[1065,233]],'#1d4653',19,'#f3dcb6')
  end()

  // Ski slope and distant evergreen belts.
  function stand(start, stop, at, count, lo, hi, id, variance) {
    const step = (stop-start)/count
    for (let i=0;i<count;i++) {
      const x = Math.round(start + step*(i+rnd()))
      const y = Math.round(at(x)) + int(-variance,variance)
      use(id,x,y,lo+(hi-lo)*rnd(),rnd()>.5)
    }
  }
  function grove(yLeft, yRight, mid, depth, id) {
    const floor=x=>mid+(x<800 ? yLeft-mid : yRight-mid)*Math.pow(Math.abs(800-x)/800,1.4)
    const knots=Array.from({length:81},(_,i)=>[i*20,Math.round(floor(i*20))])
    path('M'+coord(knots)+'V900H0Z',id==='mist'?'#53818a':'#1a4752')
    stand(-5,1605,floor,110,.05,depth,id,11)
  }
  if (scene===0) {
    grove(582,532,751,.24,'mist')
    grove(628,596,794,.36,'reed')
    path('M0 608Q178 634 261 698T620 779Q810 831 1020 732T1600 605V900H0Z','url(#drift)')
    path('M0 651Q189 653 351 755L245 747Q394 798 704 808Q564 810 342 877L631 857L939 900H0Z','url(#shade)')
    path('M801 848Q1261 703 1600 684V900H1022L1358 831L1209 835L1321 773Z','#8ab2c1')
    stand(-50,550,x=>680+x*.28,24,.17,.64,'spruce',28)
    stand(1010,1650,x=>812-(x-1010)*.18,21,.26,.71,'fir',14)
    for (let i=0;i<4;i++) line('M'+(672+i*4)+' 906C671 884 972 860 880 836S'+(723+i*4)+' 820 881 788',i%2?'#fff6df':'#8ba9b4',2,.84)
    use('fir',84,1007,1.28)
    use('spruce',260,968,.81)
    use('fir',1506,963,1.43,true)
    use('spruce',1324,944,.88)
    // Two sides of a lift line converging at the wooded ridge.
    line('M-20 69Q842 323 1630 429',ink,2)
    function cableY(x,a,b,c,u,v,w) {
      const t = (x-a)/(b-a+Math.sqrt((b-a)**2+(c-2*b+a)*(x-a)))
      return Math.round((1-t)**2*u+2*t*(1-t)*v+t*t*w)
    }
    for (const [x,k] of [[244,.48],[694,.25],[975,.135],[1165,.082]]) use('chair',x,cableY(x,-20,842,1630,69,323,429),k)
    line('M-40 -176Q758 166 1630 424',deep,5)
    line('M-40 -179Q758 163 1630 421','#d4b883',1.2)
    for (const [x,k] of [[1445,.09],[1331,.15],[1189,.26],[997,.48],[691,1.21]]) use('chair',x,cableY(x,-40,758,1630,-176,166,424),k)
  } else {
    const close = scene===2
    grove(550,474,743,.26,'mist')
    grove(610,566,767,.34,'reed')
    if (!close) {
      path('M0 561Q236 607 457 691T812 698Q1077 642 1288 644T1600 562V900H0Z','url(#drift)')
      path('M0 612Q154 644 350 674Q465 689 658 744L488 734L602 786L497 768L699 884L0 900Z','url(#shade)')
      path('M0 602Q266 660 464 702L308 689L516 722L284 693Z','#e5eddf')
      path('M1600 595Q1372 596 1058 680L1303 651L1015 729L1212 699L1385 684L1405 730L930 891L1600 900Z','#b0cdd6')
      stand(-50,463,x=>645+x*.20,19,.21,.55,'spruce',17)
      stand(1090,1650,x=>690-(x-1090)*.13,23,.23,.64,'fir',13)
      use('spruce',107,675,1.42)
      use('fir',311,716,.79)
      use('spruce',1398,699,.94)
      use('fir',1553,697,1.39,true)
      path('M0 708Q285 672 496 750Q666 723 889 748Q1208 778 1599 665V900H0Z','url(#drift)')
      path('M1600 681L1040 873L1430 782L1172 874L1600 841Z M0 731L409 780L259 786L556 898H0Z','#96b5c6')
      for (const offset of [0,12]) {
        group(offset,0)
        line('M1123 920C1100 842 848 796 942 753S987 711 879 694','#7a9caf',4,.6)
        line('M1127 920C1104 842 852 796 946 753S991 711 883 694','#fff7e2',3,.79)
        end()
      }
      // Poles stand in dimples on the crown of the piste.
      for (const [x,y,lean] of [[751,391,-3],[849,401,3]]) {
        const k = x < 800 ? 1 : -1
        const tip = x + k*20
        path('M'+tip+' '+(y+383)+'l-445 79l42 5l407 -80Z','#507f99',.72)
        path('M'+(tip-31)+' '+(y+384)+'q19 -8 53 -2l-16 8h-41Z','#6592a5')
        open('transform="translate('+x+' '+y+') rotate('+lean+')"')
        line('M0 7V388',ink,10)
        line('M2 11V385','#e7e1c4',4)
        rect(-6,30,12,180,'#c63f22')
        rect(-2,30,6,180,'#fc6d34')
        for (let h of [52,61,117,179,197]) rect(-6,h,12,6,gold)
        rect(-6,208,12,7,ink)
        group(0,0,k,1)
        line('M-5 -31C-47 -23 -58 17 -32 60Q-24 72 -21 59L-8 -2',deep,9)
        line('M-7 -32C-39 -26 -46 6 -36 32','#9ba1a0',2)
        end()
        path('M-15 -33Q-16 -45 0 -45Q15 -45 15 -35L10 -22L12 21L17 37H-17L-11 24L-10 -23Z',deep)
        rect(-16,-44,32,12,'#ee5425',1,5)
        rect(-16,-32,32,4,'#ffba5b')
        for(let h=-16;h<24;h+=9) line('M-7 '+h+'l14 -4','#4d7072',2.7)
        rect(-17,33,34,9,'#f45428',1,3)
        path('M-20 353Q0 346 20 353L24 356Q0 365 -24 356ZM-5 349L-7 337H7L5 349Z',ink)
        line('M-17 352H18','#e86733',3)
        end()
        path('M'+(tip-19)+' '+(y+387)+'q23 -8 52 2l-13 8Z','#fff4da')
      }
    } else {
      path('M0 535Q352 636 642 679T962 656Q1172 605 1600 518V900H0Z','url(#drift)')
      path('M0 601Q297 604 550 705L503 708L701 787L549 757L460 900H0ZM1600 592Q1259 567 944 666L1134 640L1046 679L1255 662L821 900H1600Z','#84acbb')
      stand(-50,560,x=>598+x*.19,31,.23,.69,'spruce',25)
      stand(990,1660,x=>681-(x-990)*.1,32,.21,.68,'fir',23)
      for (const [x,y,k] of [[353,693,1.13],[497,711,.79],[1161,673,.99],[1056,658,.62],[1254,699,.84],[1480,707,1.53]]) use('spruce',x,y,k,x>900)
      path('M0 668Q295 684 565 747Q864 823 1056 751T1600 658V900H0Z','url(#drift)')
      path('M0 674L564 764L288 751L741 892L0 900ZM1600 681L1317 698L834 829L1253 767L741 900H947L1405 812L1285 900H1600Z','url(#shade)')
      for (const dx of [-7,8]) {
        group(dx,0)
        line('M887 687C766 713 697 740 809 786S691 879 531 846','#638da3',6,.88)
        line('M887 689C766 716 697 744 809 790S691 886 531 853','#fff3d9',4)
        end()
      }
      path('M466 807Q496 811 519 845L552 872Q511 863 489 838Z','#739cad')
      path('M463 810Q489 800 514 841Q497 818 480 825Z','#fff3cd')
      for (let i=0;i<55;i++) dot(int(452,558),int(784,850),int(1,4),'#fff8e0',.94)
      for (const [x,y,k] of [[359,803,1.5],[179,826,2.4],[-52,928,1.8],[1272,770,1.7],[1418,823,2.32],[1590,893,1.72]]) use(x===359 || x===1272?'spruce':'fir',x,y,k,x>900)
      path('M0 759Q194 762 320 820L284 816L502 900H0ZM1600 771Q1421 786 1158 886L1071 900H1600Z','#5c8a9e')
      path('M0 733Q182 774 364 832L251 809L88 784L127 804L0 789ZM1600 767Q1330 809 1191 875L1452 816L1401 852L1600 816Z','#d1e0d9')
    }
  }
  for (let i=0; i<130; i++) {
    const x=int(0,1600), y=int(738,911)
    path('M'+x+' '+y+'l'+int(4,42)+' '+int(-4,3)+'l-4 2Z', i%2 ? '#f9f4e5' : '#7398a7',.3)
  }
  rect(0,0,1600,900,'url(#paper)',.64)
  add('</svg>')
  return out.join('')
}
