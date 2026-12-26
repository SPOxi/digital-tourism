'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const list=window.JOURNEYS, num=k=>String(k).padStart(2,'0');
 const video=$('film'),viewer=$('viewer'),img=$('plate'),stage=$('stage'),frame=$('frame');
 const point=$('point');
 let active=0,trip=null,scene=0,mode='still',tall=false,done=false,tick=0,epoch=0,origin=null;
 const src=file=>'media/'+file;
 const stateText=(key,txt)=>{$(key).textContent=txt};
 let language='zh',verseKey='';
 const query=new URLSearchParams(location.search).get('lang');
 if(['zh','en'].includes(query))language=query;
 const both=(zh,en)=>language==='en'?en:zh;
 const enMode=()=>language==='en';
 const homeTitle=()=>'FUN.INST · '+both('数字旅游','Digital Journeys');
 const keyOf=t=>window.VERSES[t.id]||t.translation||{place:t.english,title:t.english,action:'Explore',names:['Arrival','Pause','Looking back'],alt:t.english,line:'A journey in three views.',note:'Storyboard study.',poems:[]};
 function make(tag,txt,cls){
   let e=document.createElement(tag);if(cls)e.className=cls;
   if(txt)e.textContent=txt;return e;
 }
 function pair(el,zh,en){
   el.replaceChildren();
   if(!enMode()){const a=make('span',zh,'cn');a.lang='zh-CN';el.append(a)}
   if(enMode()){const b=make('span',en,'en');b.lang='en';el.append(b)}
 }
 function showFront(i){
   active=(i+list.length)%list.length;
   const t=list[active],v=keyOf(t);
   $('mobileCover').srcset=src(t.tall||t.cover);
   $('landscape').src=src(t.cover);$('landscape').alt=both(t.description,v.alt);
   stateText('headline',enMode()?v.title:t.title);
   pair($('deck'),t.line,v.line);
   stateText('geo',enMode()?v.place:'');stateText('place',enMode()?'':t.place);
   $('geo').hidden=language==='zh';document.querySelector('.eyebrow i').hidden=true;
   stateText('counter',num(active+1)+' / '+num(list.length));
   $('begin').href='#trip/'+t.id;
 }
 function cards(){
   $('shelf').replaceChildren();
   for(const [i,t] of list.entries()){
    const v=keyOf(t),link=make('a',null,'card'),photo=make('div',null,'photo'),cover=make('img');
    link.href='#trip/'+t.id;const idx=i===0?1:0;cover.alt=both(idx?t.captions[idx]:t.description,v.views?.[idx]||v.alt);cover.loading='lazy';cover.src=src(t.shots[idx]);
    if(origin?.classList?.contains('card')&&origin.href===link.href)origin=link;
    photo.append(cover,make('b',num(i+1)));const info=make('div',null,'meta');
    const place=make('span'),type=make('span');
    pair(place,t.place,v.place);pair(type,t.label+(t.video?' · '+t.video.duration+' 秒':' · 三景'),t.video?'Film · '+t.video.duration+' s':'Storyboard · 3 views');
    info.append(place,type);
    const h=make('h3');pair(h,t.title,v.title);h.append(make('i','↗'));
    const note=make('p');pair(note,t.note,v.note);link.append(photo,info,h,note);$('shelf').append(link);
   }
 }
// None of the display strings double as controls or captions on the painting.
 const icons={
   close:'M5 5l14 14M5 19L19 5',next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',
   play:'M7 4l12 8-12 8Z',pause:'M8 5v14M16 5v14',
   again:'M4 10a8.3 8.3 0 1 1 1 7M4 4v6h6',
   read:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
   mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m-5 0l5-5',
   sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m2-9q6 6 0 12',
   tap:'M5 12a7 7 0 1 1 14 0 7 7 0 1 1-14 0m5 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
 };
 function control(id,icon,zh,en){
   const b=$(id),label=both(zh,en);
   b.setAttribute('aria-label',label);b.title=label;
   if(b.dataset.icon!==icon){
     b.dataset.icon=icon;
     b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[icon]+'"/></svg>';
   }
 }
 // A wash is local to the ink. Shot data chooses a free margin, never the focus point.
 const placement={
  'west-lake': ['right','right','left','right','right','left','left','right','left'],
  'yellowstone':['right','left','right'],
  'lake-tahoe':['right','left','right']
 };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const seven={start:0,step:1.12,fade:.64,delay:.12};
 function timing(t,n){
   const v=t.video,p=keyOf(t).poems;
   if(!v)return seven;
   const start=p[n][0],end=p[n+1]?.[0]??v.duration;
   const length=Math.max(.1,(start<v.pause&&end>v.pause?v.pause:end)-start);
   return {start,step:length*.16,fade:Math.min(.85,length*.092),delay:Math.min(.18,length*.02)};
 }
 function ink(el,t,n){
   const poem=keyOf(t).poems[n];
   el.hidden=!poem;
   if(!poem){el.replaceChildren();return}
   const [at,cn,en,zhp,enp]=poem;
   el.dataset.side=placement[t.id]?.[n]||'right';
   el.dataset.trip=t.id;el.dataset.shot=n;
   el.dataset.level=t.id==='west-lake'?n===0?'snow':n>=7?'interior':'night':'day';
   el.dataset.vertical=t.id==='west-lake'&&[0,1,2,3,7].includes(n)?'low':'high';
   el.setAttribute('aria-label',both(cn+'。'+zhp,en+'. '+enp.replaceAll(' / ',' ')));
   const lines=make('p',null,'lines '+(enMode()?'english':'brush'));
   lines.lang=enMode()?'en':'zh-CN';
   const rows=enMode()?enp.split(' / '):zhp.split(/[，。？！]/u).filter(Boolean);
   for(const row of rows)lines.append(make('span',row));
   el.replaceChildren(lines);
 }
 function reveal(el,t,time){
   const rows=el.firstElementChild?.children;
   if(!rows)return;
   for(let i=0;i<rows.length;i++){
     let x=reduced.matches?1:Math.min(1,Math.max(0,(time-t.start-t.delay-t.step*i)/t.fade));
     const opacity=String(Math.round(x*x*(3-2*x)*1000)/1000);
     if(rows[i].style.opacity!==opacity)rows[i].style.opacity=opacity;
   }
 }
 // Film uses the decoder clock. Stills use one short animation only on entry.
 function onPaper(el){
   let clock=0,raf=0;
   function paint(now){
    const time=(now-clock)/1000;
    reveal(el,seven,time);
    if(time<4.3&&!reduced.matches)raf=requestAnimationFrame(paint);
   }
   return {
    start(){cancelAnimationFrame(raf);clock=performance.now();paint(clock)},
    refresh(){cancelAnimationFrame(raf);paint(performance.now())},
    stop(){cancelAnimationFrame(raf)}
   }
 }
 const stillClock=onPaper($('verse')),bookClock=onPaper($('leafPoem'));
 const pages=list.flatMap(t=>keyOf(t).poems.map((p,n)=>({t,n})));
 const reader=$('reader'),leafVideo=$('leafVideo'),leafImage=$('leafImage');
 let leaf=0,reading=0;
 function newPage(change=0,refresh=false){
  leaf=(leaf+change+pages.length)%pages.length;
  const {t,n}=pages[leaf],v=keyOf(t),poem=v.poems[n];
  reader.setAttribute('aria-label',both(poem[1],poem[2]));
  ink($('leafPoem'),t,n);
  control('shut','close','关闭诗卷','Close poems');
  control('before','prev','上一首','Previous poem');control('after','next','下一首','Next poem');
  if(refresh){bookClock.refresh();return}
  const seq=++reading;
  const index=t.video?(t.id==='west-lake'?(n<5?0:n===5?1:2):Math.round(n*2/(v.poems.length-1))):n;
  leafImage.src=src(t.shots[index]);leafImage.alt=both(t.captions[index],v.views?.[index]||v.alt);
  leafImage.hidden=false;leafVideo.hidden=true;
  reader.dataset.trip=t.id;
  leafVideo.onseeked=leafVideo.onloadedmetadata=leafVideo.onerror=null;
  if(t.video){
    const file=src(innerHeight>innerWidth?t.video.tall:t.video.wide);
    const times=[3.5,12.5,20,25.5,30.5,38.2,42.5,49,60.5];
    const at=t.id==='west-lake'?times[n]:Math.min(t.video.duration-.2,poem[0]+.5);
    function ready(){
     if(seq!==reading||!reader.open)return;
     leafVideo.hidden=false;leafImage.hidden=true;
    }
    leafVideo.onseeked=ready;
    const seek=()=>{if(seq===reading){if(Math.abs(leafVideo.currentTime-at)<.001&&leafVideo.readyState>=2)ready();else leafVideo.currentTime=at}};
    if(leafVideo.getAttribute('src')!==file){
      leafVideo.onloadedmetadata=seek;leafVideo.src=file;leafVideo.load();
    }else if(leafVideo.readyState>=1)seek();
    else leafVideo.onloadedmetadata=seek;
  }
  bookClock.start();wake(reader);
 }
 function openBook(){
   if(trip)video.pause();
   leaf=trip?Math.max(0,pages.findIndex(p=>p.t===trip&&p.n===currentIndex())):0;
   reader.showModal();newPage();
 }
 reader.onclose=()=>{
   ++reading;bookClock.stop();leafVideo.onseeked=leafVideo.onloadedmetadata=null;
   leafVideo.removeAttribute('src');leafVideo.load();
   if(trip)wake(viewer);
 };
 $('shut').onclick=()=>reader.close();$('read').onclick=openBook;$('reread').onclick=openBook;
 $('before').onclick=()=>newPage(-1);$('after').onclick=()=>newPage(1);
 const timers=new WeakMap();
 function wake(canvas){
   clearTimeout(timers.get(canvas));canvas.classList.remove('quiet');
   timers.set(canvas,setTimeout(()=>canvas.classList.add('quiet'),2800));
 }
 for(const canvas of [reader,viewer]){
  for(const event of ['pointerdown','pointermove','keydown'])canvas.addEventListener(event,()=>wake(canvas),{passive:true});
  canvas.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))wake(canvas)});
 }

 for(const wrap of document.querySelectorAll('.modes')){
   wrap.setAttribute('role','group');wrap.setAttribute('aria-label','语言 / Language');
   for(const [code,text,label] of [['zh','中','中文'],['en','EN','English']]){
    const button=make('button',text);button.dataset.lang=code;button.title=label;button.setAttribute('aria-label',label);
    button.onclick=()=>{
     language=code;
     const url=new URL(location.href);url.searchParams.set('lang',code);
     try{history.replaceState(null,'',url)}catch{}
     localize()
    };wrap.append(button)
   }
 }
 function localize(){
  document.documentElement.lang=enMode()?'en':'zh-CN';document.documentElement.dataset.ed=language;
  for(const b of document.querySelectorAll('.modes button'))b.setAttribute('aria-pressed',String(b.dataset.lang===language));
  document.title=homeTitle();
  for(const b of [$('shut'),document.querySelector('#about button')])b.setAttribute('aria-label',both('关闭','Close'));
  $('prev').setAttribute('aria-label',both('上一站','Previous destination'));$('next').setAttribute('aria-label',both('下一站','Next destination'));
  pair(document.querySelector('.caption'),'数字旅游','Digital Journeys');
  pair(document.querySelector('.directory'),'目的地','Journeys');pair($('info'),'关于','About');pair($('read'),'诗卷','Poems');
  const call=make('span',null,'startLabel');pair(call,'开始漫游','Begin');$('begin').replaceChildren(call,make('i','↗'));
  pair(document.querySelector('.catalog h2'),'选择一段旅程','Choose a journey');
  pair(document.querySelector('footer span'),'FUN.INST  数字旅游','Digital Journeys');
  pair(document.querySelector('footer a'),'回到页首 ↑','Back to top ↑');

  const intro=$('intro');intro.replaceChildren(make('small','FUN.INST'));
  for(const [i,row] of [
   ['从远处，看回来的路','A View of the Way Back'],
   ['在西湖，船会等你。点树之前，你可以一直留在水上。上岸以后，再从窗子里找一找来时的山。','On West Lake the boat waits for you. Tap the pine to go ashore. Find the same hills in the round window.'],
   ['西湖是有声互动影片，黄石与太浩湖为艺术构景的分镜。实际出行请参考当地指引。','West Lake is an interactive film with sound. Yellowstone and Lake Tahoe are illustrated studies. Follow local guidance when travelling.'],
   ['轻触画面唤出按钮。点光圈进入近景。打开诗卷暂停影片，按左右键逐画读诗，按 Esc 返回。','Tap the view for controls. Tap the ring to move closer. Open Poems to pause the film, then use the arrows to turn each page. Press Esc to return.'],
   ['原片题字取自唐代白居易《西湖晚归，回望孤山寺，赠诸客》与张祜《题杭州孤山寺》。逐句浮现的中英文诗均为新作。中文题诗用马善政毛笔字体。','The film quotes Tang poets Bai Juyi and Zhang Hu on Solitary Hill. The companion poems are original. Calligraphy is set in Ma Shan Zheng.']
  ].entries()){let e=make(i?'p':'h2');pair(e,...row);intro.append(e)}
  const license=make('a','Ma Shan Zheng · SIL OFL 1.1');license.href='OFL.txt';license.target='_blank';license.rel='noopener';intro.append(license);
  stateText('total',num(list.length));showFront(active);cards();if(trip)present();if(reader.open)newPage(0,true);
 }
 $('prev').onclick=()=>showFront(active-1);$('next').onclick=()=>showFront(active+1);
 $('info').onclick=()=>$('about').showModal();
function size(){
   if(!trip)return;
   const [x,y]=(tall&&trip.tallFocus)||trip.focus;
   frame.style.setProperty('--x',x+'%');frame.style.setProperty('--y',y+'%');
 }
 const portrait=matchMedia('(orientation: portrait)');
 portrait.addEventListener('change',()=>{
  if(trip&&mode==='film'&&tall!==portrait.matches){
    const at=video.currentTime,resume=!video.paused;
    tall=portrait.matches;video.pause();
    video.poster=src(tall&&trip.tall?trip.tall:trip.cover);
    video.src=src(tall?trip.video.tall:trip.video.wide);
    video.currentTime=done?Math.max(0,trip.video.duration-3.5):at;
    if(resume&&!reader.open)tryPlay();present();
  }
  if(reader.open)newPage();
 });
 function currentIndex(){
  const poems=keyOf(trip).poems;
  if(mode==='film')return Math.max(0,poems.findLastIndex(v=>v[0]<=video.currentTime+.001));
  if(trip.video)return trip.id==='west-lake'?[4,5,8][scene]:[0,Math.floor(poems.length/2),poems.length-1][scene];
  return scene
 }
 let currentTiming=seven;
 function displayPoem(){
  const n=currentIndex(),key=trip.id+'/'+mode+'/'+n+'/'+language;
  if(key!==verseKey){
    const relabel=verseKey.slice(0,verseKey.lastIndexOf('/'))===key.slice(0,key.lastIndexOf('/'));
    verseKey=key;ink($('verse'),trip,n);
    if(mode==='film')currentTiming=timing(trip,n);
    else if(relabel)stillClock.refresh();else stillClock.start();
  }
  if(mode==='film')reveal($('verse'),currentTiming,video.currentTime);
 }
 function present(){
  if(!trip)return;
  const movie=mode==='film',v=keyOf(trip);
  document.title=both(trip.title,v.title)+' · FUN.INST';
  viewer.dataset.trip=trip.id;
  viewer.setAttribute('aria-label',both(trip.title,v.title));
  control('leave','close','回到目的地','Back to journeys');control('reread','read','逐景读诗','Read poems');
  control('again','again','重游','Restart');
  control('back','prev',scene===2?'回到停留点':'回到远景',scene===2?'Back to the pause':'First view');
  control('sound',video.muted?'mute':'sound',video.muted?'开启声音':'静音',video.muted?'Sound on':'Mute');
  $('sound').setAttribute('aria-pressed',String(!video.muted));
  $('sound').hidden=!movie;$('back').hidden=scene===0;$('again').hidden=scene===0||done;
  point.hidden=scene!==1;point.setAttribute('aria-label',both(trip.action,v.action));point.title=both(trip.action,v.action);
  const closingStill=done&&!tall;
  img.hidden=movie&&!closingStill;video.hidden=!movie||closingStill;
  video.setAttribute('aria-label',both(trip.title,v.title));
  if(!movie||closingStill){
    const file=src(trip.shots[scene]);if(img.getAttribute('src')!==file)img.src=file;
    img.alt=both(trip.captions[scene],v.views?.[scene]||v.alt);
  }
  displayPoem();refreshAction();size();wake(viewer);
 }
 function refreshAction(){
  if(!trip)return;
  const v=keyOf(trip);
  let label;
  if(scene===1)label=['tap',trip.action,v.action];
  else if(mode==='film')label=done?['again','重看全片','Replay']:video.paused?['play','继续播放','Play']:['pause','暂停','Pause'];
  else label=scene===0?['next','前往'+trip.names[1],'Continue']:['close','回到目录','All journeys'];
  control('action',...label);
 }

 function tryPlay(){
  const current=epoch;
  video.play().catch(e=>{
   if(current===epoch&&mode==='film'&&e.name!=='AbortError'){
    refreshAction();stateText('voice',both('请点继续播放。','Select Play to start.'));
   }
  });
 }
 function advance(){
  if(!trip)return;
  if(scene===1){gotoScene(2);return}
  if(mode==='film'){if(done)gotoScene(0);else if(video.paused)tryPlay();else video.pause()}
  else if(scene===2)leave();else gotoScene(1);
 }
 function gotoScene(n){
  if(!trip)return;
  scene=n;done=false;
  if(mode==='film'){
    video.pause();
    video.currentTime=[0,trip.video.pause,trip.video.resume][n];
    if(n!==1)tryPlay();
  }
  present();
 }
 function update(){
  if(!trip||mode!=='film')return;
  displayPoem();
  if(scene===0&&video.currentTime>=trip.video.pause){
   gotoScene(1);
  }
 }
 function loop(){update();if(mode==='film'&&!video.paused)tick=requestAnimationFrame(loop)}
 video.ontimeupdate=()=>{if(video.paused||!tick)update()};video.onseeked=update;
 video.onplay=()=>{cancelAnimationFrame(tick);refreshAction();loop()};
 video.onpause=()=>{cancelAnimationFrame(tick);tick=0;refreshAction();update()};
 video.onended=()=>{if(scene===2){done=true;if(tall)video.currentTime=Math.max(trip.video.resume,trip.video.duration-3.5);present()}};
 video.onerror=()=>{
  if(!trip||mode!=='film'||!video.getAttribute('src'))return;
  mode='still';tall=false;present();stateText('voice',both('影片未能加载，改看静帧。','Video unavailable. Showing stills.'));
 };
 function clean(){
  epoch++;cancelAnimationFrame(tick);stillClock.stop();verseKey='';trip=null;mode='still';video.pause();
  video.removeAttribute('src');video.load();img.removeAttribute('src');document.title=homeTitle();
 }
 function navigate(){
  const item=list.find(entry=>location.hash==='#trip/'+entry.id);
  if(!item){
   if(viewer.open){viewer.close();clean();if(origin?.isConnected)origin.focus({preventScroll:true})}
   return;
  }
  if(reader.open)reader.close();
  if(item===trip)return;
  if(trip)clean();
  if(!viewer.open){window.scrollTo({top:scrollY,behavior:'instant'});origin=document.activeElement;viewer.showModal()}
  trip=item;scene=0;done=false;stateText('voice','');
  mode=item.video?'film':'still';tall=mode==='film'&&innerHeight>innerWidth;

  if(mode==='film'){
   video.muted=true;video.poster=src(tall&&item.tall?item.tall:item.cover);
   video.src=src(tall?item.video.tall:item.video.wide);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)tryPlay();
  }
  present();
 }
 function leave(){
  if(!viewer.open)return;
  location.replace('#journeys');navigate();$('journeys').scrollIntoView();
 }
 $('leave').onclick=leave;
 viewer.oncancel=e=>{e.preventDefault();leave()};
 $('sound').onclick=()=>{video.muted=!video.muted;present()};
 $('action').onclick=advance;point.onclick=()=>{if(scene===1){advance();$('action').focus({preventScroll:true})}};
 $('again').onclick=()=>gotoScene(0);$('back').onclick=()=>gotoScene(Math.max(0,scene-1));
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  if(reader.open){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();newPage(e.key==='ArrowRight'?1:-1)}
    return;
  }
  if(!trip)return;
  if(e.key==='ArrowLeft'&&scene>0){e.preventDefault();gotoScene(scene-1)}
  if(e.key==='ArrowRight'&&scene===0){e.preventDefault();gotoScene(1)}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();advance()}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&trip&&mode==='film')video.pause()});
 reduced.addEventListener('change',()=>{if(trip){if(mode==='film')displayPoem();else stillClock.refresh()}if(reader.open)bookClock.refresh()});
 window.addEventListener('hashchange',navigate);localize();navigate();
})();
