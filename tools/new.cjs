'use strict';
const path=require('node:path'),fs=require('node:fs'),build=require('./build.cjs');
const root=path.resolve(__dirname,'..');
const [id,place,english]=process.argv.slice(2);
if(!id||!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)||!place?.trim()){
 console.error('示例  node tools/new.cjs mount-rainier "雷尼尔山" "Mount Rainier"'); process.exit(2);
}
const file=path.join(root,'routes',id+'.json');
if(fs.existsSync(file)||[0,1,2].some(i=>fs.existsSync(path.join(root,'docs','media',id+'-'+i+'.svg')))){
 console.error('该目的地已存在，请换用新的标识。');process.exit(1);
}
const current=build(),item={
 order:1+Math.max(...current.map(p=>p.order)),id,place,english:english||id.replaceAll('-',' '),
 title:place+'手记',label:'构图草案',line:'从远处认出山形，在近处找到来路。',note:'以下三景为通用构图示意，待按目的地绘制。',art:'sketch',
 names:['远望','停留','回首'],captions:['从山脚望向天际线。','沿着路走，到标记前停一停。','回头，远山还在。'],
 focus:[50,54],action:'点标记靠近',description:place+'的构图草案',
 translation:{
  place:english||id.replaceAll('-',' '),title:'The Way Back',action:'Tap the marker',
  line:'Follow the ridge to a bend in the trail. Look back.',
  note:'A study in three sketches. Landscape and poems are illustrative.',
  names:['Arrival','A pause','Looking back'],alt:'A distant ridge above a winding path.',
  views:['A mountain on the horizon.','A marker beside the trail.','The mountains seen from the path.'],
  poems:[
   [0,'初见','First sight','岭外一峰青，云开万壑明。前山犹未到，先听隔溪声。','One blue peak beyond the ridge. / Clouds part over the valleys. / Before we reach the hill / we hear the stream.'],
   [1,'小驻','A pause','石上停双履，林间落日斜。风来翻一叶，恰似故园花。','My shoes rest on a stone. / The sun slants through the trees. / A leaf turns in the wind, / a flower from home.'],
   [2,'回首','Looking back','回首来时路，苍山一线低。暮云收欲尽，犹听旧时溪。','I turn to see the trail. / The ridge is a low blue line. / The last clouds drift away. / I still hear the stream.']
  ]
 }
};
fs.writeFileSync(file,JSON.stringify(item,null,2)+'\n',{flag:'wx'});build();
console.log('已新建 routes/'+id+'.json。替换草图与文字后，运行 node tools/build.cjs。');
