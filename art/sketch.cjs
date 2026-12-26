// 通用构图稿。第二景的标志位于 (50%,54%)。
module.exports=function(scene){
 const y=[280,330,210][scene],x=[470,800,1140][scene];
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#e0e4d7"/><circle cx="'+x+'" cy="245" r="87" fill="#e6a669"/><path d="M0 442L420 '+y+' 650 355 1110 220 1600 384V900H0Z" fill="#93aeaa"/><path d="M0 550Q500 315 860 473T1600 396V900H0Z" fill="#486f6f"/><path d="M0 651Q420 432 880 530T1600 520V900H0Z" fill="#264746"/><path d="M800 525Q750 603 '+x+' 900H1020Q700 643 800 525Z" fill="#cbb995"/><path d="M800 550V455" stroke="#e2d5b6" stroke-width="8"/><path d="M748 461H852V511H748Z" fill="#d67a48"/></svg>';
};
