'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const list=window.JOURNEYS, num=k=>String(k).padStart(2,'0');
 const video=$('film'),viewer=$('viewer'),img=$('plate'),stage=$('stage'),frame=$('frame');
 const point=$('point'),line=$('filmLine'),title=document.title;
 let active=0,trip=null,scene=0,mode='still',tall=false,done=false,tick=0,epoch=0,origin=null;
 const src=file=>'media/'+file;
 const stateText=(key,txt)=>{$(key).textContent=txt};
 function showFront(i){
   active=(i+list.length)%list.length;
   const t=list[active];
   $('mobileCover').srcset=src(t.tall||t.cover);
   $('landscape').src=src(t.cover);$('landscape').alt=t.description;
   stateText('headline',t.title);stateText('deck',t.line);stateText('geo',t.english);
   stateText('place',t.place);stateText('counter',num(active+1)+' / '+num(list.length));
   $('begin').href='#trip/'+t.id;
 }
 function make(tag,txt,cls){
   let e=document.createElement(tag);if(cls)e.className=cls;
   if(txt)e.textContent=txt;return e;
 }
 for(const [i,t] of list.entries()){
   const link=make('a',null,'card'),photo=make('div',null,'photo'),cover=make('img');
   link.href='#trip/'+t.id;cover.alt=t.description;cover.loading='lazy';cover.src=src(t.shots[i===0?1:0]);
   photo.append(cover,make('b',num(i+1)));const info=make('div',null,'meta');
   info.append(make('span',t.place),make('span',t.label+(t.video?' · '+t.video.duration+' 秒':' · 三景')));
   const h=make('h3',t.title);h.append(make('span','↗'));
   link.append(photo,info,h,make('p',t.note));$('shelf').append(link);
 }
 $('prev').onclick=()=>showFront(active-1);$('next').onclick=()=>showFront(active+1);
 $('info').onclick=()=>$('about').showModal();showFront(0);stateText('total',num(list.length));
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
 function present(){
  if(!trip)return;
  const movie=mode==='film';
  stateText('sequence',num(scene+1)+' / 03');stateText('shot',trip.names[scene]);
  stateText('voice',trip.captions[scene]);stateText('format',trip.label);
  point.hidden=scene!==1;point.querySelector('strong').textContent=trip.action;
  $('back').hidden=scene===0;$('again').hidden=scene===0&&!movie;
  $('back').textContent=scene===2?'回到停留点':'回到远景';
  $('format').hidden=movie;$('sound').hidden=!movie;line.hidden=!movie;
  $('sound').textContent=video.muted?'开启声音':'静音';$('sound').setAttribute('aria-pressed',String(!video.muted));
  img.hidden=movie;video.hidden=!movie;
  if(!movie){img.src=src(trip.shots[scene]);img.alt=trip.names[scene]+'。'+trip.captions[scene]}
  refreshAction();size();
 }
 function refreshAction(){
  if(!trip)return;
  let label;
  if(scene===1)label=trip.action;
  else if(mode==='film')label=done?'重看全片':video.paused?'继续播放':'暂停';
  else label=scene===0?'前往'+trip.names[1]:'回到目录';
  stateText('action',label);
 }
 function tryPlay(){
  const current=epoch;
  video.play().catch(e=>{
   if(current===epoch&&mode==='film'&&e.name!=='AbortError'){
    refreshAction();stateText('voice','点「继续播放」观看影片。');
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
  line.firstElementChild.style.transform='scaleX('+Math.min(1,video.currentTime/trip.video.duration)+')';
  if(scene===0&&video.currentTime>=trip.video.pause){
   gotoScene(1);
  }
 }
 function loop(){update();if(mode==='film'&&!video.paused)tick=requestAnimationFrame(loop)}
 video.ontimeupdate=update;
 video.onplay=()=>{cancelAnimationFrame(tick);refreshAction();loop()};
 video.onpause=()=>{cancelAnimationFrame(tick);refreshAction()};
 video.onended=()=>{if(scene===2){done=true;refreshAction()}};
 video.onerror=()=>{
  if(!trip||mode!=='film'||!video.getAttribute('src'))return;
  mode='still';tall=false;present();stateText('voice','影片暂时无法播放，已切换为三幅静帧。');
 };
 function clean(){
  epoch++;cancelAnimationFrame(tick);trip=null;mode='still';video.pause();
  video.removeAttribute('src');video.load();img.removeAttribute('src');document.title=title;
 }
 function navigate(){
  const item=list.find(entry=>location.hash==='#trip/'+entry.id);
  if(!item){
   if(viewer.open){viewer.close();clean();if(origin?.isConnected)origin.focus({preventScroll:true})}
   return;
  }
  if(item===trip)return;
  if(trip)clean();
  if(!viewer.open){origin=document.activeElement;viewer.showModal()}
  trip=item;scene=0;done=false;document.title=item.title+' · FUN.INST';
  mode=item.video?'film':'still';tall=mode==='film'&&innerHeight>innerWidth;
  stateText('vtitle',item.title);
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
  if(!trip||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft'&&scene>0){e.preventDefault();gotoScene(scene-1)}
  if(e.key==='ArrowRight'&&scene===0){e.preventDefault();gotoScene(1)}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();advance()}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&trip&&mode==='film')video.pause()});
 window.addEventListener('hashchange',navigate);navigate();
})();
