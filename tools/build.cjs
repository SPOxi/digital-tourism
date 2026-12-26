'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),media=path.join(root,'docs','media');
const slug=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
function readRoute(file){
 const item=JSON.parse(fs.readFileSync(path.join(root,'routes',file),'utf8'));
 assert(slug.test(item.id)&&file===item.id+'.json','文件名与 id 需要一致');
 for(const k of ['place','english','title','line','label','note','action','description'])assert(typeof item[k]==='string'&&item[k].trim(),file+' 缺少 '+k);
 for(const k of ['captions','names'])assert(Array.isArray(item[k])&&item[k].length===3&&item[k].every(s=>typeof s==='string'&&s.trim()),file+' 应包含三景');
 for(const pos of [item.focus,item.tallFocus||item.focus])assert(Array.isArray(pos)&&pos.length===2&&pos.every(n=>Number.isFinite(n)&&n>=0&&n<=100),'焦点须为两项百分比');
 if(item.art){
  assert(slug.test(item.art));
  const draw=require(path.join(root,'art',item.art+'.cjs'));
  item.shots=[0,1,2].map(i=>{
   const name=item.id+'-'+i+'.svg', svg=draw(i);
   assert(svg.includes('<svg')&&!/<script|<foreignObject|(?:href|src)\s*=\s*["'](?!#)|\son\w+\s*=|url\((?!#)/i.test(svg),'插图只允许本地静态矢量图');
   fs.writeFileSync(path.join(media,name),svg);return name;
  });
  item.cover=item.shots[0];
 }
 assert(Array.isArray(item.shots)&&item.shots.length===3);
 const v=item.video;
 if(v)assert(0<v.pause&&v.pause<v.resume&&v.resume<v.duration&&v.wide&&v.tall,'检查横竖屏影片与等待时间');
 for(const s of [item.cover,item.tall||item.cover,...item.shots,...(v?[v.wide,v.tall]:[])]){
  assert(/^[a-z0-9-]+\.(jpg|webp|svg|png|mp4)$/.test(s)&&fs.statSync(path.join(media,s)).size>100,'检查媒体文件 '+s);
 }
 return item;
}
function build(){
 fs.mkdirSync(media,{recursive:true});
 const items=fs.readdirSync(path.join(root,'routes')).filter(x=>x.endsWith('.json')).sort().map(readRoute).sort((a,b)=>a.order-b.order);
 assert(items.length>0);
 fs.writeFileSync(path.join(root,'docs','journeys.js'),'window.JOURNEYS = '+JSON.stringify(items,null,2).replace(/</g,'\\u003c')+';\n');
 console.log('已构建 '+items.map(i=>i.place).join(' · '));return items;
}
module.exports=build;
if(require.main===module)build();
