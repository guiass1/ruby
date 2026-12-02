
"use strict";
const $=id=>document.getElementById(id);
const fields=["lc","lt","lp","lr","sc","st","sp","sr","hoursDay"];
const classes={
 melee:{label:"Guerreiro · Melee",data:{sc:0,st:0,sp:0,sr:0,hoursDay:0,b1:false,b2:false,b3:false}},
 distance:{label:"Arqueiro · Distance",data:{sc:0,st:0,sp:0,sr:0,hoursDay:0,b1:false,b2:false,b3:false}},
 magic:{label:"Mago · Magic",data:{sc:0,st:0,sp:0,sr:0,hoursDay:0,b1:false,b2:false,b3:false}}
};
let activeClass="melee";
const num=id=>{const v=Number($(id).value);return Number.isFinite(v)?Math.max(0,v):0};
const fmt=n=>Math.max(0,Math.floor(n)).toLocaleString("pt-BR");
const duration=hours=>{if(!Number.isFinite(hours)||hours<0)return "—";const total=Math.ceil(hours*60),days=Math.floor(total/1440),h=Math.floor(total%1440/60),m=total%60;return days?`${days}d ${h}h ${m}min`:`${h}h ${m}min`};
const xpLevel=l=>l<=0?0:Math.pow(l,3+l/1000);
const rawSkill=(v,e)=>v<=0?0:Math.pow(v,v/1000+e);
const xpSkill=v=>{if(v<=0)return 0;const low=rawSkill(v,2.373),high=rawSkill(v,2.171);return v<55?low:high+rawSkill(55,2.373)-rawSkill(55,2.171)};
const bonus=()=>1+["b1","b2","b3"].filter(id=>$(id).checked).length*.12;
function calc(prefix,fn,current,target,progress,rate){
 const effective=rate*bonus();
 if(current===0&&target===0&&progress===0){
  ["Next","Rem","Time"].forEach(k=>$(prefix+k).textContent="—");$(prefix+"Eff").textContent=fmt(effective);
  return {remaining:0,effective,blank:true};
 }
 const next=Math.max(0,fn(current+1)-fn(current)-progress);
 const remaining=target<current?NaN:Math.max(0,fn(target)-fn(current)-progress);
 $(prefix+"Next").textContent=fmt(next);$(prefix+"Rem").textContent=Number.isNaN(remaining)?"Alvo menor que atual":fmt(remaining);
 $(prefix+"Eff").textContent=fmt(effective);
 $(prefix+"Time").textContent=Number.isNaN(remaining)?"—":remaining===0?"0h 0min":effective>0?duration(remaining/effective):"Defina XP/h";
 return {remaining,effective,blank:false};
}
function captureClass(){const d=classes[activeClass].data;["sc","st","sp","sr","hoursDay","b1","b2","b3"].forEach(id=>d[id]=$(id).type==="checkbox"?$(id).checked:num(id))}
function showClass(key,skip){if(!skip)captureClass();activeClass=key;const d=classes[key].data;
 ["sc","st","sp","sr","hoursDay","b1","b2","b3"].forEach(id=>{if($(id).type==="checkbox")$(id).checked=!!d[id];else $(id).value=d[id]??0});
 document.querySelectorAll("[data-class]").forEach(btn=>btn.classList.toggle("on",btn.dataset.class===key));
 $("classDescription").textContent="Dados independentes de "+classes[key].label+".";update()}
const dias=n=>fmt(n)+(n===1?" dia":" dias");
function update(){
 calc("l",xpLevel,num("lc"),num("lt"),num("lp"),num("lr"));
 const a=num("sc"),b=num("st"),r=calc("s",xpSkill,a,b,num("sp"),num("sr")),daily=num("hoursDay");
 if(r.blank)$("skillStatus").textContent="Preencha os dados para calcular.";
 else if(b<a)$("skillStatus").textContent="O alvo precisa ser igual ou maior que a skill atual.";
 else if(Number.isNaN(r.remaining))$("skillStatus").textContent="Confira o alvo da skill.";
 else if(r.remaining===0)$("skillStatus").textContent="Meta alcançada ou sem XP restante.";
 else if(r.effective<=0)$("skillStatus").textContent="Informe o XP por hora para estimar o tempo.";
 else $("skillStatus").textContent="Progresso calculado para "+classes[activeClass].label+"."+(a<55&&b>=55?" O trajeto cruza o nível 55: estimativa com emenda, ainda sem validação com dados do jogo.":"");
 $("sDays").textContent=r.blank||Number.isNaN(r.remaining)?"—":r.remaining===0?"0 dias":r.effective>0&&daily>0?dias(Math.ceil((r.remaining/r.effective)/daily)):"Defina horas por dia";
 captureClass();
}
const TABS=[["pageLevel","tabLevel","level"],["pageSkill","tabSkill","skill"],["pageTreino","tabTreino","treino"],["pageListas","tabListas","listas"],["pageMarket","tabMarket","market"],["pageRevendedores","tabRevendedores","revendedores"],["pageInfo","tabInfo","info"]];
function showTab(which){TABS.forEach(([p,b,k])=>{$(p).classList.toggle("active",which===k);$(b).classList.toggle("on",which===k)})}
TABS.forEach(([p,b,k])=>$(b).addEventListener("click",()=>showTab(k)));
document.querySelectorAll("[data-class]").forEach(btn=>btn.addEventListener("click",()=>showClass(btn.dataset.class)));
fields.forEach(id=>$(id).addEventListener("input",update));["b1","b2","b3"].forEach(id=>$(id).addEventListener("change",update));
$("resetClass").addEventListener("click",()=>{classes[activeClass].data={sc:0,st:0,sp:0,sr:0,hoursDay:0,b1:false,b2:false,b3:false};showClass(activeClass,true)});

/* ===== Catálogo e Treino ===== */
const MOBS=[
["Crab",1,20,5,"3-5",null,""],["Rat",1,25,8,"3-5",null,""],["Rat 2 (Grey Rat)",3,35,12,"4-6",null,""],
["Crow",6,40,18,"6-10",null,""],["Wolf",9,50,27,"8-12",null,""],["Scorpion",12,50,30,"10-14",null,""],
["Cobra",13,50,33,"10-14",null,""],["Worm",14,55,38,"10-14",null,""],["Goblin",15,60,45,"15-20",null,""],
["Mummy",25,80,75,"15-29",36,""],["Pharaoh",35,100,113,"15-44",null,""],["Assassin",45,120,188,"25-70",71,""],
["Yellow Assassin",50,140,240,"25-70",null,""],["Assassin Ninja",55,180,300,"35-75",null,""],["Zombie",65,200,300,"40-80",null,""],
["Skeleton",75,300,375,"42-120",121,""],["Skeleton Archer",80,300,405,"52-130",null,""],["Skeleton Warrior",90,375,300,"?",null,"a"],
["Vampire",100,450,375,"60-139",171,"a"],["Red Vampire",110,530,430,"76-150",null,"a"],["Drow Assassin",120,620,490,"82-160",221,"a"],
["Drow Ranger",125,600,520,"91-169",null,"a"],["Drow Mage",130,600,550,"105-176",null,"a"],["Drow Fighter",135,680,580,"?",null,"a"],
["Drow Sorceress",140,600,620,"?",null,"a"],["Lizard Warrior",150,680,640,"100-210",301,""],["Djinn",150,680,640,"100-210",null,""],
["Lizard Archer",160,650,700,"100-230",null,""],["Lizard Shaman",170,600,740,"100-230",null,""],["Dead Eyes",170,600,640,"100-210",null,"x"],
["Lizard Captain",180,815,770,"100-250",null,""],["Lizard High Shaman",190,null,null,"?",null,"n"],["Gargoyle",190,740,1200,"100-250",326,""],
["Minotaur",225,4250,2500,"100-300",511,"m"],["Dragon Hatchling",240,10000,5500,"?",null,""],["Dragon",250,20000,11000,"?",null,""],
["Minotaur 2",250,5000,3000,"100-320",601,"m"],["Minotaur 3",275,5750,3500,"?",691,"m"],["Dragon Warden",280,30000,17000,"?",null,""],
["Ice Elemental",300,40000,26500,"?",null,""],["Ice Dragon",320,45000,31000,"?",null,""],["Yeti",350,null,null,"?",null,"n"],
["Lava Golem",375,65000,64000,"?",null,"x"],["Orthrus",400,null,null,"?",null,"n"],["Demon",450,100000,250000,"?",null,""]
];
const WEAPONS=[
["Training Dagger","melee",0,"5","Gear Merchant (1.000 gold)",""],
["Golden Training Dagger","melee",0,"4,7,9,11,13","Gear Merchant (diamantes) / Demon Lv 450",""],
["Dagger","melee",0,"15,17,19","Goblin Lv 15",""],
["Short Sword","melee",25,"20,22,24","Gear Merchant (430 gold) / Mummy, Pharaoh, Assassin",""],
["Sword","melee",75,"25,27,29","Gear Merchant (7.200 gold) / Zombie, Skeleton Warrior",""],
["Broadsword","melee",125,"30,32,34,34+1","Drow Fighter Lv 135",""],
["Lizard Slayer","melee",175,"35,37,39,41+1,43+2","Lizard Warrior Lv 150",""],
["Gargoyle Slayer","melee",175,"35,37,39","Gargoyle Lv 190 / Djinn",""],
["Minotaur Slayer","melee",275,"40+1,42+2,44+3","Minotaur Lv 225, 250 ou 275",""],
["Dragon Slayer","melee",275,"40+1,42+2,44+3","Dragon / Dragon Warden",""],
["Icy Broadsword","melee",375,"45+1,47+2,49+3","Não confirmado (a wiki diz ser idêntica à Lava Broadsword)","i"],
["Lava Broadsword","melee",375,"45+1,47+2,49+3","Orthrus Lv 400",""],
["Golden Broadsword","melee",450,"50+1,52+2,54+3,56+4,58+5,60+10","Demon Lv 450",""],
["Training Bow","distance",0,"5","Gear Merchant (1.000 gold)",""],
["Golden Training Bow","distance",0,"4,7,9,11,13","Gear Merchant (diamantes) / Demon Lv 450",""],
["Bow","distance",0,"15,17,19","Goblin Lv 15",""],
["Studded Bow","distance",25,"20,22,24","Gear Merchant (430 gold) / Mummy, Assassin",""],
["Iron Bow","distance",75,"25,27,29","Skeleton Archer",""],
["Drow Bow","distance",125,"30,32,34,34+1","Drow Ranger Lv 125",""],
["Lizard Bow","distance",175,"35,37,39,41+1,43+2","Lizard Archer Lv 160",""],
["Gargoyle Bow","distance",175,"35,37,39,41+1,43+2","Gargoyle Lv 190",""],
["Dragon Bow","distance",275,"40+1,42+2,44+3,46+4,48+5","Dragon Lv 250",""],
["Minotaur Bow","distance",275,"40+1,42+2,44+3,46+4,48+5","Minotaur Lv 225",""],
["Icy Bow","distance",375,"45+1,47+2,49+3,51+4,53+5","Yeti Lv 350",""],
["Golden Bow","distance",450,"50+1,52+2,54+3,56+4,58+5,60+10","Não informado",""],
["Training Wand","magic",0,"5","Gear Merchant (1.000 gold)",""],
["Golden Training Wand","magic",0,"4,7,9,11,13","Gear Merchant (diamantes) / Demon Lv 450",""],
["Wooden Wand","magic",0,"15,17,19","Goblin Lv 15",""],
["Novice Wand","magic",25,"20,22,24","Gear Merchant (430 gold) / Pharaoh, Assassin",""],
["Priest Wand","magic",75,"25,27,29","Skeleton Lv 75",""],
["Royal Priest Wand","magic",125,"30,32,34,34+1","Drow Mage / Drow Sorceress",""],
["Shaman Wand","magic",175,"35,37,39,41+1,43+2","Lizard High Shaman Lv 190",""],
["Gargoyle Wand","magic",175,"35,37,39,41+1,43+2","Gargoyle Lv 190 / Dead Eyes",""],
["Dragon Wand","magic",275,"40+1,42+2,44+3","Dragon / Dragon Warden",""],
["Minotaur Wand","magic",275,"40+1,42+2,44+3","Não confirmado (a wiki diz ser idêntica à Dragon Wand)","i"],
["Icy Wand","magic",375,"45+1,47+2,49+3","Não confirmado (citada na wiki; valores iguais aos da Lava Broadsword)","i"],
["Lava Wand","magic",375,"45+1,47+2,49+3","Não confirmado (citada na wiki; valores iguais aos da Lava Broadsword)","i"],
["Golden Wand","magic",450,"50+1,52+2,54+3,56+4,58+5,60+10","Não informado",""]
];
const NOTAS={a:["†","EXP da wiki antiga; pode estar desatualizada."],x:["‡","A wiki traz valores diferentes entre páginas ou versões."],
 n:["?","HP/EXP não encontrados nas fontes."],i:["~","Dados inferidos por equivalência; não confirmados."],
 m:["§","Defesa vem da amostra do RucoyCalc; a wiki cita ~250 de defesa do jogador para treinar no Minotaur. Confirme no jogo."]};
const CLS={melee:"Melee",distance:"Distance",magic:"Magic"};
const X=n=>n==null?"—":fmt(n);
const parseTiers=t=>t.split(",").map(v=>{const [a,b]=v.split("+");return{atk:+a,bonus:+(b||0)}});
const MODOS={normal:{m:1,t:10},power:{m:1.5,t:38}};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const pct=v=>(v*100).toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1})+"%";
function fillTiers(){
 const i=$("twp").value;
 if(i===""){$("ttier").innerHTML='<option value="">—</option>';return}
 const c=$("tcls").value;
 $("ttier").innerHTML=parseTiers(WEAPONS[i][3]).map((t,k)=>'<option value="'+k+'">Ataque '+t.atk+(t.bonus?" (+"+t.bonus+" "+CLS[c]+")":"")+'</option>').join("");
}
function fillWeapons(){
 const c=$("tcls").value;
 $("twp").innerHTML='<option value="">— escolha a arma —</option>'+WEAPONS.map((w,i)=>[w,i]).filter(([w])=>w[1]===c)
  .map(([w,i])=>'<option value="'+i+'">'+w[0]+(w[2]?" · Lv "+w[2]:"")+'</option>').join("");
 fillTiers();
}
function treino(){
 const wi=$("twp").value,best=$("tBest"),body=$("tBody"),lvl=num("tlv"),sk0=num("tsk");
 if(wi===""||(lvl===0&&sk0===0)){
  best.textContent=wi===""?"Escolha uma arma e preencha level e skill para ver onde treinar.":"Preencha level e skill para ver onde treinar.";
  body.innerHTML="";$("tUnknown").textContent="";return;
 }
 const w=WEAPONS[wi],t=parseTiers(w[3])[$("ttier").value||0]||parseTiers(w[3])[0],md=MODOS[$("tmode").value]||MODOS.normal;
 const skill=sk0+num("teq")+t.bonus,crit=clamp(num("tcr"),0,100)/100,alvo=clamp(num("tef")||90,1,100)/100;
 const min=md.m*(lvl/4+t.atk*skill/20),max=md.m*(lvl/4+t.atk*skill/10),avg=(min+max)/2;
 const alvos=MOBS.filter(m=>m[5]!=null).map(m=>({n:m[0],l:m[1],d:m[5],h:m[2]}));
 const dp=num("tdef");if(dp>0)alvos.push({n:"Personalizada",l:"—",d:dp,h:null});
 const lin=alvos.map(a=>{const p=(()=>{const r=max-min,b=r<=0?(min>a.d?1:0):clamp((max-a.d)/r,0,1);return(1-crit)*b+crit})();
  const e=1-Math.pow(1-p,md.t),liq=avg-a.d;
  return{...a,p,e,ok:e>=alvo-1e-12,g:a.h!=null&&liq>0?Math.ceil(a.h/liq):null}});
 lin.sort((a,b)=>a.ok!==b.ok?(a.ok?-1:1):(a.ok?b.d-a.d:b.e-a.e));
 const top=lin.find(x=>x.ok);
 let msg="Dano estimado: "+fmt(min)+"–"+fmt(max)+" ("+w[0]+", ataque "+t.atk+(t.bonus?" +"+t.bonus:"")+"). ";
 msg+=top?"Melhor monstro com defesa conhecida: "+top.n+" (defesa "+fmt(top.d)+", eficiência "+pct(top.e)+").":"Nenhum monstro com defesa conhecida atinge a eficiência alvo.";
 if(w[2]&&lvl<w[2])msg+=" Atenção: esta arma exige level "+w[2]+".";
 best.textContent=msg;
 body.innerHTML=lin.map((x,i)=>'<tr'+(top&&i===0?' class="best"':"")+'><td>'+x.n+'</td><td>'+x.l+'</td><td>'+fmt(x.d)+'</td><td>'+pct(x.p)+'</td><td class="'+(x.ok?"good":"low")+'">'+pct(x.e)+'</td><td>'+(x.g==null?"—":fmt(x.g))+'</td></tr>').join("");
 const unk=MOBS.filter(m=>m[5]==null).length;
 $("tUnknown").textContent=unk+" monstros da lista ainda não têm defesa conhecida e ficam fora da tabela. Use a defesa personalizada para testar um deles.";
}
$("tcls").addEventListener("change",()=>{fillWeapons();treino()});
$("twp").addEventListener("change",()=>{fillTiers();treino()});
["ttier","tmode"].forEach(id=>$(id).addEventListener("change",treino));
["tlv","tsk","teq","tcr","tef","tdef"].forEach(id=>$(id).addEventListener("input",treino));

/* ===== Dados dos chefes (normais e eventos) ===== */
const CHEFES=[
{o:1,n:"Goblin Lord",hp:80000,exp:50000,loc:"Goblin City (Goblins 3), geralmente numa das 4 casas ao sul.",aviso:"Não avisa no chat.",min:"Goblin",ouro:"≈ 50.000",drops:["Life Ring","Healer Glove (E/D)","Healer Belt"],obs:"Primeiro e mais fraco chefe."},
{o:2,n:"Kamon the Cursed",hp:150000,exp:100000,loc:"Mummy 2 (2º andar da pirâmide), no fundo do mapa ou no canto superior direito.",aviso:"Não avisa no chat.",min:"—",ouro:"200.000",drops:["Soul Ring","Recovery Glove (E/D)","Recovery Belt","Healer Belt"],obs:"Fraco: muitos jogadores o matam sozinhos para farmar. Mais difícil de achar que o Goblin Lord."},
{o:3,n:"Vampire King",hp:350000,exp:400000,loc:"Vampire 2: sob o portão que leva ao Vampire Farm, no extremo sul ou à esquerda da passagem.",aviso:"Avisa no chat (primeiro chefe a avisar).",min:"Vampire Prince",ouro:"?",drops:["Defense Ring","Melee Ring","Distance Ring","Magic Ring","Healer Helmet","Healer Armor","Healer Legs","Healer Belt"],obs:""},
{o:4,n:"Drow Queen",hp:450000,exp:550000,loc:"Drow 2, sempre na sala do trono.",aviso:"Não informado.",min:"Drow Princess",ouro:"?",drops:["Defense Ring","Melee Ring","Distance Ring","Magic Ring","Recovery Helmet","Recovery Armor","Recovery Legs","Recovery Belt","Recovery Backpack","Healer Backpack"],obs:"Única chefe feminina. Fácil de achar."},
{o:5,n:"General Krinok",hp:600000,exp:750000,loc:"Lizard 3. O mapa é enorme e ele pode nascer em qualquer ponto.",aviso:"Avisa no chat: “Something trembles in the lizard dungeons.” e depois “General Krinok has arrived at the lizard dungeons.”",min:"Lizard Major",ouro:"?",drops:["Superior Defense Ring","Superior Melee Ring","Superior Distance Ring","Superior Magic Ring","Recovery set (Ultra Rare)","Healer Helmet (Ultra Rare)","Healer Armor (Ultra Rare)"],obs:""},
{o:6,n:"Goliath",hp:600000,exp:750000,loc:"Gargoyle 2. Área grande, mas costuma nascer num dos cantos do mapa.",aviso:"Não informado.",min:"Gargoyle",ouro:"?",drops:["Superior Defense Ring","Superior Melee Ring","Superior Distance Ring","Superior Magic Ring","Recovery set (Ultra Rare)","Healer set (Ultra Rare)","Healer Ring"],obs:""},
{o:7,n:"Zarron Bravehorn",hp:2000000,exp:2500000,loc:"Mino 6.",aviso:"Avisa no chat: “The minotaurs are mobilizing, Zarron Bravehorn return is inevitable.”",min:"Minotaur",ouro:"?",drops:["Superior Defense Ring","Superior Melee Ring","Superior Distance Ring","Superior Magic Ring","Recovery set (Legendary)","Healer Helmet (Legendary)"],obs:"Muito rápido, com ataque em área forte e lacaios rápidos. Quase tão forte quanto o Cerberus."},
{o:8,n:"Cerberus",hp:5000000,exp:4000000,loc:"Volcano 2. Área grande, difícil de adivinhar onde nasce.",aviso:"Não informado.",min:"—",ouro:"?",drops:["Superior Defense/Melee/Distance/Magic Ring","Defense/Melee/Distance/Magic Necklace","Superior Necklaces","Golden Glove E/D (Legendary)"],obs:"Último chefe fixo da wiki, sem contar os de evento."},
{o:"★",n:"Slime Lord",hp:800000,exp:1000000,loc:"Superfície, em vários pontos (Dragons, Zombies, Desert, Goblins, Drow 1, Skell 2…).",aviso:"Não avisa no chat.",min:"Slime (invoca muitos)",ouro:"?",drops:["Swift Boots","Recovery Boots (Ultra Rare)","Healer Boots (Ultra Rare)"],obs:"Dá pouco dano, mas quase não leva dano: na prática exige muita gente."}
];
const EVENTOS={
 pascoa:{nome:"Páscoa",bosses:[
  {n:"Clyde Rabbit",hp:"?",exp:"?",loc:"Evento de Páscoa (abril). Local de nascimento não encontrado nas fontes.",aviso:"Não informado.",min:"Não informado.",drops:[],obs:"HP e EXP aparecem como ??? na wiki. O primeiro evento de Páscoa (atualização 1.25) foi de 24 de março a 11 de abril. Drops não encontrados."},
  {n:"Bonnie Rabbit",hp:"?",exp:"?",loc:"Evento de Páscoa (abril). Local de nascimento não encontrado nas fontes.",aviso:"Não informado.",min:"Não informado.",drops:[],obs:"HP e EXP aparecem como ??? na wiki. Drops não encontrados."}
 ]},
 halloween:{nome:"Halloween",bosses:[
  {n:"Haunted Willow",hp:"?",exp:"?",loc:"Pode nascer quase em qualquer lugar.",aviso:"Não avisa no chat.",min:"Haunted Sapling",drops:["Golden Helmet (Ultra Rare)","Golden Hood (Ultra Rare)","Golden Hat (Ultra Rare)","Golden Armor (Ultra Rare)","Golden Light Armor (Ultra Rare)","Golden Robe (Ultra Rare)","Boss Jewel"],obs:"Primeiro chefe com variação do Golden Set (Rusted Golden Set, raridade mítica). Exige muita gente."},
  {n:"Wicked Pumpkin",hp:"?",exp:"?",loc:"Em 2022 nasceu em Desert, Goblins, Assassin Maze 1 (costuma ser puxado para a Town 1) e Crows. A wiki diz que os locais mudam entre edições.",aviso:"Não avisa no chat.",min:"Nenhum.",drops:["Boss Jewel"],obs:"Muito fraco e fácil de matar sozinho: se você o achar sem outros jogadores, dá para farmar os drops. Sem level definido. O Boss Jewel evolui equipamento de Rare para Mythic no Blacksmith (Town 2). Os demais drops não foram encontrados."},
  {n:"La Calaca",hp:"?",exp:"?",loc:"Em 2022 nasceu em Drow 1, Skeleton 2, Zombie e Lizard 1 (na área alcançada pelo caminho dos Drow, antes do portal para a Town 2). Os locais mudam entre edições.",aviso:"Não avisa no chat.",min:"Skeleton Warrior",drops:["Golden Helmet (Ultra Rare)","Golden Hood (Ultra Rare)","Golden Hat (Ultra Rare)","Golden Armor (Ultra Rare)","Golden Light Armor (Ultra Rare)","Boss Jewel"],obs:"Um pouco mais forte que o Wicked Pumpkin, mas ainda dá para farmar sozinho com um personagem mais forte, se você o achar sem outros jogadores."}
 ]},
 natal:{nome:"Natal",bosses:[
  {n:"Evil Snowman",hp:"?",exp:"?",loc:"Drow 1 (local de nascimento na wiki; pode aparecer em quase qualquer lugar).",aviso:"Não avisa no chat.",min:"Nenhum.",drops:["Recovery Glove E/D (Ultra Rare)","Recovery Legs (Ultra Rare)","Healer Legs (Ultra Rare)","Healer Belt (Ultra Rare)","Healer Boots (Ultra Rare)","Healer Backpack (Ultra Rare)","Golden Robe (Ultra Rare)"],obs:"O chefe mais fraco do evento: com level e atributos médios dá para derrotá-lo sem muita dificuldade."},
  {n:"Evil Santa",hp:"?",exp:"?",loc:"Ice 1 (área aberta). Em edições antigas nascia na entrada dos Dragons.",aviso:"“There's a chilling wind disturbing in the north.” e, em seguida, uma mensagem dizendo que o Evil Santa chegou.",min:"Healer Elf",drops:["Recovery set (Legendary)","Healer set (Legendary)","Superior Healer Ring","Superior Healer Necklace","Superior Recovery Ring","Superior Recovery Necklace","Golden Armor (Legendary)","Golden Light Armor (Legendary)","Golden Robe (Legendary)"],obs:"O mais difícil do evento de Natal: exige muita gente."}
 ]},
 drakon:{nome:"Drakon (sazonal)",sazonal:true,bosses:[
  {n:"Drakon The Devourer",hp:"?",exp:"?",loc:"Evento sazonal de setembro; a wiki cita 14 e 15 de setembro de 2024. Local não encontrado nas fontes.",aviso:"Não informado.",min:"Não informado.",drops:["Titan Legs (Lv 650, armadura 58, +2% de XP de Titan)"],obs:"Introduziu o Titan Set, o conjunto mais forte do jogo. Até a atualização 1.30.5 só existia a Titan Legs. Outros drops não encontrados."}
 ]},
 ratking:{nome:"Rat King (sazonal)",sazonal:true,bosses:[
  {n:"Rat King",hp:"?",exp:"?",loc:"Evento sazonal. Local não encontrado nas fontes.",aviso:"Não informado.",min:"Não informado.",drops:[],obs:"Não encontrei dados deste chefe (HP, EXP, drops, aviso e datas)."}
 ]},
 korvark:{nome:"Korvark (sazonal)",sazonal:true,bosses:[
  {n:"Korvark",hp:"?",exp:"?",loc:"Evento sazonal. Local não encontrado nas fontes.",aviso:"Não informado.",min:"Não informado.",drops:[],obs:"Não encontrei dados deste chefe (HP, EXP, drops, aviso e datas)."}
 ]}
};

let lTipo="boss", lClasse="melee", lEvento="pascoa", lBossIdx=0;
const slug=n=>n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const av=(kind,n)=>'<span class="av k-'+kind+'"><b>'+n.replace(/[^A-Za-z]/g,"").charAt(0).toUpperCase()+'</b><img src="img/'+kind+'/'+slug(n)+'.png" alt="" loading="lazy"></span>';
const li=(kind,titulo,sub,det)=>'<div class="li"><button type="button" aria-expanded="false">'+av(kind,titulo)+'<span class="tt"><b>'+titulo+'</b><span>'+sub+'</span></span><span class="chev" aria-hidden="true">›</span></button><div class="det">'+det+'</div></div>';
const kv=(k,v)=>v?'<dt>'+k+'</dt><dd>'+v+'</dd>':"";
const tags=a=>'<div class="tags">'+a.map(x=>'<span class="tag">'+x+'</span>').join("")+'</div>';
const bonusMax=t=>Math.max(...parseTiers(t).map(x=>x.bonus));
const atkTxt=t=>{const a=parseTiers(t).map(x=>x.atk);const mn=Math.min(...a),mx=Math.max(...a),b=bonusMax(t);return(mn===mx?mn:mn+"–"+mx)+(b?" (+"+b+")":"")};

function currentBossArray(){
 if(lTipo==="boss") return CHEFES;
 if(lTipo==="evento") return EVENTOS[lEvento].bosses;
 return [];
}
function currentBoss(){
 const arr=currentBossArray();
 return arr[lBossIdx]||null;
}
function populateBossPicker(){
 const arr=currentBossArray();
 if(lBossIdx>=arr.length) lBossIdx=0;
 $("bossPick").innerHTML=arr.map((b,i)=>'<option value="'+i+'">'+b.n+'</option>').join("");
 $("bossPick").value=String(lBossIdx);
}
function renderBossInfo(b,evName){
 if(!b) return "";
 const hpStr=(typeof b.hp==="number")?fmt(b.hp):(b.hp||"?");
 const expStr=(typeof b.exp==="number")?fmt(b.exp):(b.exp||"?");
 const sub=(evName?"Evento · "+evName+" · ":"")+"HP "+hpStr+" · EXP "+expStr;
 return '<div class="card"><div class="boss-head">'+av("boss",b.n)+
   '<div><b>'+b.n+'</b><div class="hint">'+sub+'</div></div></div>'+
   '<dl class="kv">'+
    kv("Onde",b.loc)+
    kv("Aviso no chat",b.aviso)+
    kv("Lacaios",b.min)+
    kv("Ouro",b.ouro)+
    kv("Drops",b.drops&&b.drops.length?tags(b.drops):"")+
    kv("Obs.",b.obs)+
   '</dl></div>';
}
function updateBossSelection(){
 const b=currentBoss();
 if(!b){$("bossInfo").innerHTML="";return}
 const evName=lTipo==="evento"?EVENTOS[lEvento].nome:null;
 $("bossInfo").innerHTML=renderBossInfo(b,evName);
 previsao();
}

function listas(){
 const isBossMode=lTipo==="boss"||lTipo==="evento";
 $("lClasse").hidden=lTipo!=="weapon";
 $("lEvento").hidden=lTipo!=="evento";
 $("bossPickWrap").hidden=!isBossMode;
 $("searchWrap").hidden=isBossMode;
 $("bossInfo").hidden=!isBossMode;
 $("lPrev").hidden=!isBossMode;
 $("lList").hidden=isBossMode;
 $("lNotes").hidden=isBossMode;

 if(isBossMode){
  populateBossPicker();
  updateBossSelection();
  return;
 }

 const q=$("lq").value.trim().toLowerCase(),has=n=>n.toLowerCase().includes(q);
 let html=[],notes="";
 if(lTipo==="mob"){
  html=MOBS.filter(m=>has(m[0])).map(m=>{
   const obs=m[6]?NOTAS[m[6]][1]:"";
   const btn=m[5]!=null?'<button type="button" class="act" data-act="def" data-d="'+m[5]+'">Usar defesa '+m[5]+' no Treino</button>':"";
   return li("mob",m[0],"Lv "+m[1]+" · HP "+X(m[2])+" · EXP "+X(m[3]),
    '<dl class="kv">'+kv("Level",m[1])+kv("HP",X(m[2]))+kv("EXP",X(m[3]))+kv("Ouro",m[4])+kv("Defesa",m[5]!=null?fmt(m[5])+" (amostra RucoyCalc)":"não conhecida")+kv("Obs.",obs)+'</dl>'+btn)});
  notes="EXP até o nível 80 segue a versão mais recente da wiki; versões antigas trazem valores menores. Só 10 monstros têm defesa conhecida.";
 }else{
  html=WEAPONS.map((w,i)=>[w,i]).filter(([w])=>w[1]===lClasse&&has(w[0])).map(([w,i])=>{
   const obs=w[5]?NOTAS[w[5]][1]:"";
   return li("weapon",w[0],(w[2]?"Lv "+w[2]+" · ":"")+"Ataque "+atkTxt(w[3]),
    '<dl class="kv">'+kv("Level",w[2]||"sem requisito")+kv("Raridades",tags(parseTiers(w[3]).map(t=>t.atk+(t.bonus?" +"+t.bonus:""))))+kv("Origem",w[4])+kv("Obs.",obs)+'</dl>'+
    '<button type="button" class="act" data-act="wp" data-i="'+i+'">Usar esta arma no Treino</button>')});
  notes="“+N” é o bônus de skill da raridade. Ataques mais altos de cada arma podem exigir forja; a wiki diverge sobre quantas raridades existem. Armas sem dados confirmados trazem um aviso nos detalhes.";
 }
 $("lList").innerHTML=html.join("")||'<div class="note">Nada encontrado.</div>';
 $("lCount").textContent=html.length+(html.length===1?" item":" itens")+" · toque para abrir";
 $("lNotes").textContent=notes;
}
function segClick(id,cb){$(id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 [...$(id).children].forEach(x=>x.classList.toggle("on",x===b));cb(b.dataset.v)})}
segClick("lTipo",v=>{lTipo=v;lBossIdx=0;listas()});
segClick("lClasse",v=>{lClasse=v;listas()});
segClick("lEvento",v=>{lEvento=v;lBossIdx=0;listas()});
$("bossPick").addEventListener("change",()=>{lBossIdx=+$("bossPick").value;updateBossSelection()});
$("lq").addEventListener("input",listas);
$("lList").addEventListener("click",e=>{
 const a=e.target.closest("[data-act]");
 if(a){
  if(a.dataset.act==="def"){$("tdef").value=a.dataset.d}
  else{const i=+a.dataset.i;$("tcls").value=WEAPONS[i][1];fillWeapons();$("twp").value=String(i);fillTiers()}
  showTab("treino");treino();window.scrollTo({top:0});return;
 }
 const h=e.target.closest(".li>button");
 if(h){const box=h.parentElement;const open=box.classList.toggle("open");h.setAttribute("aria-expanded",open)}
});
document.addEventListener("error",e=>{if(e.target&&e.target.tagName==="IMG"&&e.target.closest(".av"))e.target.remove()},true);

/* ===== Previsão de chefe (por chefe) ===== */
const SERV_ALL=[];[["N",6],["S",8],["E",6],["A",4]].forEach(([l,n])=>{for(let i=1;i<=n;i++)SERV_ALL.push(l+i)});
const REGIAO={N:"North America",S:"South America",E:"Europe",A:"Asia"};
const srvName=c=>REGIAO[c[0]]+" "+c.slice(1);
const PVs={};
function pvGet(sl){if(!PVs[sl])PVs[sl]={size:7,ready:false,setup:[],P:[],Q:[],hist:[],log:[]};return PVs[sl]}
function curPV(){const b=currentBoss();if(!b)return {size:7,ready:false,setup:[],P:[],Q:[],hist:[],log:[]};return pvGet(slug(b.n))}
function pvSaveAll(){try{localStorage.setItem("rubyPrevisaoV2",JSON.stringify(PVs))}catch(e){}}
function pvLoadAll(){
 try{
  const o=JSON.parse(localStorage.getItem("rubyPrevisaoV2")||"{}");
  if(!o||typeof o!=="object")return;
  for(const k in o){
   const v=o[k];
   if(!v||(v.size!==7&&v.size!==8)||![v.P,v.Q,v.setup,v.hist,v.log].every(Array.isArray))continue;
   const todos=[...v.P,...v.Q];
   const ok=v.ready?(todos.length===24&&new Set(todos).size===24&&todos.every(c=>SERV_ALL.includes(c))):(v.setup.every(c=>SERV_ALL.includes(c))&&new Set(v.setup).size===v.setup.length);
   if(ok)PVs[k]=v;
  }
 }catch(e){}
}
function pvSnap(PV){PV.hist.push(JSON.stringify({size:PV.size,ready:PV.ready,setup:PV.setup,P:PV.P,Q:PV.Q}));if(PV.hist.length>30)PV.hist.shift()}
function pvLog(PV,m){PV.log.unshift(m);if(PV.log.length>8)PV.log.length=8}
function pvTap(c){
 const PV=curPV();
 pvSnap(PV);
 if(!PV.ready){
  if(PV.setup.includes(c)){PV.hist.pop();return}
  PV.setup.push(c);
  if(PV.setup.length>=24-PV.size){
   PV.Q=PV.setup.slice(0,24-PV.size);
   PV.P=SERV_ALL.filter(x=>!PV.Q.includes(x));
   PV.setup=[];PV.ready=true;
   pvLog(PV,"Lista montada com "+PV.P.length+" prováveis.");
  }
 }else if(PV.P.includes(c)){
  PV.P=PV.P.filter(x=>x!==c);PV.Q.push(c);
  const subiu=[];while(PV.P.length<PV.size&&PV.Q.length){const x=PV.Q.shift();PV.P.push(x);subiu.push(x)}
  pvLog(PV,c+" morreu: foi para o fim da fila e "+subiu.join(", ")+" subiu para os prováveis.");
 }else{
  PV.Q=PV.Q.filter(x=>x!==c);PV.Q.push(c);
  pvLog(PV,c+" morreu fora dos prováveis: foi para o fim da fila (a previsão errou).");
 }
 pvSaveAll();previsao();
}
function previsao(){
 const PV=curPV();
 [...$("pSize").children].forEach(b=>b.classList.toggle("on",+b.dataset.v===PV.size));
 $("pSetup").hidden=PV.ready;
 $("pMain").hidden=!PV.ready;
 const chip=(c,cls,extra)=>'<button type="button" class="srv '+cls+'" data-c="'+c+'" aria-label="'+srvName(c)+'">'+extra+'</button>';
 if(!PV.ready){
  const alvo=24-PV.size;
  $("pSetupInfo").textContent="Toque nos servidores na ordem em que os chefes morreram. Registrados: "+PV.setup.length+" de "+alvo+". Quando chegar em "+alvo+", os "+PV.size+" restantes viram os prováveis.";
  $("pSetupGrid").innerHTML=SERV_ALL.map(c=>{const k=PV.setup.indexOf(c);return chip(c,k>=0?"done":"",c+(k>=0?"<small>"+(k+1)+"</small>":""))}).join("");
 }else{
  $("pPGrid").innerHTML=PV.P.map((c,k)=>chip(c,"p",PV.size===8&&k===7?"("+c+")":c)).join("");
  $("pQGrid").innerHTML=PV.Q.map((c,k)=>chip(c,k===0?"q next":"q",c)).join("");
 }
 $("pUndo").disabled=!PV.hist.length;
 $("pLog").hidden=!PV.log.length;
 $("pLog").innerHTML=PV.log.map(m=>"<div>"+m+"</div>").join("");
}
segClick("pSize",v=>{
 const novo=+v,PV=curPV();
 if(novo===PV.size)return;
 pvSnap(PV);
 if(PV.ready){
  if(novo===8&&PV.Q.length){PV.P.push(PV.Q.shift())}
  else if(novo===7&&PV.P.length>7){PV.Q.unshift(PV.P.pop())}
 }
 PV.size=novo;
 if(!PV.ready&&PV.setup.length>=24-novo){
  PV.Q=PV.setup.slice(0,24-novo);
  PV.P=SERV_ALL.filter(x=>!PV.Q.includes(x));
  PV.setup=[];PV.ready=true;
  pvLog(PV,"Lista montada com "+PV.P.length+" prováveis.");
 }
 pvSaveAll();previsao();
});
$("lPrev").addEventListener("click",e=>{const b=e.target.closest(".srv");if(b)pvTap(b.dataset.c)});
$("pUndo").addEventListener("click",()=>{
 const PV=curPV();
 const h=PV.hist.pop();if(!h)return;
 Object.assign(PV,JSON.parse(h));
 pvLog(PV,"Última ação desfeita.");
 pvSaveAll();previsao();
});
let pvArm=null;
$("pReset").addEventListener("click",()=>{
 const b=$("pReset"),PV=curPV();
 if(!pvArm){b.textContent="Toque de novo para apagar";pvArm=setTimeout(()=>{pvArm=null;b.textContent="Reiniciar"},4000);return}
 clearTimeout(pvArm);pvArm=null;b.textContent="Reiniciar";
 PV.size=PV.size;PV.ready=false;PV.setup=[];PV.P=[];PV.Q=[];PV.hist=[];PV.log=[];
 pvLog(PV,"Lista reiniciada.");
 pvSaveAll();previsao();
});
pvLoadAll();


/* ===== Ruby Market: interface somente leitura, preparada para ingestão automática ===== */
const MK_KEY="rubyMarketAutoV2"; let mkData=[];
const mkMoney=(n,c)=>{const v=Number(n)||0;return new Intl.NumberFormat("pt-BR",{style:"currency",currency:c||"BRL",minimumFractionDigits:2,maximumFractionDigits:v<1?2:20}).format(v)};
function mkEsc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function mkRender(){const c=$("mkCurrency").value;const recent=mkData.filter(x=>Date.now()-Number(x.at)<=3600000&&x.currency===c);const units=recent.map(x=>Number(x.unit)).filter(Number.isFinite).sort((a,b)=>a-b);const totals=recent.map(x=>Number(x.total)).filter(Number.isFinite);const avg=units.length?units.reduce((a,b)=>a+b,0)/units.length:null;const med=units.length?(units.length%2?units[(units.length-1)/2]:(units[units.length/2-1]+units[units.length/2])/2):null;const tavg=totals.length?totals.reduce((a,b)=>a+b,0)/totals.length:null;
 $("mkAvg").textContent=avg===null?"—":mkMoney(avg,c);$("mkTotalAvg").textContent=tavg===null?"—":mkMoney(tavg,c);$("mkMedian").textContent=med===null?"—":mkMoney(med,c);$("mkRange").textContent=units.length?mkMoney(units[0],c)+" / "+mkMoney(units.at(-1),c):"—";$("mkCount").textContent=String(mkData.filter(x=>x.currency===c).length);$("mkHour").textContent=String(recent.length);
 $("mkRows").innerHTML=mkData.filter(x=>x.currency===c).slice(0,200).map(x=>`<tr><td>${new Date(x.at).toLocaleString("pt-BR")}</td><td>${Number(x.qty).toLocaleString("pt-BR")}</td><td>${mkMoney(x.total,c)}</td><td><b>${mkMoney(x.unit,c)}</b></td><td>${c}</td></tr>`).join("")||'<tr><td colspan="5" style="text-align:center">Nenhum dado recebido do coletor ainda</td></tr>';
}
$("mkCurrency").addEventListener("change",mkRender);
// Supabase Edge Function: market-prices deve retornar {sales:[{at,qty,total,unit,currency}]}
const MK_ENDPOINT = "https://mfdvcmconbisbnawscdn.supabase.co/functions/v1/market-prices";
function mkTimestamp(value){
 const n=Number(value);
 if(Number.isFinite(n)&&String(value).trim()!=="") return n<1e12?n*1000:n;
 const parsed=Date.parse(value);
 return Number.isFinite(parsed)?parsed:NaN;
}
async function mkFetchAutomatic(){
 const status=$("mkStatus");
 status.textContent="Conectando ao Supabase…";
 try{
  const r=await fetch(MK_ENDPOINT,{method:"GET",headers:{Accept:"application/json"},cache:"no-store"});
  const body=await r.text();
  if(!r.ok) throw new Error("HTTP "+r.status+(body?" · "+body.slice(0,180):""));
  let d;
  try{d=JSON.parse(body)}catch(e){throw new Error("A função respondeu, mas não enviou JSON válido.")}
  if(!d||!Array.isArray(d.sales)) throw new Error("Resposta recebida, mas o campo sales não existe ou não é uma lista.");
  mkData=d.sales.map(x=>({...x,_at:mkTimestamp(x.at)})).filter(x=>
   Number.isFinite(x._at)&&Number(x.qty)>0&&Number.isFinite(Number(x.unit))&&["BRL","USD"].includes(x.currency)
  ).sort((a,b)=>b._at-a._at);
  status.textContent=mkData.length
   ?"Supabase conectado · "+mkData.length+" registros válidos · atualizado às "+new Date().toLocaleTimeString("pt-BR")
   :"Supabase respondeu corretamente · nenhuma venda válida retornada ainda.";
 }catch(e){
  mkData=[];
  status.textContent="Falha ao conectar ao Supabase: "+(e&&e.message?e.message:"erro desconhecido")+". Verifique a função, permissões e CORS.";
 }
 mkRender();
}
mkFetchAutomatic();setInterval(mkFetchAutomatic,60000);
/* ===== Revendedores: anúncios locais com imagem; backend/login ficam para próxima etapa ===== */
const RV_KEY="rubyResellerAdsV1";let rvAds=[];try{rvAds=JSON.parse(localStorage.getItem(RV_KEY)||"[]");if(!Array.isArray(rvAds))rvAds=[];rvAds=rvAds.filter(a=>a&&typeof a==="object")}catch(e){rvAds=[]}
function rvNote(t,erro){const n=$("rvNotice");n.textContent=t;n.style.color=erro?"#ff9db0":""}
function rvSave(){try{localStorage.setItem(RV_KEY,JSON.stringify(rvAds));return true}catch(e){rvNote("Armazenamento cheio. Tente uma imagem menor ou exclua anúncios antigos.",true);return false}}
const rvOkImg=u=>typeof u==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u);
function rvRender(){$("rvCount").textContent=rvAds.length+ (rvAds.length===1?" anúncio":" anúncios");$("rvListings").innerHTML=rvAds.map(a=>`<div class="card" style="min-width:0">${rvOkImg(a.image)?`<img src="${a.image}" alt="Imagem de ${mkEsc(a.name)}" style="width:100%;max-height:210px;object-fit:cover;border-radius:12px;margin-bottom:10px"/>`:""}<h3 style="margin:0 0 6px">${mkEsc(a.name)}</h3><div class="hint">Vendedor: ${mkEsc(a.seller)}</div><b style="display:block;margin:8px 0">${mkMoney(a.price,a.currency)}</b><p style="white-space:pre-wrap;overflow-wrap:anywhere">${mkEsc(a.desc)}</p><button class="reset" data-rvdel="${mkEsc(a.id)}" type="button">Excluir anúncio</button></div>`).join("")||'<div class="note">Nenhum anúncio publicado ainda.</div>'}
function rvImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const max=900,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL("image/jpeg",.78))};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Imagem inválida"))};img.src=url})}
$("rvPublish").addEventListener("click",async()=>{const name=$("rvName").value.trim(),seller=$("rvSeller").value.trim(),price=Number($("rvPrice").value),desc=$("rvDesc").value.trim(),file=$("rvImage").files[0];if(!name||!seller||!desc||!Number.isFinite(price)||price<=0||!file){rvNote("Preencha título, vendedor, preço, descrição e selecione uma imagem.",true);return}if(!file.type.startsWith("image/")){rvNote("Selecione um arquivo de imagem.",true);return}if(file.size>8*1024*1024){rvNote("A imagem deve ter no máximo 8 MB.",true);return}try{const image=await rvImage(file);rvAds.unshift({id:Date.now()+Math.random(),name,seller,price,currency:$("rvCurrency").value,desc,image,createdAt:Date.now()});if(!rvSave()){rvAds.shift();return}rvRender();["rvName","rvSeller","rvPrice","rvDesc"].forEach(id=>$(id).value="");$("rvImage").value="";rvNote("Anúncio publicado neste aparelho. Ainda não está visível para outros usuários.")}catch(e){rvNote("Não foi possível processar a imagem.",true)}});
$("rvListings").addEventListener("click",e=>{const b=e.target.closest("[data-rvdel]");if(!b)return;rvAds=rvAds.filter(a=>String(a.id)!==b.dataset.rvdel);rvSave();rvRender()});rvRender();

fillWeapons();treino();listas();
update();
if("serviceWorker" in navigator&&location.protocol.startsWith("http")){window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(()=>{})})}
