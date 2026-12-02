(() => {
'use strict';
const nodes=window.AVW_PROLOGUE, key='animevaifu.story.v1';
const fresh=()=>({schemaVersion:1,playerName:'',nodeId:nodes[0].id,completed:false,readNodeIds:[]});
let state=fresh(),bad=false,storageOK=true,timer=null,full='',shown=0,doneCallback=null;
try {
 const raw=localStorage.getItem(key);
 if(raw!==null){
  const s=JSON.parse(raw);
  if(!s||s.schemaVersion!==1||typeof s.playerName!=='string'||s.playerName.length>24||/[\x00-\x1f\x7f]/.test(s.playerName)||typeof s.completed!=='boolean'||!nodes.some(n=>n.id===s.nodeId)||!Array.isArray(s.readNodeIds)||s.readNodeIds.some(id=>!nodes.some(n=>n.id===id)))throw Error('save');
  const nameIndex=nodes.findIndex(n=>n.speakerId==='name'),idx=nodes.findIndex(n=>n.id===s.nodeId);
  if((idx>nameIndex||s.completed)&&!s.playerName.trim())throw Error('name');
  state=s;
 }
} catch(e){bad=true;}
const panel=document.createElement('section');
panel.id='avw-prologue';panel.hidden=true;panel.setAttribute('aria-label','Пролог: Двадцатая попытка');
panel.innerHTML='<div class="vn-shell"><header class="vn-top"><span>ANIMEVAIFU · СЮЖЕТ</span><button type="button" id="vn-new">Новая история</button></header><div class="vn-emblem" aria-hidden="true">XX</div><div class="vn-title"><small id="vn-place">ЗАЛ ЗЕРКАЛА</small><h1>Двадцатая попытка</h1><p>Память молчит. Отражение помнит.</p></div><article class="vn-dialog"><div id="vn-speaker"></div><p id="vn-text"></p><form id="vn-form" hidden><label for="vn-name">Имя героя</label><input id="vn-name" maxlength="24" autocomplete="off" required><button type="submit">Подтвердить имя</button></form><p id="vn-status" role="status"></p><div class="vn-actions"><button type="button" id="vn-skip">Пропустить прочитанное</button><button type="button" id="vn-next">Далее →</button></div><details id="vn-history"><summary>История реплик</summary><div id="vn-log"></div></details><small class="vn-help">Enter / пробел — раскрыть текст или продолжить · Прогресс сохраняется автоматически</small></article></div>';
document.body.append(panel);
const q=id=>panel.querySelector('#'+id), text=q('vn-text'),next=q('vn-next'),form=q('vn-form'),input=q('vn-name'),skip=q('vn-skip'),status=q('vn-status');
const index=()=>nodes.findIndex(n=>n.id===state.nodeId),node=()=>nodes[index()];
const substitute=s=>s.replaceAll('{playerName}',state.playerName);
function save(){try{localStorage.setItem(key,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}status.textContent=storageOK?'':'Браузер не разрешает сохранение. Прогресс доступен только до закрытия страницы.';}
function stop(){clearInterval(timer);timer=null;}
function reveal(){stop();shown=full.length;text.textContent=full;}
function finish(){stop();state.completed=true;save();panel.hidden=true;document.body.classList.remove('vn-active');if(doneCallback){const cb=doneCallback;doneCallback=null;cb();}}
function forward(){
 if(bad)return;
 if(shown<full.length){reveal();return;}
 if(node().speakerId==='name')return;
 if(!state.readNodeIds.includes(node().id))state.readNodeIds.push(node().id);
 if(index()===nodes.length-1){finish();return;}
 state.nodeId=nodes[index()+1].id;save();render();
}
function render(){
 stop();
 const n=node(),kind=n.speakerId;
 panel.dataset.nodeIndex=String(index()+1);
 q('vn-speaker').textContent=({n:'',w:'Незнакомка',h:state.playerName||'Ты',s:'Система',name:'Система',gate:'Система',v:'Неизвестный голос'})[kind];
 q('vn-place').textContent=index()>=54?'РАЗРУШЕННОЕ СВЯТИЛИЩЕ':'ЗАЛ ЗЕРКАЛА';
 full=substitute(n.text);shown=0;text.textContent='';
 form.hidden=kind!=='name';next.hidden=kind==='name';skip.disabled=!state.readNodeIds.includes(n.id)||kind==='name'||kind==='gate';
 next.textContent=kind==='gate'?'Коснуться зеркала':index()===nodes.length-1?'Начать первый бой →':'Далее →';
 q('vn-log').replaceChildren();
 for(const old of nodes.slice(0,index()).filter(x=>state.readNodeIds.includes(x.id))){
  const p=document.createElement('p');p.textContent=substitute(old.text);q('vn-log').append(p);
 }
 if(kind==='name'||kind==='gate'||window.AVWInstantText||matchMedia('(prefers-reduced-motion: reduce)').matches)reveal();
 else timer=setInterval(()=>{shown=Math.min(full.length,shown+2);text.textContent=full.slice(0,shown);if(shown===full.length)stop();},24);
 if(kind==='name'){input.value=state.playerName;input.focus();}
}
next.onclick=forward;
text.onclick=()=>{if(!bad)reveal();};
form.onsubmit=e=>{
 e.preventDefault();const name=input.value.trim();
 if(!name||name.length>24||/[\x00-\x1f\x7f]/.test(name)){status.textContent='Введите имя: от 1 до 24 символов, без управляющих знаков.';return;}
 state.playerName=name;state.readNodeIds.push(node().id);state.nodeId=nodes[index()+1].id;save();render();next.focus();
};
skip.onclick=()=>{
 if(bad)return;reveal();
 let i=index();
 while(i<nodes.length-1&&state.readNodeIds.includes(nodes[i].id)&&!['name','gate'].includes(nodes[i].speakerId))i++;
 state.nodeId=nodes[i].id;save();render();
};
function newStory(){
 if(!confirm('Начать новую историю? Имя и позиция пролога будут сброшены. Рекорды и цели боя сохранятся.'))return false;
 if(window.AVWYoru)window.AVWYoru.reset();if(window.AVWAoi)window.AVWAoi.reset();state=fresh();bad=false;save();form.hidden=true;next.hidden=false;render();return true;
}
q('vn-new').onclick=newStory;
document.addEventListener('keydown',e=>{
 if(panel.hidden||bad||e.repeat||!['Enter',' '].includes(e.key)||e.target.closest('input,button,summary,textarea,select'))return;
 e.preventDefault();forward();
});
window.AVWPrologue={newStory, start(callback){
 doneCallback=callback;
 if(state.completed&&!bad){finish();return;}
 panel.hidden=false;document.body.classList.add('vn-active');
 if(bad){q('vn-speaker').textContent='Сохранение недоступно';text.textContent='Сохранение повреждено или создано другой версией. Оно не перезаписано. Кнопка «Новая история» позволит начать заново после подтверждения.';next.hidden=true;skip.disabled=true;return;}
 render();if(!storageOK)save();
}};
})();
