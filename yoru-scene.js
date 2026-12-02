(()=>{
'use strict';
const key='animevaifu.yoru.v1';
const lines=[
['','Рыцарь рассыпался тёмными искрами. Ты всё ещё видел перед собой четыре самоцвета, хотя каменный пол под ногами снова казался совершенно обычным.'],
['Незнакомка','Руку убери от обломков. Они ещё держат Хаос.'],
['','Из-за колонны вышла невысокая девушка. Между её ладонями раскрылся бирюзовый цветок. Тёплый свет коснулся твоих пальцев.'],
['Ты','Это ты помогала мне во время боя?'],
['Незнакомка','Я только пришла. Сядь. Сначала посмотрим, что с тобой.'],
['','Она потянулась к твоему запястью — уверенно, словно уже знала, где искать рану. Затем замерла.'],
['Незнакомка','Здесь… ничего. Даже следа.'],
['Ты','А должно быть?'],
['Незнакомка','После встречи с этим рыцарем обычно остаётся больше вопросов к лекарю. Я Ёру. А тебя как зовут?'],
['Ты','{playerName}.'],
['Ёру','Знаю… То есть теперь знаю. Не смотри так. Голова не кружится?'],
['','Ты заметил, как она сжала пальцы. Цветок на мгновение погас и снова засветился.'],
['Ёру','Скажи… ты помнишь, как оказался здесь?'],
['choice','Что рассказать Ёру?'],
['Ёру','Пойдём. У холодного разлома есть старая дорога к убежищу. Здесь разговаривать опасно.'],
['Ты','Ты всегда помогаешь людям, которые появляются из ниоткуда?'],
['Ёру','Нет. Некоторым сначала приходится объяснять, что стоять под треснувшим сводом — плохая идея.'],
['','Она шагнула к выходу, но остановилась, проверяя, идёшь ли ты следом. На её ладони всё ещё светился маленький цветок.']
];
const options=[
['yoru_told_about_mirror','Зеркало. Женщина. Она сказала, что я уже возвращался.','Зеркало?.. Тише. Не произноси это рядом с осколками. Я не обещаю ответить на всё. Но выслушаю тебя, когда выберемся.'],
['yoru_asked_for_safety','Только обрывки. Сначала скажи, где мы.','В старом святилище, у разлома. Хорошо, что спрашиваешь о том, что сейчас важно. До убежища можно дойти. Держись рядом.'],
['yoru_questioned_recognition','А ты уже знаешь ответ?','Я… знаю, как выглядит человек после разлома. И сейчас тебе лучше не оставаться одному. Остальное обсудим по дороге.']
];
let state=null,broken=false,callback=null;
try{const raw=localStorage.getItem(key);if(raw){state=JSON.parse(raw);if(!state||state.version!==1||!Number.isInteger(state.index)||state.index<0||state.index>=lines.length||typeof state.completed!=='boolean'||!state.checkpoint||!Array.isArray(state.checkpoint.grid)||!Number.isFinite(state.checkpoint.player)||!(state.choice===null||options.some(o=>o[0]===state.choice)))throw Error();}}catch{broken=true;state=null;}
const root=document.createElement('section');root.id='yoru-scene';root.hidden=true;
root.setAttribute('aria-label','Встреча с Ёру');
root.innerHTML='<div class="yoru-layout"><img alt="Ёру с цветком целебной магии"><article><small>ГЛАВА I · ПОСЛЕ БИТВЫ</small><h1>Знакомое прикосновение</h1><h2 id="yoru-speaker"></h2><p id="yoru-text"></p><div id="yoru-options"></div><p id="yoru-warning" role="status"></p><button id="yoru-next" type="button">Далее →</button></article></div>';
root.querySelector('img').src='assets/story/references/ёру/утвержденная ёра.webp';document.body.append(root);
const q=s=>root.querySelector(s);
function save(){try{localStorage.setItem(key,JSON.stringify(state));q('#yoru-warning').textContent='';}catch{q('#yoru-warning').textContent='Сохранение недоступно. Не закрывай страницу до завершения разговора.';}}
function render(){
const [speaker,text]=lines[state.index];let name='Ты';try{name=JSON.parse(localStorage.getItem('animevaifu.story.v1')).playerName||name;}catch{}
const emotion=({1:'serious',4:'serious',6:'surprised',8:'neutral',10:'shy',12:'sad',14:'serious',16:'happy'})[state.index]||'neutral';
q('img').src='assets/story/references/ёру/expressions/'+emotion+'.png';
q('#yoru-speaker').textContent=speaker==='Ты'?name:speaker==='choice'?'Твой ответ':speaker;
q('#yoru-text').textContent=text.replaceAll('{playerName}',name);
q('#yoru-options').replaceChildren();q('#yoru-next').hidden=speaker==='choice'&&!state.choice;
if(speaker==='choice'){
 if(state.choice){q('#yoru-speaker').textContent='Ёру';q('#yoru-text').textContent=options.find(o=>o[0]===state.choice)[2];}
 else for(const [flag,label] of options){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{if(state.choice)return;state.choice=flag;save();render();};q('#yoru-options').append(b);}
}
q('#yoru-next').textContent=state.index===lines.length-1?'Отправиться к холодному разлому →':'Далее →';
}
q('#yoru-next').onclick=()=>{
 if(lines[state.index][0]==='choice'&&!state.choice)return;
 if(state.index===lines.length-1){state.completed=true;save();root.hidden=true;document.body.classList.remove('yoru-active');const cb=callback;callback=null;if(cb)cb();return;}
 state.index++;save();render();
};
window.AVWYoru={
reset(){state=null;broken=false;try{localStorage.removeItem(key);}catch{}},
pending:()=>!!state&&!state.completed,
checkpoint:()=>state&&state.checkpoint,
start(checkpoint,cb){
 callback=cb;
 if(broken){root.hidden=false;document.body.classList.add('yoru-active');q('#yoru-text').textContent='Сохранение встречи повреждено. Оно не перезаписано. Продолжить можно без сохранения этой сцены.';q('#yoru-next').textContent='Продолжить без сохранения';q('#yoru-next').onclick=()=>{root.hidden=true;document.body.classList.remove('yoru-active');cb();};return;}
 if(state&&state.completed){cb();return;}
 if(!state){state={version:1,index:0,choice:null,completed:false,checkpoint};save();}
 root.hidden=false;document.body.classList.add('yoru-active');render();
}
};
})();