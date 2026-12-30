// Class 6 chemistry
add({id:'c6-evaporation',c:6,s:'chem',ch:'A Journey through States of Water',t:'What makes water dry faster?',
q:'Wet clothes dry quickly on some days and slowly on others. Find out what changes the speed.',
out:['Explain that evaporation turns liquid water into water vapour, even without boiling','Name four things that change how fast water evaporates','Do a fair test by changing only one thing at a time'],
pre:['The same 20 mL of water is put in a bottle cap and on a wide plate. Which dries first?',['The plate','The bottle cap','Both together']],
init:()=>({area:'cap',place:'shade',wind:0,damp:0,left:20,min:0,run:0}),th:{area:'plate',place:'sun',wind:1,left:12,min:9,run:1},
total:s=>20/(.05*(s.area==='plate'?4:1)*(s.place==='sun'?2.5:1)*(s.wind?1.8:1)*(s.damp?.4:1)),
time:m=>`${Math.floor(m/60)?Math.floor(m/60)+' h ':''}${Math.round(m%60)} min`,
ctl:s=>[['seg','area','Put 20 mL of water in',[['cap','Bottle cap'],['plate','Wide plate']],s.run],['seg','place','Place',[['shade','Shade'],['sun','Sunlight']],s.run],['seg','wind','Air',[[0,'Still'],[1,'Windy']],s.run],['seg','damp','Weather',[[0,'Dry day'],[1,'Humid rainy day']],s.run],['btn','go','Start the clock',1,s.run]],
set(s){s.left=20;s.min=0},do(a,s){s.left=20;s.min=0;s.run=1},
tick(s,dt){if(!s.run)return;const T0=this.total(s);s.min+=dt*T0/(2+T0/200);s.left=Math.max(0,20*(1-s.min/T0));if(!s.left){s.run=0;s.min=T0;log(s,[s.area==='cap'?'Cap':'Plate',s.place==='sun'?'Sun':'Shade',s.wind?'Windy':'Still',s.damp?'Humid':'Dry',this.time(T0)],4)}return true},
cols:['Dish','Place','Air','Weather','Time to dry'],
draw(s,t){const sn=s.place==='sun',w=s.area==='plate'?120:38,h=s.area==='plate'?16:40,f=s.left/20,x=240;
return R(0,0,480,270,s.damp?'#cfd8e2':sn?'#d8effd':'#dfe6ee')+(s.damp?seq(3,i=>EL(90+i*140,40+rnd(i)*18,60,20,'#aab6c4'))+seq(16,i=>L(480*rnd(i),70+((t*90+i*37)%190),480*rnd(i)-3,80+((t*90+i*37)%190),'#8fb0cf',2)):'')+(sn?sun(70,66,26):EL(70,50,46,18,'#fff')+EL(105,42,32,16,'#fff'))+bench()+(sn?'':P('M130 270H350L370 340H110Z','#00000022'))+
(s.wind?seq(4,i=>{const q=(t*.7+i*.27)%1;return P(`M${420-300*q} ${110+i*32}q-20 -12 -40 0t-40 0`,'none','#7fa6c9',3,`opacity="${Math.sin(q*Math.PI)}"`)}):'')+
(s.run?seq(s.area==='plate'?18:6,i=>{const q=(t*.5+rnd(i))%1;return C(x-w+2*w*rnd(i+5)-(s.wind?90*q:0),250-150*q,3.5,'#3d8fd1',`opacity="${.8*(1-q)}"`)}):'')+
R(x-w,270-h,2*w,h,'#fff',6,`stroke="${GLASS}" stroke-width="3"`)+R(x-w+3,267-(h-5)*f,2*w-6,(h-5)*f,'#5bb1ec',3)+
R(300,14,166,58,'#fff',10)+T(383,38,'Clock',undefined,'#4a5a75')+T(383,60,this.time(s.min),undefined,INK,600)+T(240,304,`${f1(s.left)} mL of water left`)},
say(s){return s.run?'Water particles are leaving the surface and mixing with the air as vapour.':s.left?'Choose the conditions and start the clock. Change only one thing each time so the test is fair.':`All 20 mL has evaporated in ${this.time(s.min)}. Now change one condition and compare.`},
tasks:[['Compare the cap and the plate, keeping everything else the same',s=>s.log.some(r=>s.log.some(q=>r[0]!==q[0]&&r.slice(1,4).join()===q.slice(1,4).join()))],['Find a set-up that dries in under 30 minutes',s=>s.log.some(r=>!r[4].includes('h')&&parseInt(r[4])<30)],['Find out what a humid day does',s=>s.log.some(r=>r[3]==='Humid')]],
why:'<p>Water particles at the surface are always moving. Some move fast enough to escape into the air as water vapour. This is evaporation, and it happens at any temperature, not only when water boils.</p><p>A wide plate has more surface to escape from. Sunlight warms the water. Wind carries vapour away. On a humid day the air already holds a lot of vapour, so less can escape.</p>',
key:'More area, more heat, more wind and drier air all make water evaporate faster.',
words:[['Evaporation','a liquid slowly changing into a gas at its surface'],['Water vapour','water in the form of an invisible gas'],['Fair test','a test where only one thing is changed']],
real:'Use a bottle cap and a steel plate with one spoon of water in each. The times in this virtual lab are model values, so your own times will differ with the weather.',
qz:[['A puddle disappears by evening though it never boiled. Where did the water go?',['Into the air as water vapour','It was destroyed','It turned into oxygen'],'Evaporation happens at the surface at any temperature.'],['Which place will dry a wet school shirt fastest?',['Spread out on a sunny, windy terrace','Folded on a sunny, windy terrace','Spread out in a closed bathroom'],'Large area, heat, wind and dry air all help.'],['You want to test only the effect of wind. What should you do?',['Use the same dish and place, with and without a fan','Use a plate with a fan and a cap without one','Use a fan in the sun and no fan in the shade'],'Only the wind changes, so the test is fair.']]});

add({id:'c6-separation',c:6,s:'chem',ch:'Methods of Separation in Everyday Life',t:'Separate a mixed-up mixture',
q:'Salt, sand and iron filings got mixed together. Can you get all three back?',
out:['Choose a separation method using a property of the substance','Use a magnet, filtration and evaporation in the right order','Explain why dissolved salt passes through filter paper'],
pre:['Sand and salt are stirred in water and poured through filter paper. What passes through?',['The water with salt dissolved in it','Only the sand','Nothing passes through']],
init:()=>({fe:'mix',sand:'mix',salt:'mix',water:0,filt:0,bad:0,m:'',a:'',p:1}),th:{water:1,salt:'sol',fe:'out'},
ctl:s=>{const b=s.p<1||s.bad;return[['btn','sieve','Use a sieve',0,b],['btn','magnet','Move a magnet over it',0,b],['btn','water','Add water and stir',0,b],['btn','filter','Filter it',0,b],['btn','heat','Heat until dry',0,b]]},
do(a,s){s.a=a;s.p=0;
if(a==='sieve')s.m='The grains are nearly the same size, so all of them fall through the sieve. Try a different property.';
if(a==='magnet'){if(s.fe==='mix'){s.fe='out';s.m='The iron filings jump to the magnet. Sand and salt are not magnetic, so they stay behind.';log(s,['Magnet','Iron is magnetic','Iron filings'])}else s.m='There is no iron left in the mixture.'}
if(a==='water'){if(s.water||s.filt)s.m='There is already water here.';else if(s.salt==='out')s.m='The salt is already collected.';else{s.water=1;s.salt='sol';s.m='The salt dissolves and seems to disappear. The sand sinks to the bottom.';log(s,['Add water','Salt dissolves, sand does not','Salt solution with sand'])}}
if(a==='filter'){if(!s.water)s.m='Filtration works on a solid mixed with a liquid. There is no liquid yet.';else if(s.filt)s.m='It is already filtered.';else if(s.fe==='mix'){s.bad=1;s.m='The filter paper holds sand and iron together, so they are still mixed. Start again and take the iron out first.'}else{s.filt=1;s.sand='out';s.m='Sand grains are too big for the tiny holes in the paper. Water and dissolved salt pass through.';log(s,['Filtration','Sand grains are bigger than the holes','Sand'])}}
if(a==='heat'){if(!s.water)s.m='There is no water to remove.';else if(s.filt){s.water=0;s.salt='out';s.m='The water evaporates and white salt is left in the dish. You have all three back!';log(s,['Evaporation','Water turns to vapour, salt does not','Salt'])}else{s.water=0;s.salt='mix';s.m='The water has gone, but the salt is mixed with the sand again. Filter before you heat.'}}},
tick(s,dt){if(s.p>=1)return;s.p=Math.min(1,s.p+dt/1.8);return true},
cols:['Method','Property used','What you got'],
draw(s,t){const mv=s.p<1,cl=s.water?(s.filt?'#bfe0f5':'#c9d9d6'):'#fff0',x=90,y=130,w=130,h=140;
const dish=(i,n,on,c)=>EL(300+i*70,262,31,9,'#fff',`stroke="${GLASS}" stroke-width="3"`)+(on?EL(300+i*70,258,22,8,c)+grains(282+i*70,248,36,12,24,mix(c,'#ffffff',.3),2,i*40):'')+T(300+i*70,300,n);
const dry=!s.water;let inside='';
if(s.sand==='mix')inside+=(dry?P(`M${x+4} 264V236Q${x+w/2} 206 ${x+w-4} 236V264Z`,'#d8b06a'):R(x+5,248,w-10,18,'#d8b06a',5))+grains(x+10,dry?226:248,w-20,dry?36:16,60,'#b98d47',2,1);
if(s.fe==='mix')inside+=grains(x+10,dry?224:248,w-20,dry?38:16,46,'#3a3f48',1.9,200);
if(s.salt==='mix')inside+=grains(x+10,dry?222:248,w-20,dry?40:16,46,'#ffffff',2,400);
if(s.salt==='sol')inside+=grains(x+8,176,w-16,s.filt?86:70,14,'#ffffff',1.4,Math.floor(t*0)+500);
let act='';const p=s.p;
if(mv&&s.a==='magnet')act=P(`M${x+20+p*60} ${y+18}v44h16v-44a16 16 0 0 1 32 0v44h16v-44a32 32 0 0 0 -64 0Z`,'#d92b2b',INK,2)+seq(20,i=>C(x+24+p*60+60*rnd(i),y+66+8*rnd(i+4),1.8,'#3a3f48'));
if(mv&&s.a==='sieve')act=P(`M${x+10} ${y+20}h110l-14 26h-82Z`,'#e8eef5',INK,2)+grains(x+30,y+48,70,60,40,'#b98d47',2,9);
if(mv&&s.a==='water')act=P(`M${x+w/2} 90V${y+70}`,'none','#5bb1ec',7)+L(x+90,60,x+70+18*Math.sin(t*12),244,'#8aa7c4',6);
if(mv&&s.a==='filter')act=P(`M${x+25} 70h80l-34 46v26h-12v-26Z`,'#fff',GLASS,3)+P(`M${x+37} 78h56l-28 34Z`,'#e9dcc3')+drops(x+65,144,60,t,'#7fc0ea');
if(mv&&s.a==='heat')act=seq(8,i=>{const q=(t*.8+rnd(i))%1;return C(x+20+90*rnd(i+4),150-110*q,5,'#9fb9d1',`opacity="${1-q}"`)});
return wall()+windowPane(355,30)+bench()+beaker(x,y,w,h,s.water?.72:0,cl,inside)+act+(mv&&s.a==='heat'?flame(x+65,300,t,.8):'')+dish(0,'Iron',s.fe==='out','#4a505b')+dish(1,'Sand',s.sand==='out','#c99a50')+dish(2,'Salt',s.salt==='out','#dfe6ee')+T(155,40,s.filt&&s.water?'Salt solution':s.water?'Mixture in water':s.salt==='out'?'Empty beaker':'The mixture')},
say:s=>s.m||'The beaker holds iron filings (dark), sand (brown) and salt (white). Pick a method.',
tasks:[['Collect the iron filings',s=>s.fe==='out'],['Collect the sand',s=>s.sand==='out'],['Collect the salt',s=>s.salt==='out']],
why:'<p>Each step uses a property that only one substance has. Iron is attracted to a magnet. Salt dissolves in water but sand does not. Water evaporates when heated but salt stays behind.</p><p>Filter paper has very tiny holes. Sand grains cannot fit. Dissolved salt is broken into particles far too small to see, so it passes through with the water.</p>',
key:'To separate a mixture, find a property in which its parts are different.',
words:[['Filtration','separating an insoluble solid from a liquid with a filter'],['Filtrate','the clear liquid that passes through'],['Residue','the solid left on the filter paper']],
real:'Do the magnet step while the mixture is dry, and wrap the magnet in paper so the filings come off easily. Only an adult should heat the salt solution, and stop heating before it is fully dry because hot salt can spit.',
qz:[['How would you take iron pins out of a box of sawdust?',['Use a magnet','Filter it','Leave it in the sun'],'Iron is magnetic and sawdust is not.'],['What is the best order for iron, sand and salt?',['Magnet, add water, filter, evaporate','Filter, magnet, add water, evaporate','Add water, evaporate, filter, magnet'],'Each step removes one substance and leaves the rest ready for the next step.'],['Why can filter paper not catch dissolved salt?',['Its particles are far smaller than the holes','Salt is white','Salt is lighter than sand'],'Dissolved particles pass through with the water.']]});

const SOLU={salt:['Common salt','#ffffff','solid','yes'],sugar:['Sugar','#f6f0e2','solid','yes'],sand:['Sand','#c99a50','solid','sink'],chalk:['Chalk powder','#f3f3f3','solid','cloud'],dust:['Sawdust','#c98a4b','solid','float'],vin:['Vinegar','#f1e3b0','liquid','yes'],oil:['Mustard oil','#e8b923','liquid','layer']};
add({id:'c6-dissolve',c:6,s:'chem',ch:'Materials Around Us',t:'Does it dissolve?',
q:'Sugar vanishes in tea but sand never does. Test different materials in water.',
out:['Sort materials as soluble or insoluble in water','Explain that a dissolved substance is still there though we cannot see it','Tell apart liquids that mix with water and liquids that do not'],
pre:['What will mustard oil do when it is stirred into water and left to stand?',['Float as a separate layer','Dissolve completely','Sink to the bottom']],
init:()=>({m:'salt',st:'dry',p:0}),th:{m:'dust',st:'done',p:1},
ctl:s=>[['seg','m','Material',Object.entries(SOLU).map(([k,v])=>[k,v[0]]),s.st==='stir'],['btn','stir','Add to water and stir',1,s.st!=='dry']],
set(s){s.st='dry';s.p=0},do(a,s){s.st='stir';s.p=0},
tick(s,dt){if(s.st!=='stir')return;s.p+=dt/3.2;if(s.p>=1){s.p=1;s.st='done';const v=SOLU[s.m];log(s,[v[0],{yes:v[2]==='liquid'?'Mixes fully':'Disappears, water is clear',sink:'Settles at the bottom',cloud:'Water turns cloudy, then settles',float:'Floats on top',layer:'Forms a layer on top'}[v[3]],v[3]==='yes'?(v[2]==='liquid'?'Yes, mixes':'Yes, soluble'):'No'])}return true},
cols:['Material','What you saw','Dissolves in water?'],
draw(s,t){const v=SOLU[s.m],k=v[3],liq=v[2]==='liquid',p=s.p,x=180,y=70,w=130,h=200;let g='';const top=y+h-(h-6)*.75,col=k==='cloud'&&s.st!=='dry'?mix('#e9eef2',WATER,s.st==='done'?.55:0):k==='yes'&&liq&&s.st!=='dry'?mix(WATER,v[1],.3):WATER;
if(s.st==='stir'&&!(liq&&k==='yes'))g=seq(50,i=>{const a=t*6+rnd(i)*6.3,r=8+48*rnd(i+3);const f=k==='yes'?clamp(1-p*1.25+rnd(i)*.2):1;return C(x+65+r*Math.cos(a),top+22+110*((rnd(i+9)+t*.4)%1),liq?4:2.6,v[1],`opacity="${f}" stroke="#8b98a8" stroke-width=".5"`)});
if(s.st==='done'){if(k==='sink'||k==='cloud')g=R(x+4,y+h-17,w-8,14,v[1],5,'stroke="#9aa6b5" stroke-width=".7"')+grains(x+8,y+h-20,w-16,12,40,mix(v[1],'#000000',.2),1.7);if(k==='float')g=grains(x+8,top-4,w-16,9,60,v[1],3);if(k==='layer')g=R(x+2,top-4,w-4,20,v[1],3)}
return wall()+windowPane(30,30)+bench()+beaker(x,y,w,h,.75,col,g)+(s.st==='stir'?L(x+95,30,x+65+30*Math.sin(t*6),y+h-20,'#8aa7c4',6):'')+
(s.st==='dry'?(liq?R(364,190,42,80,v[1],8,`stroke="${GLASS}" stroke-width="3"`)+R(375,176,20,16,'#c0392b',3):EL(385,262,42,10,'#fff',`stroke="${GLASS}" stroke-width="3"`)+P('M352 260Q385 218 418 260Z',v[1],'#9aa6b5',1)):'')+T(385,304,v[0],'middle',INK,600)+
(s.st==='done'&&k==='yes'?arrow(350,120,300,150)+T(355,104,'Clear, but still there','middle'):'')},
say:s=>{const v=SOLU[s.m];return s.st==='dry'?`${v[0]} is ready. Add it to the water and stir.`:s.st==='stir'?'Stirring. Watch the pieces closely.':{yes:v[2]==='liquid'?'The vinegar has mixed fully with the water. You cannot see two layers.':'The pieces have broken into particles too small to see. The water would still taste of it, but never taste things in a lab.',sink:'The sand is all there at the bottom. It is insoluble.',cloud:'The water turned cloudy, not clear, and the powder is settling. It is insoluble.',float:'The sawdust floats on top. It is insoluble.',layer:'The oil came back together and floats as a layer. It does not mix with water.'}[v[3]]},
tasks:[['Find two solids that dissolve',s=>s.log.filter(r=>r[2]==='Yes, soluble').length>1],['Find two solids that do not dissolve',s=>s.log.filter(r=>r[2]==='No'&&!r[0].includes('oil')).length>1],['Compare the two liquids',s=>['Vinegar','Mustard oil'].every(n=>s.log.some(r=>r[0]===n))]],
why:'<p>Water is made of tiny particles. When salt or sugar is stirred in, water particles pull its particles apart and spread them everywhere. They are far too small to see, so the water looks clear.</p><p>Water cannot pull sand, chalk or sawdust apart, so you still see the pieces. Oil does not mix with water, and it is lighter for its size, so it floats.</p>',
key:'Clear water means dissolved. Cloudy water, a layer or settled pieces mean not dissolved.',
words:[['Soluble','able to dissolve'],['Insoluble','not able to dissolve'],['Transparent','clear enough to see through']],
real:'Use a glass of water and one small spoon of each material. Stir each for the same time. Do not taste anything used in the experiment.',
qz:[['Which group is all soluble in water?',['Salt and sugar','Sand and salt','Chalk and sugar'],'Both spread out into particles too small to see.'],['A glass of water looks clear after sugar is stirred in. Where is the sugar?',['Spread through all of the water','It has been destroyed','Only at the bottom'],'If you evaporate the water, the sugar is left behind.'],['Which liquid will form a separate layer on water?',['Mustard oil','Vinegar','Lemon juice'],'Oil does not mix with water.']]});

// Class 6 biology
const FOOD={rice:['Boiled rice',1,0,0,'#fbfaf2'],potato:['Potato',1,0,0,'#efd98c'],gram:['Boiled gram',1,0,1,'#d9a441'],soya:['Soya bean',0,1,1,'#e2c98a'],coconut:['Coconut',0,1,0,'#ffffff'],cucumber:['Cucumber',0,0,0,'#a9d98a']};
const FT={starch:['Iodine solution','#a4561c'],fat:['Press on paper','#e7e2d3'],protein:['Copper sulfate and caustic soda','#2c86d8']};
add({id:'c6-food-tests',c:6,s:'bio',ch:'Mindful Eating: A Path to a Healthy Body',t:'What is hiding in your food?',
q:'Test foods for starch, fat and protein, just like a food scientist.',
out:['Match each test to the nutrient it finds','Read a colour change or an oily patch as a test result','Choose foods that together give starch, fat and protein'],
pre:['A drop of iodine solution is put on boiled rice. What colour will you see?',['Blue-black','Violet','No change']],
init:()=>({f:'rice',k:'starch',p:0,run:0}),th:{p:1},
ctl:s=>[['seg','f','Food',Object.entries(FOOD).map(([k,v])=>[k,v[0]]),s.run],['seg','k','Test for',[['starch','Starch'],['fat','Fat'],['protein','Protein']],s.run],['btn','go','Do the test',1,s.run||s.p>=1]],
set(s){s.p=0},do(a,s){s.run=1;s.p=0},
hit:s=>FOOD[s.f][{starch:1,fat:2,protein:3}[s.k]],
tick(s,dt){if(!s.run)return;s.p+=dt/2.2;if(s.p>=1){s.p=1;s.run=0;const h=this.hit(s);log(s,[FOOD[s.f][0],{starch:'Starch',fat:'Fat',protein:'Protein'}[s.k],h?{starch:'Blue-black',fat:'Oily patch',protein:'Violet'}[s.k]:'No change',h?'Present':'Not found'],2)}return true},
cols:['Food','Test','What you saw','Result'],
draw(s,t){const F=FOOD[s.f],h=this.hit(s),q=clamp(s.p*2-1);let g='';
const bit=(x,y,k=1,c=F[4])=>s.f==='rice'?seq(16,i=>EL(x-26*k+52*k*rnd(i),y-14*k*rnd(i+4),7*k,3.4*k,c,`stroke="#b9b39a" stroke-width=".8" transform="rotate(${50*rnd(i)-25} ${x} ${y})"`)):s.f==='gram'||s.f==='soya'?seq(9,i=>C(x-22*k+44*k*rnd(i+2),y-12*k*rnd(i+6),7*k,c,'stroke="#8d6a2a" stroke-width="1"')):s.f==='cucumber'?EL(x,y-6*k,30*k,13*k,'#4f9a4a')+EL(x,y-8*k,26*k,10*k,c)+seq(6,i=>EL(x+11*k*Math.cos(i),y-8*k+4*k*Math.sin(i),3*k,1.5*k,'#e9f6dc')):P(`M${x-28*k} ${y}Q${x-26*k} ${y-24*k} ${x} ${y-22*k}Q${x+28*k} ${y-22*k} ${x+28*k} ${y}Z`,c,s.f==='coconut'?'#7a4a25':'#a88a3a',s.f==='coconut'?5*k:1.5);
if(s.k==='starch'){g=EL(240,256,90,15,'#fff',`stroke="${GLASS}" stroke-width="3"`)+bit(240,252,1.7,h?mix(F[4],'#1d1b4a',q):mix(F[4],'#c98a4b',q*.3))+(s.p<1?dropper(240,170,FT.starch[1])+(s.run?drops(240,175,40,t,FT.starch[1]):''):'')+T(240,304,'Food on a dish')}
if(s.k==='fat'){const op=clamp(s.p*2);g=P('M130 262L170 170H350L310 262Z','#fdfaf0','#cfc6ae',2)+(s.p<.5?bit(240,232-0*op,1.3):'')+(s.run&&s.p<.5?arrow(240,110,240,170):'')+(q>0&&h?EL(240,216,40,20,'#e8d79a',`opacity="${q}"`)+T(240,221,'oily patch'):'')+(q>=1&&!h?T(240,221,'dry paper'):'')+T(240,304,'Food pressed on paper')}
if(s.k==='protein'){const c=s.p<.5?mix('#eef4f8','#a8d4f2',s.p*2):h?mix('#a8d4f2','#7a3fb0',q):mix('#a8d4f2','#8cc4ee',q);g=R(170,190,140,12,'#c98a4b',3)+R(180,262,120,8,'#c98a4b',3)+L(180,196,180,266,'#c98a4b',8)+L(300,196,300,266,'#c98a4b',8)+tube(220,110,40,150,.6,c,bit(240,250,.55))+(s.run?dropper(240,100,s.p<.5?'#2c86d8':'#eef4f8')+drops(240,104,40,t,s.p<.5?'#2c86d8':'#dfeaf2'):'')+T(240,304,'Food paste in water')}
return wall('#eef6e9')+windowPane(365,28)+bench()+R(16,30,118,64,'#fff',10)+T(75,55,'Test for','middle','#4a5a75')+T(75,79,{starch:'starch',fat:'fat',protein:'protein'}[s.k],'middle',INK,600)+g},
say(s){return s.run?'Watch for a change.':s.p<1?`Test ${FOOD[s.f][0].toLowerCase()} using ${FT[s.k][0].toLowerCase()}.`:this.hit(s)?{starch:'It turned blue-black, so this food has starch.',fat:'Light shines through an oily patch, so this food has fat.',protein:'It turned violet, so this food has protein.'}[s.k]:'No clear change, so there is very little or none of this nutrient here.'},
tasks:[['Find two foods with starch',s=>s.log.filter(r=>r[1]==='Starch'&&r[3]==='Present').length>1],['Find a food with fat',s=>s.log.some(r=>r[1]==='Fat'&&r[3]==='Present')],['Find two foods with protein',s=>s.log.filter(r=>r[1]==='Protein'&&r[3]==='Present').length>1]],
why:'<p>Each test chemical changes colour only when it meets its own nutrient. Iodine turns blue-black with starch. Copper sulfate with caustic soda turns violet with protein. Fat leaves an oily patch that lets light through and does not dry.</p><p>Many foods hold small amounts of other nutrients too. The simple tests show only what is there in a good amount.</p>',
key:'No single food here gives everything, so a balanced meal mixes different foods.',
words:[['Nutrient','a part of food the body needs'],['Starch','an energy-giving carbohydrate'],['Protein','a body-building nutrient']],
real:'Iodine stains, so use a dropper. Copper sulfate and caustic soda are harmful, so the teacher should do the protein test. Never eat food that has been tested.',
qz:[['A food turns violet with copper sulfate and caustic soda. What does it contain?',['Protein','Starch','Fat'],'Violet is the sign of protein.'],['After pressing a food, the paper stays shiny and lets light through. This shows',['fat','water only','starch'],'A wet patch dries, but an oily patch stays.'],['Which plate gives starch, protein and fat together?',['Rice, gram and coconut','Rice, potato and cucumber','Cucumber and potato'],'Rice gives starch, gram gives protein and coconut gives fat.']]});

add({id:'c6-germination',c:6,s:'bio',ch:'Living Creatures: Exploring their Characteristics',t:'Wake up a sleeping seed',
q:'What does a bean seed really need to start growing? Test water, air and light.',
out:['State what a bean seed needs to germinate','Explain why too much water stops a seed from growing','Describe how a seedling grown in the dark is different from one in light'],
pre:['A bean seed is kept in moist soil in a completely dark cupboard. Will it germinate?',['Yes, it will sprout','No, seeds need light to sprout','Only if it is never watered']],
init:()=>({w:'none',l:'sun',day:0,run:0}),th:{w:'moist',day:8},
ctl:s=>[['seg','w','Water in the soil',[['none','None'],['moist','Just moist'],['flood','Flooded']],s.run],['seg','l','Light',[['sun','Sunlight'],['dark','Dark cupboard']],s.run],['btn','go','Wait 10 days',1,s.run||s.day>=10]],
set(s){s.day=0},do(a,s){s.day=0;s.run=1},
tick(s,dt){if(!s.run)return;s.day+=dt*2.2;if(s.day>=10){s.day=10;s.run=0;log(s,[{none:'None',moist:'Moist',flood:'Flooded'}[s.w],s.w==='flood'?'Very little':'Yes',s.l==='sun'?'Yes':'No',s.w==='moist'?(s.l==='sun'?'Sprouted, green and sturdy':'Sprouted, pale and thin'):s.w==='none'?'Still a dry seed':'Swollen and rotting'],3)}return true},
cols:['Water','Air','Light','After 10 days'],
draw(s,t){const dk=s.l==='dark',ok=s.w==='moist',g=ok?clamp((s.day-2)/8):0,soil=s.w==='none'?'#b98a5b':'#7a5030',x=240,top=165;let p='';const sw=s.w==='none'?0:clamp(s.day/2);
const H=(dk?120:92)*clamp(g*1.5-.35),stem=dk?'#e6e3a6':'#6fb64f';
if(g>0){p+=P(`M${x} 222Q${x-4} 240 ${x+3*Math.sin(3)} ${222+44*clamp(g*2)}`,'none','#f2e6c9',4)+(g>.4?seq(5,i=>L(x,232+i*7,x+(i%2?1:-1)*(8+18*g),238+i*7,'#f2e6c9',2)):'')+P(`M${x} 218V${f1(218-(53)*clamp(g*3)-H)}`,'none',stem,dk?3.5:6);if(H>4){const y=218-53-H;p+=leafS(x,y+4,(dk?16:46)*g,-28,dk?'#e2dc8a':'#3f9b45')+leafS(x,y+4,(dk?16:46)*g,208,dk?'#e2dc8a':'#3f9b45')}}
return R(0,0,480,270,dk?'#3a4152':'#d8effd')+(dk?'':sun(64,60,24))+bench()+
R(140,top,200,100,soil,4)+seq(40,i=>C(146+188*rnd(i),top+6+88*rnd(i+30),2.4,mix(soil,'#000000',.2)))+(s.w==='flood'?R(143,top-32,194,32,'#5bb1ecaa')+seq(26,i=>C(146+188*rnd(i+8),top+6+88*rnd(i+60),2.6,'#5bb1ec')):'')+(ok?seq(16,i=>C(146+188*rnd(i+8),top+6+88*rnd(i+60),2.2,'#5bb1ec')):'')+
EL(x,222,14+4*sw,9+3*sw,s.w==='flood'&&s.day>5?'#6d5a44':'#c9834f','stroke="#7a4a25" stroke-width="2"')+p+P('M136 118V262Q136 268 142 268H338Q344 268 344 262V118','none',GLASS,4)+
(dk?T(400,40,'Dark','middle','#fff'):'')+R(356,206,108,34,'#fff',8)+T(410,229,`Day ${Math.floor(s.day)}`,'middle',INK,600)+(s.day<1?arrow(400,150,262,214,'#ff7a1a',3)+T(402,142,'bean seed','middle',dk?'#fff':INK):'')},
say:s=>s.run?'Days are passing. Look at the seed under the soil.':s.day<10?'Choose the conditions, then wait 10 days.':s.w==='moist'?(s.l==='sun'?'The seed sprouted. Its leaves are green because light helps them make food.':'It sprouted without any light. But the seedling is tall, thin and pale, and will die once its stored food is used up.'):s.w==='none'?'Nothing happened. Without water the seed stays asleep.':'The water filled every gap in the soil, so the seed got almost no air. It has started to rot.',
tasks:[['Make the seed sprout in sunlight',s=>s.log.some(r=>r[3].includes('green'))],['Test the seed in the dark with moist soil',s=>s.log.some(r=>r[3].includes('pale'))],['Find two conditions in which it does not sprout',s=>s.log.filter(r=>!r[3].includes('Sprout')).length>1]],
why:'<p>A seed holds a tiny baby plant and a store of food. Water softens the seed coat and starts the seed working. Air gives the oxygen it needs to use its stored food. A suitable warmth is needed too.</p><p>In flooded soil, water pushes the air out, so the seed cannot breathe. Light is not needed to sprout a bean, but the young plant needs it afterwards to turn green and make its own food.</p>',
key:'A bean seed needs water, air and suitable warmth to germinate. Light matters later.',
words:[['Germination','a seed starting to grow into a new plant'],['Seed coat','the outer cover that protects the seed'],['Seedling','a very young plant']],
real:'Put four bean seeds in each of four labelled pots and check them daily for 7 to 10 days. Wash your hands after touching soil.',
qz:[['Which set is needed for a bean seed to germinate?',['Water, air and suitable warmth','Light, soil and fertiliser','Water and light only'],'The bean sprouted in the dark, so light is not needed.'],['Why did the seed in flooded soil fail?',['It could not get enough air','It got too much light','The soil was too soft'],'Water filled the air gaps in the soil.'],['A seedling is tall, thin and pale yellow. It was probably grown',['in the dark','in sunlight','in dry soil'],'Without light, leaves stay small and do not turn green.']]});

const PLANT={hibiscus:['Hibiscus',1],mustard:['Mustard',1],chickpea:['Chickpea',1],wheat:['Wheat',0],grass:['Lemongrass',0],maize:['Maize',0]};
add({id:'c6-leaf-roots',c:6,s:'bio',ch:'Diversity in the Living World',t:'Read a leaf, guess the root',
q:'You can tell what is under the soil just by looking at a leaf. Learn the trick.',
out:['Identify net-like and parallel veins in leaves','Predict the type of root from the leaf veins','Group plants as dicots or monocots'],
pre:['A leaf has veins that run side by side in straight lines. What roots will its plant have?',['A bunch of thin fibrous roots','One thick taproot','No roots']],
init:()=>({pl:'hibiscus',g:'',up:0,right:0}),th:{pl:'mustard',g:'tap',up:1},
ctl:s=>[['seg','pl','Plant',Object.entries(PLANT).map(([k,v])=>[k,v[0]]),s.g&&s.up<1],['btn','tap','I think it has a taproot',1,!!s.g],['btn','fib','I think it has fibrous roots',1,!!s.g]],
set(s){s.g='';s.up=0},do(a,s){s.g=a;s.up=0},
tick(s,dt){if(!s.g||s.up>=1)return;s.up=Math.min(1,s.up+dt/1.6);if(s.up===1){const [n,d]=PLANT[s.pl],ok=(s.g==='tap')==!!d;if(!s.log.some(r=>r[0]===n)&&ok)s.right++;log(s,[n,d?'Net-like':'Parallel',d?'Taproot':'Fibrous',d?'2 (dicot)':'1 (monocot)',ok?'Right':'Not this time'])}return true},
cols:['Plant','Leaf veins','Root','Seed leaves','Your guess'],
draw(s,t){const d=PLANT[s.pl][1],x=350,lift=70*s.up,y=214-lift,gr='#3f9b45';
const root=d?P(`M${x-5} ${y}Q${x-3} ${y+50} ${x} ${y+88}Q${x+4} ${y+50} ${x+6} ${y}Z`,'#ead9b0','#b99a5b',1.5)+seq(9,i=>P(`M${x} ${y+12+i*7}q${(i%2?1:-1)*16} 3 ${(i%2?1:-1)*(34-i*2)} 14`,'none','#cdb57c',2)):seq(13,i=>P(`M${x} ${y}Q${x+(i-6)*6} ${y+26} ${x+(i-6)*9} ${y+70-Math.abs(i-6)*5}`,'none','#cdb57c',2.6));
const shoot=d?L(x,y,x,y-90,'#5e8f3a',6)+seq(6,i=>leafS(x,y-22-i*13,34,i%2?-30:210,gr)):seq(7,i=>P(`M${x} ${y}Q${x+(i-3)*8} ${y-60} ${x+(i-3)*20} ${y-96+Math.abs(i-3)*8}`,'none',gr,7));
const lf=d?P('M120 246C36 200 40 96 120 40C200 96 204 200 120 246Z','#58b05c','#2f7d3a',3)+L(120,246,120,48,'#dff2cf',4)+seq(6,i=>{const yy=214-i*27,w=58-Math.abs(i-2)*9;return P(`M120 ${yy}Q${120-w*.6} ${yy-12} ${120-w} ${yy-30}M120 ${yy}Q${120+w*.6} ${yy-12} ${120+w} ${yy-30}`,'none','#dff2cf',2.2)})+seq(16,i=>L(76+88*rnd(i),90+110*rnd(i+5),84+88*rnd(i),82+110*rnd(i+5),'#dff2cf',1.1)):P('M120 250C84 200 88 90 128 34C156 96 156 200 120 250Z','#6abf5e','#2f7d3a',3)+seq(7,i=>P(`M120 246C${98+i*7.5} 200 ${102+i*7.5} 100 128 40`,'none','#dff2cf',1.8));
return R(0,0,480,340,'#d8effd')+R(236,214,244,126,'#8a5a34')+(s.up<1?seq(40,i=>C(240+236*rnd(i),220+116*rnd(i+3),2.5,'#6d4526')):seq(40,i=>C(240+236*rnd(i),220+116*rnd(i+3),2.5,'#6d4526')))+(s.up>0?EL(x,216,44*s.up,10,'#5c3a20'):'')+(s.up>0?root:'')+shoot+R(0,0,236,340,'#f4faef')+lf+T(118,276,'Look at the veins','middle',INK,600)+T(118,304,s.up===1?(d?'Net-like (reticulate)':'Parallel'):'What pattern do you see?')+(s.up===1?T(x,322,d?'Taproot':'Fibrous roots','middle','#fff',600):s.up?'':T(x,280,'Roots are hidden','middle','#fff'))},
say:s=>{const [n,d]=PLANT[s.pl];return s.up===1?`${(s.g==='tap')==!!d?'Right!':'Look again.'} ${n} has ${d?'net-like veins, a taproot and a seed with two seed leaves':'parallel veins, fibrous roots and a seed with one seed leaf'}.`:s.g?'Pulling the plant up gently...':`This is ${n.toLowerCase()}. Look at its leaf, then guess the root.`},
tasks:[['Check three plants',s=>s.log.length>2],['Find one plant of each root type',s=>s.log.some(r=>r[2]==='Taproot')&&s.log.some(r=>r[2]==='Fibrous')],['Guess three roots correctly at the first try',s=>s.right>2]],
why:'<p>Plants fall into two big families that show the same features again and again. If a seed has two seed leaves, the plant usually has net-like veins and a taproot. If a seed has one seed leaf, the plant usually has parallel veins and fibrous roots.</p><p>So one clue lets you predict the others, without digging up the plant. There are a few exceptions in nature.</p>',
key:'Net-like veins go with a taproot. Parallel veins go with fibrous roots.',
words:[['Venation','the pattern of veins in a leaf'],['Cotyledon','a seed leaf inside the seed'],['Dicot and monocot','plants with two seed leaves and with one seed leaf']],
real:'Collect fallen leaves instead of plucking them. If you dig up a small weed to see its roots, wet the soil first and plant it back afterwards.',
qz:[['Hibiscus leaves have a web of veins. This pattern is called',['reticulate (net-like)','parallel','fibrous'],'Reticulate means like a net.'],['Wheat leaves have parallel veins. What roots will wheat have?',['Fibrous roots','A taproot','A single thick root'],'Parallel veins and fibrous roots go together.'],['A seed splits into two equal halves. Its plant is a',['dicot, with net-like veins','monocot, with parallel veins','monocot, with a taproot'],'Two seed leaves means dicot.']]});
