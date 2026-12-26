'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const list=window.JOURNEYS, num=k=>String(k).padStart(2,'0');
 const video=$('film'),viewer=$('viewer'),img=$('plate'),stage=$('stage'),frame=$('frame');
 const point=$('point'),line=$('filmLine');
 let active=0,trip=null,scene=0,mode='still',tall=false,done=false,tick=0,epoch=0,origin=null;
 const src=file=>'media/'+file;
 const stateText=(key,txt)=>{$(key).textContent=txt};
let language='both',verseKey='';
 const query=new URLSearchParams(location.search).get('lang');
 if(['zh','en','both'].includes(query))language=query;
 const both=(zh,en)=>language==='zh'?zh:language==='en'?en:zh+' · '+en;
 const enMode=()=>language==='en';
 const homeTitle=()=>'FUN.INST · '+both('数字旅游','Digital Journeys');
 const keyOf=t=>window.VERSES[t.id]||t.translation||{place:t.english,title:t.english,action:'Explore',names:['Arrival','Pause','Looking back'],alt:t.english,line:'A journey in three views.',note:'Storyboard study.',poems:[]};
 function make(tag,txt,cls){
   let e=document.createElement(tag);if(cls)e.className=cls;
   if(txt)e.textContent=txt;return e;
 }
 function pair(el,zh,en){
   el.replaceChildren();
   if(language!=='en'){const a=make('span',zh,'cn');a.lang='zh-CN';el.append(a)}
   if(language!=='zh'){const b=make('span',en,'en');b.lang='en';el.append(b)}
 }
 function showFront(i){
   active=(i+list.length)%list.length;
   const t=list[active],v=keyOf(t);
   $('mobileCover').srcset=src(t.tall||t.cover);
   $('landscape').src=src(t.cover);$('landscape').alt=both(t.description,v.alt);
   stateText('headline',enMode()?v.title:t.title);stateText('enTitle',language==='both'?v.title:'');
   pair($('deck'),t.line,v.line);
   stateText('geo',enMode()?v.place:language==='zh'?'':t.english);stateText('place',enMode()?'':t.place);
   $('geo').hidden=language==='zh';document.querySelector('.eyebrow i').hidden=language!=='both';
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
 function poemBlock(t,n){
   const v=keyOf(t),poem=v.poems[n],block=make('article',null,'stanza');
   if(!poem)return block;
   const [time,cn,en,zhp,enp]=poem;
   const header=make('div',null,'verseHead');
   header.append(make('small',num(n+1)+' / '+num(v.poems.length)+(t.video?'　00:'+num(time):'')));
   const title=make('h3');pair(title,cn,en);header.append(title);block.append(header);
   const lines=make('div',null,'lines');
   if(language!=='en'){
     let a=make('p',null,'brush');a.lang='zh-CN';
     for(const row of zhp.match(/[^，。？！]+[，。？！]/gu))a.append(make('span',row));
     lines.append(a)
   }
   if(language!=='zh'){
     let b=make('p',null,'english');b.lang='en';
     for(const row of enp.split(' / '))b.append(make('span',row));
     lines.append(b)
   }
   block.append(lines);return block;
 }
 function book(){
   const leaves=$('leaves');leaves.replaceChildren();
   for(const t of list){
    const v=keyOf(t);if(!v.poems.length)continue;
    const section=make('section'),title=make('h2');pair(title,t.title,v.title);
    section.dataset.trip=t.id;section.append(title);
    const cols=make('div',null,'sheets');
    for(let j=0;j<v.poems.length;j++){const part=poemBlock(t,j);part.id='leaf-'+t.id+'-'+j;cols.append(part)}
    section.append(cols);leaves.append(section);
   }
   const info=make('p',null,'credits');
   pair(info,'本卷中文五言与英文四行诗均为本作新写。原片另题唐代白居易、张祜诗句，出处见「关于」。','The Chinese quatrains and English companion poems were written for this collection. The film also quotes Bai Juyi and Zhang Hu. See About for credits.');
   leaves.append(info);
 }
 function openBook(){
   if(trip)video.pause();
   $('reader').showModal();$('reader').scrollTop=0;
   const el=trip&&$('leaf-'+trip.id+'-'+currentIndex());
   if(el)el.scrollIntoView({block:'center',behavior:'instant'});
 }
 $('shut').onclick=()=>$('reader').close();$('read').onclick=openBook;$('reread').onclick=openBook;
 for(const wrap of document.querySelectorAll('.modes')){
   wrap.setAttribute('role','group');wrap.setAttribute('aria-label','语言 / Language');
   for(const [code,text,label] of [['zh','中','中文'],['both','双','双语 · Both'],['en','EN','English']]){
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
  pair(document.querySelector('#reader strong'),'山水诗卷','Collected Poems');
  const intro=$('intro');intro.replaceChildren(make('small','FUN.INST'));
  for(const [i,row] of [
   ['从远处，看回来的路','A View of the Way Back'],
   ['在西湖，船会等你。点树之前，你可以一直留在水上。上岸以后，再从窗子里找一找来时的山。','On West Lake the boat waits for you. Tap the pine to go ashore. Find the same hills in the round window.'],
   ['西湖是有声互动影片，黄石与太浩湖为艺术构景的分镜。实际出行请参考当地指引。','West Lake is an interactive film with sound. Yellowstone and Lake Tahoe are illustrated studies. Follow local guidance when travelling.'],
   ['左右键切换远景和停留点。点光圈进入近景。打开诗卷，影片会暂停。按 Esc 返回。','Use the arrow keys to reach a pause. Tap the circle to go closer. Opening the poems pauses the film. Press Esc to return.'],
   ['原片题字取自唐代白居易《西湖晚归，回望孤山寺，赠诸客》与张祜《题杭州孤山寺》。旁页双诗为新作。中文题诗用马善政毛笔字体。','The film quotes Tang poets Bai Juyi and Zhang Hu on Solitary Hill. The companion poems are original. Calligraphy is set in Ma Shan Zheng.']
  ].entries()){let e=make(i?'p':'h2');pair(e,...row);intro.append(e)}
  const license=make('a','Ma Shan Zheng · SIL OFL 1.1');license.href='OFL.txt';license.target='_blank';license.rel='noopener';intro.append(license);
  stateText('total',num(list.length));showFront(active);cards();book();verseKey='';if(trip)present();
 }
 $('prev').onclick=()=>showFront(active-1);$('next').onclick=()=>showFront(active+1);
 $('info').onclick=()=>$('about').showModal();
 function size(){
  if(!trip)return;
  const w=stage.clientWidth,h=stage.clientHeight,ratio=tall?9/16:16/9;
  let wide=Math.min(w,h*ratio);
  // Portrait drawings retain the centre of the board, with the focus in image coordinates.
  if(mode==='still'&&w<h)wide=Math.min(h*ratio,w*1.87);
  frame.style.width=wide+'px';frame.style.height=wide/ratio+'px';
  const [x,y]=(tall&&trip.tallFocus)||trip.focus;
  const shift=Math.max(0,wide-w)/2;
  const offset=Math.max(-shift,Math.min(shift,(50-x)*wide/100));
  frame.style.left='calc(50% + '+offset+'px)';
  point.style.left=x+'%';point.style.top=y+'%';
 }
 new ResizeObserver(size).observe(stage);
function currentIndex(){
  const poems=keyOf(trip).poems;
  if(mode==='film')return Math.max(0,poems.findLastIndex(v=>v[0]<=video.currentTime+.001));
  if(trip.video)return trip.id==='west-lake'?[4,5,8][scene]:[0,Math.floor(poems.length/2),poems.length-1][scene];
  return scene
 }
 function displayPoem(){
  const v=keyOf(trip),n=currentIndex(),key=trip.id+'-'+n+'-'+language;
  if(key!==verseKey){
   verseKey=key;$('verse').replaceChildren(poemBlock(trip,n));$('paper').hidden=!v.poems.length;
   $('spread').classList.toggle('single',!v.poems.length);
  }
  const t=video.currentTime;
  const quote=trip.id!=='west-lake'||mode!=='film'||language==='zh'?'':t>.4&&t<6.6?'Listening to Snow · West Lake':t>10.6&&t<16.3?'Mist and ripples sway the blue of heaven. — Bai Juyi':t>44.9&&t<51.4?'A path into the heart of the lake. — Zhang Hu':'';
  if($('quote').textContent!==quote){stateText('quote',quote);$('quote').hidden=!quote}
 }
 function present(){
  if(!trip)return;
  const movie=mode==='film',v=keyOf(trip);
  document.title=both(trip.title,v.title)+' · FUN.INST';
  pair($('vtitle'),trip.title,v.title);pair($('leave'),'← 目的地','← Journeys');
  stateText('sequence',num(scene+1)+' / 03');pair($('shot'),trip.names[scene],v.names[scene]);
  stateText('voice','');$('voice').hidden=false;
  point.hidden=scene!==1;pair(point.querySelector('strong'),trip.action,v.action);
  $('back').hidden=scene===0;$('again').hidden=scene===0&&!movie;
  pair($('back'),...(scene===2?['回到停留点','Back to the pause']:['回到远景','First view']));
  pair($('again'),'重游','Restart');pair($('reread'),'展卷读诗','Read poems');
  $('format').hidden=movie;pair($('format'),trip.label,'Storyboard');
  $('sound').hidden=!movie;line.hidden=!movie;
  pair($('sound'),...(video.muted?['开启声音','Sound on']:['静音','Mute']));$('sound').setAttribute('aria-pressed',String(!video.muted));
  const closingStill=done&&!tall;
  img.hidden=movie&&!closingStill;video.hidden=!movie||closingStill;
  video.setAttribute('aria-label',both(trip.title,v.title));
  if(!movie||closingStill){img.src=src(trip.shots[scene]);img.alt=both(trip.names[scene]+'。'+trip.captions[scene],v.names[scene]+'. '+(v.views?.[scene]||v.alt))}
  displayPoem();refreshAction();size();
 }
 function refreshAction(){
  if(!trip)return;
  const v=keyOf(trip);
  let label;
  if(scene===1)label=[trip.action,v.action];
  else if(mode==='film')label=done?['重看全片','Replay']:video.paused?['继续播放','Play']:['暂停','Pause'];
  else label=scene===0?['前往'+trip.names[1],'Continue']:['回到目录','All journeys'];
  pair($('action'),...label);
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
  line.firstElementChild.style.transform='scaleX('+Math.min(1,video.currentTime/trip.video.duration)+')';
  if(scene===0&&video.currentTime>=trip.video.pause){
   gotoScene(1);
  }
 }
 function loop(){update();if(mode==='film'&&!video.paused)tick=requestAnimationFrame(loop)}
 video.ontimeupdate=update;
 video.onplay=()=>{cancelAnimationFrame(tick);refreshAction();loop()};
 video.onpause=()=>{cancelAnimationFrame(tick);refreshAction()};
 video.onended=()=>{if(scene===2){done=true;if(tall)video.currentTime=Math.max(trip.video.resume,trip.video.duration-3.5);present()}};
 video.onerror=()=>{
  if(!trip||mode!=='film'||!video.getAttribute('src'))return;
  mode='still';tall=false;present();stateText('voice',both('影片未能加载，改看静帧。','Video unavailable. Showing stills.'));
 };
 function clean(){
  epoch++;cancelAnimationFrame(tick);trip=null;mode='still';video.pause();
  video.removeAttribute('src');video.load();img.removeAttribute('src');document.title=homeTitle();
 }
 function navigate(){
  const item=list.find(entry=>location.hash==='#trip/'+entry.id);
  if(!item){
   if(viewer.open){viewer.close();clean();if(origin?.isConnected)origin.focus({preventScroll:true})}
   return;
  }
  if(item===trip)return;
  if(trip)clean();
  if(!viewer.open){window.scrollTo({top:scrollY,behavior:'instant'});origin=document.activeElement;viewer.showModal()}
  trip=item;scene=0;done=false;
  mode=item.video?'film':'still';tall=mode==='film'&&innerHeight>innerWidth;

  if(mode==='film'){
   video.muted=true;video.poster=src(tall&&item.tall?item.tall:item.cover);
   line.firstElementChild.style.transform='scaleX(0)';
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
  if($('reader').open||!trip||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft'&&scene>0){e.preventDefault();gotoScene(scene-1)}
  if(e.key==='ArrowRight'&&scene===0){e.preventDefault();gotoScene(1)}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();advance()}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&trip&&mode==='film')video.pause()});
 window.addEventListener('hashchange',navigate);localize();navigate();
})();
