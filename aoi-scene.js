(()=>{
'use strict';
const key='animevaifu.aoi.v1';
const lines=[
['','Ледяная глыба осела, и треск разлома стих. На камнях осталась тонкая полоска инея.'],
['Ёру','Все целы? Аой, проверь проход.'],
['Аой','Уже проверила. Дорога к убежищу свободна, но ненадолго.'],
['','Аой подняла с земли обломок с выцветшей повязкой и осторожно стряхнула снег.'],
['Ты','Это твоё?'],
['Аой','Нет. Ты оставил её здесь, когда помогал выводить людей через разлом.'],
['Ты','Я этого не помню.'],
['Аой','Вижу. Ты изменился. Раньше бросился бы вперёд, не спросив, кто остался позади.'],
['Ёру','Аой…'],
['Аой','Я не обвиняю его. Тогда ты вернулся за последним человеком. Поэтому повязка и осталась здесь.'],
['Ты','Удалось вывести всех?'],
['Аой','Всех, кого мы нашли. Остальных я всё ещё ищу.'],
['','Она завязала повязку на рукояти оружия и указала на огни за ледяной пеленой.'],
['Аой','Убежище близко. Там нас впустят, если стража ещё держит ворота. Пойдём.']
];
let state=null,callback=null,broken=false;
try{const raw=localStorage.getItem(key);if(raw){state=JSON.parse(raw);if(!state||state.version!==1||!Number.isInteger(state.index)||state.index<0||state.index>=lines.length||typeof state.completed!=='boolean'||!state.checkpoint||!Array.isArray(state.checkpoint.grid)||!Array.isArray(state.checkpoint.timers))throw Error();}}catch{state=null;broken=true;}
const root=document.createElement('section');root.id='aoi-scene';root.hidden=true;root.setAttribute('aria-label','Разговор с Аой');
root.innerHTML='<article><small>ГЛАВА I · ПОСЛЕ БИТВЫ</small><h1>След на снегу</h1><h2></h2><p class="aoi-text"></p><p class="aoi-warning" role="status"></p><button type="button">Далее →</button></article>';
document.body.append(root);
const speaker=root.querySelector('h2'),text=root.querySelector('.aoi-text'),warning=root.querySelector('.aoi-warning'),next=root.querySelector('button');
function save(){try{localStorage.setItem(key,JSON.stringify(state));warning.textContent='';}catch{warning.textContent='Сохранение недоступно. Не закрывай страницу до завершения разговора.';}}
function render(){let name='Ты';try{name=JSON.parse(localStorage.getItem('animevaifu.story.v1')).playerName||name;}catch{}const line=lines[state.index];speaker.textContent=line[0]==='Ты'?name:line[0];text.textContent=line[1];next.textContent=state.index===lines.length-1?'Идти к убежищу →':'Далее →';next.focus();}
next.onclick=()=>{if(state.index===lines.length-1){state.completed=true;save();root.hidden=true;document.body.classList.remove('aoi-active');const cb=callback;callback=null;if(cb)cb();return;}state.index++;save();render();};
window.AVWAoi={
reset(){state=null;broken=false;try{localStorage.removeItem(key);}catch{}},
pending:()=>!!state&&!state.completed,
checkpoint:()=>state&&state.checkpoint,
start(checkpoint,cb){callback=cb;if(broken){root.hidden=false;document.body.classList.add('aoi-active');text.textContent='Сохранение встречи повреждено и не перезаписано. Продолжить можно без сохранения этой сцены.';next.textContent='Продолжить';next.onclick=()=>{root.hidden=true;document.body.classList.remove('aoi-active');cb();};return;}if(state&&state.completed){cb();return;}if(!state){state={version:1,index:0,completed:false,checkpoint};save();}root.hidden=false;document.body.classList.add('aoi-active');render();}
};
})();
