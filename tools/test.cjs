'use strict';
const build=require('./build.cjs'),fs=require('node:fs'),path=require('node:path');
const {execFileSync,spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),docs=path.join(root,'docs');
const list=build(),page=fs.readFileSync(path.join(docs,'index.html'),'utf8');
const output=fs.readFileSync(path.join(docs,'journeys.js'),'utf8');
assert.equal(new Set(list.map(t=>t.id)).size,list.length);
for(const [,link] of page.matchAll(/(?:srcset|src|href)="([^"]+)"/g)){
 if(!link.startsWith('#'))assert(fs.existsSync(path.join(docs,link.split(/[?#]/)[0])),link);
}
for(const file of ['tour.js','journeys.js','verses.js'])execFileSync(process.execPath,['--check',path.join(docs,file)]);
for(const file of ['MaShanZheng-Regular.ttf','OFL.txt'])assert(fs.statSync(path.join(docs,file)).size>100);
const verses=JSON.parse(fs.readFileSync(path.join(docs,'verses.js'),'utf8').replace(/^window\.VERSES\s*=\s*/,'').replace(/;\s*$/,''));
const filled=s=>typeof s==='string'&&s.trim().length>0;
function checkPoems(t){
 const v=verses[t.id]||t.translation;
 assert(v&&['place','title','action','alt','line','note'].every(k=>filled(v[k])),t.id+' 英文文案不全');
 for(const a of [v.names,v.views])assert(a?.length===3&&a.every(filled),t.id+' 缺英文分景说明');
 assert(v.poems?.length>=3&&v.poems[0][0]===0);
 if(!t.video)assert.equal(v.poems.length,t.shots?.length||3);
 for(const [i,[at,zh,en,cn,eng]] of v.poems.entries()){
  assert(Number.isFinite(at)&&(t.video?(at<t.video.duration&&(!i||v.poems[i-1][0]<at)):at===i));
  assert(filled(zh)&&filled(en)&&/^(?:\p{Script=Han}{5}[，。？！]){4}$/u.test(cn),t.id+' 第 '+(i+1)+' 景须有五言四句');
  const lines=eng.split(' / ');assert(lines.length===4&&lines.every(filled),t.id+' 英文须有四行');
 }
}
list.forEach(checkPoems);
const files=new Set(list.flatMap(t=>[t.cover,t.tall||t.cover,...t.shots,...(t.video?[t.video.tall,t.video.wide]:[])]));
for(const f of fs.readdirSync(path.join(docs,'media'))){
 assert(files.has(f),'发现未引用的素材 '+f);
 const data=fs.readFileSync(path.join(docs,'media',f));
 assert(data.length < 25*1024*1024,'请压缩媒体以便网页上传 '+f);
 if(f.endsWith('.mp4'))assert.equal(data.toString('ascii',4,8),'ftyp');
 if(f.endsWith('.svg'))assert(!/<script|<foreignObject|\son\w+=/i.test(data.toString()));
}
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'fi-tour-check-'));
try {
 function copyFolder(rel){
  fs.mkdirSync(path.join(temp,rel));
  for(const entry of fs.readdirSync(path.join(root,rel),{withFileTypes:true})){
   const p=path.join(rel,entry.name);
   if(entry.isDirectory())copyFolder(p);
   else if(entry.isFile())fs.copyFileSync(path.join(root,p),path.join(temp,p));
  }
 }
 for(const dir of ['routes','tools','art','docs'])copyFolder(dir);
 const newCmd=['tools/new.cjs','test-land-97','测试新目的地','New Place'];
 execFileSync(process.execPath,newCmd,{cwd:temp});
 checkPoems(JSON.parse(fs.readFileSync(path.join(temp,'routes/test-land-97.json'),'utf8')));
 assert(fs.readFileSync(path.join(temp,'docs/journeys.js'),'utf8').includes('测试新目的地'));
 assert.notEqual(spawnSync(process.execPath,newCmd,{cwd:temp}).status,0);
 assert.notEqual(spawnSync(process.execPath,['tools/new.cjs','../bad','越界'],{cwd:temp}).status,0);
 for(const t of list)assert(fs.readFileSync(path.join(temp,'routes',t.id+'.json')).equals(fs.readFileSync(path.join(root,'routes',t.id+'.json'))));
} finally {
 const os=require('node:os');
 assert(path.dirname(path.resolve(temp))===path.resolve(os.tmpdir())&&path.basename(temp).startsWith('fi-tour-check-'));
 fs.rmSync(temp,{recursive:true,force:true});
}
build();assert.equal(fs.readFileSync(path.join(docs,'journeys.js'),'utf8'),output);
console.log('通过。检查了中英四句诗、图注、字体、媒体、入口、构建一致性、新建目的地、重名和非法路径。');
