'use strict';
const build=require('./build.cjs'),fs=require('node:fs'),path=require('node:path');
const {execFileSync,spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),docs=path.join(root,'docs');
const list=build(),page=fs.readFileSync(path.join(docs,'index.html'),'utf8');
const output=fs.readFileSync(path.join(docs,'journeys.js'),'utf8');
assert.equal(new Set(list.map(t=>t.id)).size,list.length);
for(const [,link] of page.matchAll(/(?:srcset|src|href)="([^"]+)"/g)){
 if(!link.startsWith('#'))assert(fs.existsSync(path.join(docs,link)),link);
}
for(const file of ['tour.js','journeys.js'])execFileSync(process.execPath,['--check',path.join(docs,file)]);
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
 for(const dir of ['routes','tools','art','docs'])fs.cpSync(path.join(root,dir),path.join(temp,dir),{recursive:true});
 const newCmd=['tools/new.cjs','test-land-97','测试新目的地','New Place'];
 execFileSync(process.execPath,newCmd,{cwd:temp});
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
console.log('通过。检查了媒体、入口、构建一致性、新建目的地、重名和非法路径。');
