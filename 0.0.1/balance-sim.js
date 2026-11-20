// Headless port of AnimeVaifu balance logic. Clock is virtual (ms).
const W=8,H=8,TYPES=4;
const DEFAULT={
 PLAYER_MAX:1000,BOSS_HP:300,UNITY_MAX:100,
 heal1:150,heal1Rk:30,shieldMs:8000,
 dblMs:15000,dblRk:3000,stunMs:10000,tripleMs:7000,
 abBonus1:5,abBonus2:15,
 basicMin:20,basicRng:11,bolt:20,boltStun:3000,strikeBase:30,strikeMult:2,strikeHeal:.7,
 cold:25,coldStun:4000,blast:20,dot:30,dotTurns:10,
 mirrorHealBoss:40,mirrorAoi:30,mirrorNidzi:25,mirrorKage:15,mirrorEmpty:25,
 interval:3,interval3:2,
 ultHeal:200,ultShieldMs:5000,ultDmg:40,
 unityCasc:12,unityBase:4,
 bossHPs:[300,300,300,300],
 waveHP:50,waveHeal:150,
 pairHeal:[60,40,50],
 thinkMs:2500,animMs:900,
};
function makeSim(C,opts){
 opts=Object.assign({eps:0,seed:null,endless:false,maxMoves:600},opts||{});
 let now,grid,froz,uses,unity,cascade,player,boss,BOSS_MAX,bossIndex,bossTurn,bossCycle,dotTurns,bossPhase,morphTurns,vuln,lastAbility,wave,mod,gameOver,win;
 let shieldUntil,doubleUntil,tripleUntil,stunUntil,playerStunUntil,taken,moves;
 const st={moves:0,dealt:0,abil:[0,0,0,0],abil2:[0,0,0,0],ults:0,perBoss:[],bossMoves:0,hpAtStart:[],healed:0,taken:0,wasted:0};
 const rand=()=>Math.floor(Math.random()*TYPES);
 const heroOf=v=>v>=20?v-20:v>=10?v-10:v,abLvl=v=>v>=20?2:v>=10?1:0;
 const lvlOf=h=>Math.min(5,1+Math.floor(uses[h]/3));
 const mult=()=>now<tripleUntil?3:now<doubleUntil?2:1;
 const phaseOf=()=>boss<=BOSS_MAX*.25?2:boss<=BOSS_MAX*.5?1:0;
 const PHASES=[[['basic','basic','bolt','basic','basic','strike'],['basic','bolt','basic','strike'],['bolt','strike','basic','strike']],[['basic','basic','cold','basic','basic','blast'],['basic','cold','basic','blast'],['cold','blast','cold','blast']],[['basic','mirror','basic','basic','mirror'],['mirror','basic','mirror','basic'],['mirror','mirror','basic','mirror']],[['basic','strike','basic','basic','bolt'],['strike','basic','bolt','basic'],['strike','bolt','strike','bolt']]];
 const MODS=['armor','regen','swift'];
 const clearFroz=()=>{froz=Array.from({length:H},()=>Array(W).fill(false))};
 const heal=n=>{const b=player;player=Math.min(C.PLAYER_MAX,player+n);st.healed+=player-b;if(player-b<n*.5)st.wasted+=n-(player-b)};
 function findMatches(){const set=new Set(),hv=(r,c)=>froz[r][c]?-1-(r*W+c):heroOf(grid[r][c]);for(let r=0;r<H;r++)for(let c=0;c<W;c++){const h=hv(r,c);let e=c+1;while(e<W&&hv(r,e)===h)e++;if(e-c>=3)for(let x=c;x<e;x++)set.add(r+','+x);let re=r+1;while(re<H&&hv(re,c)===h)re++;if(re-r>=3)for(let y=r;y<re;y++)set.add(y+','+c)}return set}
 function buildGrid(){const n=[];for(let r=0;r<H;r++){n[r]=[];for(let c=0;c<W;c++){let t;do{t=rand()}while((c>1&&heroOf(n[r][c-1])===t&&heroOf(n[r][c-2])===t)||(r>1&&heroOf(n[r-1][c])===t&&heroOf(n[r-2][c])===t));n[r][c]=t}}return n}
 function hasMoves(){return moveList().length>0}
 function moveList(){const L=[];for(let r=0;r<H;r++)for(let c=0;c<W;c++)for(const[dr,dc]of[[0,1],[1,0]]){const r2=r+dr,c2=c+dc;if(r2>=H||c2>=W||froz[r][c]||froz[r2][c2])continue;[grid[r][c],grid[r2][c2]]=[grid[r2][c2],grid[r][c]];const m=findMatches();[grid[r][c],grid[r2][c2]]=[grid[r2][c2],grid[r][c]];if(m.size)L.push({r,c,r2,c2,m})}return L}
 function makeGrid(){clearFroz();do{grid=buildGrid()}while(!hasMoves())}
 function reshuffle(){clearFroz();const vals=grid.flat();for(let t=0;t<200;t++){for(let i=vals.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[vals[i],vals[j]]=[vals[j],vals[i]]}grid=Array.from({length:H},(_,r)=>vals.slice(r*W,r*W+W));if(!findMatches().size&&hasMoves())return}makeGrid()}
 function freezeCells(n){let c=0,t=0;while(c<n&&t<200){t++;const r=Math.floor(Math.random()*H),x=Math.floor(Math.random()*W);if(!froz[r][x]){froz[r][x]=true;c++}}}
 function abilityCells(hero,level,pos){const cells=new Set();
  if(hero===1&&level===1){const[r,c]=pos.split(',').map(Number);[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&y<H&&x>=0&&x<W).sort(()=>Math.random()-.5).slice(0,lvlOf(1)>=3?4:3).forEach(([y,x])=>cells.add(y+','+x))}
  if(hero===1&&level===2)for(let r=0;r<H;r++)for(let c=0;c<W;c++)cells.add(r+','+c);
  if(hero===3&&level===1){const type=rand(),idx=Array.from({length:W*H},(_,i)=>i).sort(()=>Math.random()-.5).slice(0,Math.min(W*H,Math.ceil(W*H/2)+3*(lvlOf(3)-1)));idx.forEach(i=>grid[Math.floor(i/W)][i%W]=type)}
  if(hero===3&&level===2){[0,1,2].sort(()=>Math.random()-.5).slice(0,2).forEach(h=>activate(h,1,pos).forEach(k=>cells.add(k)))}
  return cells}
 function activate(hero,level,pos){const rk=lvlOf(hero)-1;
  if(hero===0&&level===1)heal(C.heal1+C.heal1Rk*rk);
  if(hero===0&&level===2){heal(C.healPower||C.PLAYER_MAX);shieldUntil=now+C.shieldMs}
  if(hero===2&&level===1)doubleUntil=now+C.dblMs+C.dblRk*rk;
  if(hero===2&&level===2){stunUntil=now+C.stunMs;tripleUntil=now+C.tripleMs}
  const res=abilityCells(hero,level,pos);uses[hero]++;st.abil[hero]++;if(level===2)st.abil2[hero]++;return res}
 function drop(cells){for(let c=0;c<W;c++){const vals=[],fv=[];for(let r=H-1;r>=0;r--)if(!cells.has(r+','+c)){vals.push(grid[r][c]);fv.push(froz[r][c])}while(vals.length<H){vals.push(rand());fv.push(false)}for(let r=H-1,i=0;r>=0;r--,i++){grid[r][c]=vals[i];froz[r][c]=fv[i]}}}
 const PAIRS={'0-1':()=>{heal(C.pairHeal[0]);return 8},'0-2':()=>{heal(C.pairHeal[1]);shieldUntil=Math.max(shieldUntil,now+4000);return 0},'0-3':()=>{heal(C.pairHeal[2]);return 6},'1-2':n=>n,'1-3':()=>12,'2-3':()=>{doubleUntil=Math.max(doubleUntil,now+6000);return 4}};
 function resonance(hs,count){const hv=[...hs].sort();let dmg=0;for(let i=0;i<hv.length;i++)for(let j=i+1;j<hv.length;j++){const p=PAIRS[hv[i]+'-'+hv[j]];if(p)dmg+=p(count)*mult()}return dmg}
 function baseDmg(matches){const m=mult();if(bossIndex%4!==3)return matches.size*m;let s=0;matches.forEach(k=>{const[r,c]=k.split(',').map(Number);s+=heroOf(grid[r][c])===vuln?2:.5});return Math.max(1,Math.round(s*m))}
 function damageBoss(d){boss=Math.max(0,boss-d);st.dealt+=d}
 function resolve(matches,anchor){
  while(true){
   if(!matches.size)return;
   cascade++;unity=Math.min(C.UNITY_MAX,unity+(cascade>=2?C.unityCasc*(cascade-1):C.unityBase));
   const count=matches.size,abKeys=[...matches].filter(k=>{const[r,c]=k.split(',').map(Number);return abLvl(grid[r][c])>0});
   let dmg=baseDmg(matches);const extra=new Set();
   {const hs=new Set([...matches].map(k=>{const[r,c]=k.split(',').map(Number);return heroOf(grid[r][c])}));dmg+=resonance(hs,count)}
   if(abKeys.length){const snap=abKeys.map(k=>{const[r,c]=k.split(',').map(Number);return[k,grid[r][c]]});for(const[key,v]of snap){const hero=heroOf(v),lvl=abLvl(v);dmg+=lvl===2?C.abBonus2:C.abBonus1;lastAbility={hero,lvl};activate(hero,lvl,key).forEach(k=>extra.add(k))}}
   else if(count>=4){const keep=anchor&&matches.has(anchor)?anchor:[...matches][0],[r,c]=keep.split(',').map(Number);grid[r][c]=(count>=5?20:10)+heroOf(grid[r][c]);matches.delete(keep)}
   if(mod==='armor')dmg=Math.max(1,Math.round(dmg*.8));
   damageBoss(dmg);
   if(boss>0){const ph=phaseOf();if(ph>bossPhase)bossPhase=ph}
   const cleared=new Set([...matches,...extra]);
   cleared.forEach(k=>{const[r,c]=k.split(',').map(Number);[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([y,x])=>{if(y>=0&&y<H&&x>=0&&x<W&&froz[y][x]&&!cleared.has(y+','+x))froz[y][x]=false})});
   cleared.forEach(k=>{const[r,c]=k.split(',').map(Number);grid[r][c]=-1});drop(cleared);now+=C.animMs;anchor=null;
   matches=findMatches();
  }}
 function bossAction(){const cyc=PHASES[bossIndex%4][phaseOf()],action=cyc[bossCycle%cyc.length];bossCycle++;
  if(now<stunUntil)return;
  const blocked=now<shieldUntil;const hit=n=>{n=Math.round(n*(1+(C.waveDmg||0)*wave));st.lastAmt=n;if(!blocked){player=Math.max(0,player-n);taken+=n;st.taken+=n}};let amount=0;
  if(action==='basic')hit(C.basicMin+Math.floor(Math.random()*C.basicRng));
  if(action==='mirror'){if(!lastAbility)hit(C.mirrorEmpty);else{const hh=lastAbility.hero,m=lastAbility.lvl;if(hh===0)boss=Math.min(BOSS_MAX,boss+C.mirrorHealBoss*m);else if(hh===1)hit(C.mirrorAoi*m);else if(hh===2)hit(C.mirrorNidzi*m);else{freezeCells(4*m);hit(C.mirrorKage)}}}
  if(action==='bolt'){freezeCells(2);hit(C.bolt);playerStunUntil=now+C.boltStun}
  if(action==='strike'){hit((C.strikeBase+Math.floor(Math.random()*11))*C.strikeMult);boss=Math.min(BOSS_MAX,boss+Math.round(st.lastAmt*C.strikeHeal))}
  if(action==='cold'){freezeCells(3);hit(C.cold);playerStunUntil=now+C.coldStun}
  if(action==='blast'){freezeCells(5);hit(C.blast);dotTurns=C.dotTurns}
  if(mod==='regen')boss=Math.min(BOSS_MAX,boss+15);
 }
 function startBoss(){boss=BOSS_MAX;bossPhase=0;morphTurns=0;vuln=Math.floor(Math.random()*4);bossTurn=0;bossCycle=0;dotTurns=0;if(!hasMoves())reshuffle();st.bossMovesStart=st.moves;st.hpAtStart.push(player)}
 function finishTurn(){
  if(boss<=0){st.perBoss.push(st.moves-st.bossMovesStart);
   if(opts.endless){wave++;bossIndex=wave%4;BOSS_MAX=C.bossHPs[0]+C.waveHP*wave;player=Math.min(C.PLAYER_MAX,player+C.waveHeal);mod=wave>=1&&Math.random()<.75?MODS[Math.floor(Math.random()*3)]:'none';startBoss();return}
   if(bossIndex<3){bossIndex++;BOSS_MAX=C.bossHPs[bossIndex];startBoss();return}
   gameOver=true;win=true;return}
  if(player<=0){gameOver=true;return}
  const interval=phaseOf()>=2||mod==='swift'?C.interval3:C.interval;
  if(bossTurn>=interval){bossTurn=0;if(dotTurns>0){if(now>=shieldUntil){player=Math.max(0,player-C.dot);taken+=C.dot;st.taken+=C.dot}dotTurns--}bossAction();if(player<=0){gameOver=true;return}}
  if(!hasMoves())reshuffle();
 }
 function score(mv){let s=mv.m.size;let ab=0;mv.m.forEach(k=>{});
  // tile values after swap
  [mv.r,mv.c,mv.r2,mv.c2];
  [[mv.r,mv.c],[mv.r2,mv.c2]];
  const g=grid;[g[mv.r][mv.c],g[mv.r2][mv.c2]]=[g[mv.r2][mv.c2],g[mv.r][mv.c]];
  mv.m.forEach(k=>{const[r,c]=k.split(',').map(Number);const v=g[r][c],l=abLvl(v);if(l){const h=heroOf(v);let b=l===2?8:4;if(h===0)b=player<C.PLAYER_MAX*.6?b+6:b-3;if(h===1&&l===2)b+=4;ab+=b}});
  [g[mv.r][mv.c],g[mv.r2][mv.c2]]=[g[mv.r2][mv.c2],g[mv.r][mv.c]];
  if(mv.m.size>=5)s+=3;else if(mv.m.size===4)s+=2;
  return s+ab}
 function run(){
  now=0;makeGrid();uses=[0,0,0,0];unity=0;cascade=0;player=C.PLAYER_MAX;BOSS_MAX=C.bossHPs[0];bossIndex=0;wave=0;mod='none';lastAbility=null;gameOver=false;win=false;
  shieldUntil=doubleUntil=tripleUntil=stunUntil=playerStunUntil=0;taken=0;
  startBoss();
  let guard=0;
  while(!gameOver&&st.moves<opts.maxMoves){
   if(now<playerStunUntil)now=playerStunUntil;
   if(unity>=C.UNITY_MAX){unity=0;st.ults++;heal(C.ultHeal);shieldUntil=Math.max(shieldUntil,now+C.ultShieldMs);damageBoss(C.ultDmg*mult());if(boss<=0){finishTurn();continue}}
   const L=moveList();if(!L.length){reshuffle();continue}
   let mv;if(Math.random()<opts.eps)mv=L[Math.floor(Math.random()*L.length)];else{let best=-1;for(const x of L){const s=score(x)+Math.random()*.5;if(s>best){best=s;mv=x}}}
   now+=C.thinkMs;
   [grid[mv.r][mv.c],grid[mv.r2][mv.c2]]=[grid[mv.r2][mv.c2],grid[mv.r][mv.c]];
   const m=findMatches();
   bossTurn++;morphTurns++;st.moves++;if(bossIndex%4===3&&morphTurns%2===0)vuln=(vuln+1+Math.floor(Math.random()*3))%4;
   cascade=0;resolve(m,mv.r2+','+mv.c2);finishTurn();
  }
  return {win,bossIndex,wave,moves:st.moves,player,taken:st.taken,st,time:now/1000};
 }
 return run;
}
module.exports={makeSim,DEFAULT};
