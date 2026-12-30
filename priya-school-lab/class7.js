// Class 7 chemistry
const SAMP={lemon:['Lemon juice','a','#f5efb8'],vinegar:['Vinegar','a','#f3ead0'],soap:['Soap solution','b','#e6edf2'],soda:['Baking soda solution','b','#edf3f7'],lime:['Lime water','b','#eaf2f7'],sugar:['Sugar solution','n','#eef4f8'],x:['Mystery liquid','b','#e9eef4']};
const IND={blue:['Blue litmus','#5a78d1',{a:'#d9455f',b:'#5a78d1',n:'#5a78d1'}],red:['Red litmus','#e0667c',{a:'#e0667c',b:'#4f6fd0',n:'#e0667c'}],turm:['Turmeric paper','#f0b81e',{a:'#f0b81e',b:'#b23a1e',n:'#f0b81e'}],rose:['Red rose extract','#e58aa0',{a:'#e0202f',b:'#4fa552',n:'#e58aa0'}]};
const CN={'#d9455f':'red','#5a78d1':'blue','#e0667c':'red','#4f6fd0':'blue','#f0b81e':'yellow','#b23a1e':'red','#e58aa0':'pink','#e0202f':'red','#4fa552':'green'};
add({id:'c7-indicators',c:7,s:'chem',ch:'Exploring Substances: Acidic, Basic, and Neutral',t:'Colour-changing detectives',
q:'Litmus, turmeric and rose petals can tell acids from bases. Solve the mystery liquid.',
out:['Use indicators to sort substances as acidic, basic or neutral','Recall the colour each indicator shows in acids and bases','Explain why one indicator is sometimes not enough'],
pre:['Soap solution touches yellow turmeric paper. What happens?',['It turns red','It turns blue','It stays yellow']],
init:()=>({m:'lemon',k:'blue',p:0,run:0,g:''}),th:{m:'soap',k:'turm',p:1},
ctl:s=>[['seg','m','Liquid',Object.entries(SAMP).map(([k,v])=>[k,v[0]]),s.run],['seg','k','Indicator',Object.entries(IND).map(([k,v])=>[k,v[0]]),s.run],['btn','go','Add a drop',1,s.run||s.p>=1],...(s.m==='x'?[['btn','ga','It is an acid'],['btn','gb','It is a base'],['btn','gn','It is neutral']]:[])],
set(s){s.p=0;s.g=''},do(a,s){if(a==='go'){s.run=1;s.p=0;s.g=''}else s.g=a[1]},
tick(s,dt){if(!s.run)return;s.p+=dt/1.8;if(s.p>=1){s.p=1;s.run=0;const I=IND[s.k],c=I[2][SAMP[s.m][1]];log(s,[SAMP[s.m][0],I[0],c===I[1]?`Stays ${CN[c]}`:`Turns ${CN[c]}`],2)}return true},
cols:['Liquid','Indicator','Colour'],
draw(s,t){const S=SAMP[s.m],I=IND[s.k],c=mix(I[1],I[2][S[1]],clamp(s.p*2-1));
const ob=s.k==='rose'?tube(214,110,56,160,.55,c)+T(242,304,'Rose extract in a tube'):P('M140 262L176 176H322L300 262Z',c,'#00000033',2)+(s.p>.5?EL(235,222,34*clamp(s.p*2-1)+4,14,mix(c,'#000000',.12)):'')+T(230,304,I[0]);
return wall()+windowPane(20,28)+bench()+R(376,170,64,100,S[2],8,`stroke="${GLASS}" stroke-width="3"`)+R(390,152,36,20,s.m==='x'?INK:'#1259c3',4)+R(380,204,56,34,'#fff')+T(408,227,s.m==='x'?'?':{a:'',b:'',n:''}[S[1]]||S[0].split(' ')[0],'middle',INK,600)+ob+(s.p<1?dropper(s.k==='rose'?242:235,s.k==='rose'?100:150,S[2])+(s.run?drops(s.k==='rose'?242:235,s.k==='rose'?104:156,46,t,'#9fc4de'):''):'')},
say(s){const S=SAMP[s.m],I=IND[s.k];if(s.g)return s.g===S[1]?'Correct! The mystery liquid is a base. Turmeric turned red, red litmus turned blue and rose extract turned green.':'That does not fit all the clues. Test it with red litmus and with turmeric.';if(s.run)return'Watch the colour.';if(s.p<1)return`Add ${S[0].toLowerCase()} to ${I[0].toLowerCase()}.`;const c=I[2][S[1]];return c!==I[1]?`It turned ${CN[c]}, so this liquid is ${S[1]==='a'?'acidic':'basic'}.`:`No change. That alone cannot tell you what it is. Try another indicator.`},
tasks:[['Find an acid, a base and a neutral liquid',s=>['a','b','n'].every(k=>Object.values(SAMP).some(v=>v[1]===k&&s.log.filter(r=>r[0]===v[0]).length>(k==='n'?1:0)))],['Use all four indicators',s=>new Set(s.log.map(r=>r[1])).size>3],['Solve the mystery liquid',s=>s.g==='b'&&s.log.some(r=>r[0]==='Mystery liquid')]],
why:'<p>Indicators are substances that have one colour in an acid and another in a base. The indicator itself changes, so the colour is a message about the liquid.</p><p>Turmeric turns red only in bases. It stays yellow in both acids and neutral liquids, so if it stays yellow you need a second indicator, such as blue litmus, to decide.</p>',
key:'Acids turn blue litmus red. Bases turn red litmus blue and turmeric red. Neutral liquids change neither.',
words:[['Indicator','a substance that shows acid or base by colour'],['Acid','often sour, such as lemon juice'],['Base','often bitter and slippery, such as soap']],
real:'Make turmeric paper with a paste of turmeric and water on filter paper, then dry it. Never taste a liquid to find out if it is sour.',
qz:[['A liquid turns red litmus blue. It is',['basic','acidic','neutral'],'Red to blue is the sign of a base.'],['Red rose extract is added to lemon juice. It becomes',['red','green','blue'],'Rose extract is red in acids and green in bases.'],['Turmeric paper stays yellow in a liquid. The liquid is',['either acidic or neutral','surely acidic','surely basic'],'Turmeric cannot tell an acid from a neutral liquid.']]});

add({id:'c7-rusting',c:7,s:'chem',ch:'The World of Metals and Non-metals',t:'Why does iron rust?',
q:'An iron nail can stay shiny for years or go brown in days. Find the cause and stop it.',
out:['Show that iron needs both air and water to rust','Explain how paint, oil or a zinc coat protects iron','Recognise rusting as a chemical change'],
pre:['Which nail will rust first?',['One half dipped in water in an open bottle','One in a bottle of dry air','One in boiled water under a layer of oil']],
init:()=>({air:1,water:0,coat:'none',day:0,run:0}),th:{water:1,day:9},
ctl:s=>[['seg','air','Air',[[1,'Air present'],[0,'Air kept out']],s.run],['seg','water','Water',[[0,'Dry'],[1,'Water present']],s.run],['seg','coat','Coating on the nail',[['none','None'],['paint','Paint'],['zinc','Zinc coat']],s.run],['btn','go','Wait 10 days',1,s.run||s.day>=10]],
set(s){s.day=0},do(a,s){s.day=0;s.run=1},rust:s=>s.air&&s.water&&s.coat==='none',
tick(s,dt){if(!s.run)return;s.day+=dt*2.5;if(s.day>=10){s.day=10;s.run=0;log(s,[s.air?'Yes':'No',s.water?'Yes':'No',{none:'None',paint:'Paint',zinc:'Zinc'}[s.coat],this.rust(s)?'Rusted':'Shiny'],3)}return true},
cols:['Air','Water','Coating','Nail after 10 days'],
draw(s,t){const r=this.rust(s)?clamp(s.day/10):0,base={none:'#aeb8c4',paint:'#2f6fd0',zinc:'#d5dde6'}[s.coat],x=240,wet=s.water,top=s.air?190:112;
const nail=R(x-22,110,44,9,base,3)+P(`M${x-7} 118H${x+7}V236L${x} 256L${x-7} 236Z`,mix(base,'#a8481f',r*.45))+R(x-4,122,3,104,'#ffffff88');
const spots=seq(46*r,i=>{const yy=wet&&s.air?150+90*rnd(i+5):120+110*rnd(i+5);return C(x-7+14*rnd(i),yy,2+3*rnd(i+8),['#a8481f','#c4622d','#8a3512'][i%3])});
return wall()+windowPane(20,28)+bench()+(wet?R(182,top,116,266-top,WATER,8)+(s.air?'':R(182,top-12,116,14,'#e8b923')+T(390,110,'oil layer')+L(352,106,302,104,INK,1.5)):'')+nail+spots+
(r>.5?seq(10,i=>C(200+80*rnd(i+3),262-4*rnd(i),2.5,'#a8481f')):'')+P('M186 84H192V98Q178 104 178 120V260Q178 270 188 270H292Q302 270 302 260V120Q302 104 288 98V84H294','none',GLASS,4)+(s.air&&wet?'':R(194,68,92,22,'#a8743a',4))+
(!wet?(s.air?seq(18,i=>C(190+100*rnd(i+3),264-9*rnd(i+4),4,'#8fb6e8','stroke="#5b7698" stroke-width=".7"'))+T(396,250,'silica gel')+T(396,268,'keeps it dry')+L(356,250,304,260,INK,1.5):T(392,180,'no air, no water')):'')+
R(24,150,112,64,'#fff',10)+T(80,176,'Day','middle','#4a5a75')+T(80,202,Math.floor(s.day),'middle',INK,600)},
say(s){return s.run?'Days are passing.':s.day<10?'Set up your bottle, then wait 10 days.':this.rust(s)?'The nail is covered with brown rust. It had both air and water.':s.coat!=='none'&&s.air&&s.water?'Still shiny. The coat stopped air and water from touching the iron.':`Still shiny. ${s.air?'There was air but no water.':s.water?'There was water but no air.':'There was no air and no water.'}`},
tasks:[['Make a nail rust',s=>s.log.some(r=>r[3]==='Rusted')],['Test air alone and water alone, with no coating',s=>s.log.some(r=>r[0]==='Yes'&&r[1]==='No'&&r[2]==='None')&&s.log.some(r=>r[0]==='No'&&r[1]==='Yes'&&r[2]==='None')],['Protect a nail that has both air and water',s=>s.log.some(r=>r[0]==='Yes'&&r[1]==='Yes'&&r[2]!=='None')]],
why:'<p>Rust forms when iron joins with oxygen from the air in the presence of water. It is a new brown substance, so rusting is a chemical change. You cannot turn rust back into a shiny nail by wiping it.</p><p>Paint, oil and grease keep air and water away from the iron. Coating iron with zinc is called galvanisation, and it protects the iron too.</p>',
key:'No water or no air means no rust. A coating keeps both away.',
words:[['Rust','the brown, flaky substance formed on iron'],['Silica gel','beads that soak up water from air'],['Galvanisation','coating iron with zinc']],
real:'Use clean nails and three closed jars. Boil and cool the water for the no-air jar, then pour oil on top. Check after 8 to 10 days and handle nails with care.',
qz:[['A nail stays shiny in dry air for months. Which missing thing explains this?',['Water','Air','Sunlight'],'Iron needs both air and water to rust.'],['Why are iron gates painted every few years?',['Paint keeps air and water off the iron','Paint makes iron heavier','Paint changes iron into steel'],'A scratch in the paint lets rust start.'],['Rusting is a chemical change because',['a new substance is formed','the nail gets wet','the nail changes place'],'Rust is different from iron.']]});

const GASX={a:['Vinegar + baking soda',1],b:['Water + baking soda',0],c:['Lemon juice + baking soda',1],d:['Vinegar + salt',0]};
add({id:'c7-gas-test',c:7,s:'chem',ch:'Changes Around Us: Physical and Chemical',t:'Catch the invisible gas',
q:'Vinegar and baking soda fizz. What is the gas, and how do we know?',
out:['Observe that a gas forms when vinegar meets baking soda','Use lime water to test for carbon dioxide','Decide whether a change is chemical from the evidence'],
pre:['The gas from vinegar and baking soda is passed into clear lime water. What will you see?',['The lime water turns milky','The lime water turns blue','Nothing changes']],
init:()=>({m:'a',p:0,run:0}),th:{p:.7,run:1},
ctl:s=>[['seg','m','Mix in the first tube',Object.entries(GASX).map(([k,v])=>[k,v[0]]),s.run],['btn','go','Mix them',1,s.run||s.p>=1]],
set(s){s.p=0},do(a,s){s.p=0;s.run=1},
tick(s,dt){if(!s.run)return;s.p+=dt/4.5;if(s.p>=1){s.p=1;s.run=0;const g=GASX[s.m];log(s,[g[0],g[1]?'Yes, lots':'No',g[1]?'Turns milky':'Stays clear',g[1]?'Yes, a new gas':'No sign of one'])}return true},
cols:['Mixture','Bubbles','Lime water','Chemical change?'],
draw(s,t){const g=GASX[s.m][1],on=s.run&&g,m=g?clamp(s.p*1.5-.4):0;
return wall()+bench()+R(90,190,300,12,'#c98a4b',3)+R(100,262,280,8,'#c98a4b')+L(104,196,104,266,'#c98a4b',8)+L(376,196,376,266,'#c98a4b',8)+
tube(130,100,48,166,.4+(on?.08:0),s.m==='c'?'#f5efb8':s.m==='b'?WATER:'#f0e4c0',(s.p<.12&&s.m!=='d'||!g?R(136,254,36,9,'#fff',4,'stroke="#9aa6b5" stroke-width=".7"'):'')+(on?bubbles(134,186,40,70,36,t*1.6)+EL(154,194,20,7,'#ffffffdd'):''))+
tube(302,100,48,166,.5,mix('#dff0f8','#ffffff',m),(on?bubbles(320,196,14,60,10,t*1.4):'')+(m>0?R(305,186,42,74,`rgba(250,250,250,${.85*m})`,16)+grains(308,192,36,62,40*m,'#c9ced6',1.6):''))+
P('M154 130V62Q154 46 170 46H310Q326 46 326 62V250','none','#5b7698',8)+P('M154 130V62Q154 46 170 46H310Q326 46 326 62V250','none','#eef6fc',4)+R(131,92,46,16,'#a8743a',3)+
(on?seq(7,i=>{const q=(t*.5+i/7)%1,d=q*340;const p=d<70?[154,120-d]:d<240?[154+(d-70),46]:[326,46+(d-240)*1.4];return C(p[0],p[1],3,'#ff7a1a')}):'')+T(154,304,'Mixture')+T(326,304,'Lime water')+T(240,34,on?'gas moving through the tube':'delivery tube')},
say:s=>s.run?(GASX[s.m][1]?'Fizzing! The gas travels through the tube into the lime water.':'Watching... no bubbles so far.'):s.p<1?'Choose what to mix, then watch both tubes.':GASX[s.m][1]?'The lime water turned milky. The gas is carbon dioxide, a new substance, so this is a chemical change.':'No gas, and the lime water is still clear. There is no sign of a chemical change here.',
tasks:[['Make the lime water turn milky',s=>s.log.some(r=>r[2]==='Turns milky')],['Find a mixture that makes no gas',s=>s.log.some(r=>r[1]==='No')],['Show that another acid works too',s=>s.log.filter(r=>r[2]==='Turns milky').length>1]],
why:'<p>Vinegar and lemon juice are acids. An acid reacts with baking soda and makes new substances. One of them is carbon dioxide gas, which you see as bubbles.</p><p>You cannot see which gas it is, so you need a test. Carbon dioxide reacts with lime water and forms tiny white particles that do not dissolve, so the lime water looks milky.</p>',
key:'Lime water turning milky is the test for carbon dioxide.',
words:[['Chemical change','a change that forms a new substance'],['Lime water','a clear solution used to test for carbon dioxide'],['Carbon dioxide','a gas we also breathe out']],
real:'Use freshly made, clear lime water and a tight cork, or two small bottles with a bent straw. Do not close a fizzing bottle completely, because the gas needs a way out.',
qz:[['What tells you a gas is being formed?',['Bubbles in the liquid','The tube gets heavier','The liquid turns blue'],'Fizzing is gas escaping.'],['You breathe out through a straw into lime water and it turns milky. Your breath contains',['carbon dioxide','only oxygen','vinegar'],'The same test works for any source of carbon dioxide.'],['Which is a chemical change?',['Vinegar fizzing with baking soda','Ice melting','Paper being cut'],'Only the fizzing makes a new substance.']]});

// Class 7 biology
add({id:'c7-saliva',c:7,s:'bio',ch:'Life Processes in Animals',t:'Digestion starts in the mouth',
q:'Chew rice for a long time and it tastes a little sweet. What is saliva doing?',
out:['Show that saliva breaks down starch','Relate longer chewing to more digestion','Explain why we chew food well'],
pre:['Iodine is added to rice that has been chewed for a minute. Compared with plain rice, the colour will be',['much lighter','much darker','exactly the same']],
init:()=>({sec:0,p:0,run:0}),th:{sec:30,p:1},
ctl:s=>[['range','sec','Chewing time',0,60,10,'seconds',s.run],['btn','go','Add iodine to both tubes',1,s.run||s.p>=1]],
set(s){s.p=0},do(a,s){s.p=0;s.run=1},left:s=>Math.exp(-s.sec/16),
tick(s,dt){if(!s.run)return;s.p+=dt/2.4;if(s.p>=1){s.p=1;s.run=0;const l=this.left(s);log(s,[s.sec+' s',l>.8?'Deep blue-black':l>.4?'Blue':l>.12?'Light blue':'Almost no blue',Math.round(l*100)+'%'])}return true},
cols:['Chewed for','Colour with iodine','Starch left (model)'],
draw(s,t){const q=clamp(s.p*2-1),l=this.left(s),col=k=>mix(mix('#f3f1e6','#e7b26a',clamp(s.p*2)*.6),mix('#e7b26a','#1d1b4a',k),q);
const tb=(x,k,n,n2)=>tube(x,96,54,170,.55,col(k),seq(12*(k<.5?.6:1),i=>EL(x+12+30*rnd(i),250-12*rnd(i+3),6*(.5+k/2),3,mix('#ffffff','#1d1b4a',q*k*.8),'stroke="#b9b39a" stroke-width=".7"')))+T(x+27,294,n,'middle',INK,600)+T(x+27,316,n2)+(s.run?dropper(x+27,88,'#a4561c')+drops(x+27,92,50,t,'#a4561c'):'');
const ch=s.sec>0&&!s.run&&s.p<1?Math.abs(Math.sin(t*7))*7:0;
return wall('#eef6e9')+bench()+tb(50,1,'A','Plain rice')+tb(160,l,'B','Chewed rice')+
P('M330 60C420 40 462 100 446 160C462 190 440 196 440 204C438 236 420 244 392 242V270H320V210C290 160 290 90 330 60Z','#d99a6c')+P('M318 100C296 40 380 20 430 60C440 72 442 80 438 92C400 70 372 90 352 120Z','#2a1c16')+C(414,122,5,INK)+P(`M448 ${176}Q410 ${170} 384 ${180}Q400 ${198+ch} 444 ${190+ch}Z`,'#8a2f35')+seq(6*l+1,i=>EL(400+30*rnd(i),183+ch*.6+4*rnd(i+4),5,2.4,'#fff'))+seq(s.sec/8,i=>C(394+44*rnd(i+7),181+9*rnd(i+2),2,'#8fd0f5'))+T(384,304,'Saliva mixes with rice')},
say(s){const l=this.left(s);return s.run?'Watch both tubes.':s.p<1?`Rice in tube B has been chewed for ${s.sec} seconds. Add iodine to compare.`:s.sec===0?'Both tubes are deep blue-black. Unchewed rice is full of starch.':l<.12?'Tube B has almost no blue. Nearly all its starch has been broken down into sugar.':'Tube B is lighter than tube A. Some of its starch has been broken down into sugar.'},
tasks:[['Test unchewed rice in both tubes',s=>s.log.some(r=>r[0]==='0 s')],['Test three different chewing times',s=>s.log.length>2],['Find a time that leaves almost no blue',s=>s.log.some(r=>r[1]==='Almost no blue')]],
why:'<p>Iodine turns blue-black only with starch. If the blue is weaker, there is less starch left. Saliva contains a digestive juice that breaks big starch particles into small sugar particles. That is why well-chewed rice tastes slightly sweet.</p><p>Chewing also cuts food into small pieces, so saliva can reach more of it.</p>',
key:'Saliva changes starch into sugar, and more chewing gives it more time to work.',
words:[['Digestion','breaking food into simple forms the body can use'],['Saliva','the watery juice made in the mouth'],['Starch','the main nutrient in rice, wheat and potato']],
real:'Each student should use only their own chewed rice, in a labelled tube, and wash hands afterwards. The percentages here are model values. Do not eat anything after iodine is added.',
qz:[['Chewed rice gives only a faint blue with iodine. This means',['most of its starch has been broken down','iodine has gone bad','rice never had starch'],'Less blue means less starch.'],['Which rice would show the darkest colour with iodine?',['Rice chewed for 0 seconds','Rice chewed for 30 seconds','Rice chewed for 60 seconds'],'No saliva has acted on it.'],['Why should we chew food well?',['It mixes with saliva and digestion begins','It makes the food colder','It removes the starch from the body'],'Small pieces and more saliva make digestion easier.']]});

add({id:'c7-leaf-starch',c:7,s:'bio',ch:'Life Processes in Plants',t:'Do leaves make food without light?',
q:'Test a green and white leaf from a sunny plant and one from a dark room.',
out:['Show that a leaf needs sunlight to make starch','Show that only the green parts of a leaf make starch','Put the steps of the leaf starch test in order'],
pre:['A leaf with green and white patches is kept in sunlight, then tested with iodine. Where will it turn blue-black?',['Only in the green patches','Only in the white patches','Everywhere']],
init:()=>({l:'sun',st:0,p:1,m:''}),th:{st:3},
ctl:s=>[['seg','l','Plant kept for 36 hours in',[['sun','Sunlight'],['dark','Dark room']],s.p<1],['btn','boil','Boil in water',0,s.p<1],['btn','alc','Warm in alcohol',0,s.p<1],['btn','iod','Add iodine',0,s.p<1]],
set(s){s.st=0;s.m='';s.p=1},
do(a,s){const n={boil:1,alc:2,iod:3}[a];if(n===s.st+1){s.st=n;s.p=0;s.m=''}else s.m=n<=s.st?'That step is already done.':a==='iod'?'The leaf is still green, so you could not see a colour change clearly. Do the other steps first.':'Soften the leaf in boiling water first.'},
tick(s,dt){if(s.p>=1)return;s.p=Math.min(1,s.p+dt/2.4);if(s.p===1&&s.st===3)log(s,[s.l==='sun'?'Sunlight':'Dark',s.l==='sun'?'Blue-black (starch)':'No blue-black','No blue-black']);return true},
cols:['Plant kept in','Green patches','White patches'],
draw(s,t){const q=s.p;let g=mix('#3f9b45','#3a8c40',.3),w='#f7f6e4';if(s.st===2){g=mix(g,'#f1ecd0',q)}if(s.st===3){g=mix('#f1ecd0',s.l==='sun'?'#1d1b4a':'#d9a25c',q);w=mix('#f1ecd0','#d9a25c',q)}if(s.st===2)w=mix(w,'#f1ecd0',q);
const leaf=(x,y,k)=>G(x,y,`scale(${k})`,P('M0 -92C74 -60 78 40 0 100C-78 40 -74 -60 0 -92Z',w,'#7b8f5a',2.5)+P('M0 -86C40 -66 60 -30 52 -6C30 -20 14 6 0 -2C-18 -8 -30 14 -54 -4C-60 -36 -38 -68 0 -86Z',g)+P('M-6 24C-24 14 -44 30 -44 40C-30 62 -14 80 -4 88C4 60 2 40 -6 24ZM14 30C30 20 46 24 46 36C36 56 22 74 10 82C8 60 6 44 14 30Z',g)+L(0,-84,0,118,'#8ea66a',3)+seq(4,i=>P(`M0 ${-50+i*34}L36 ${-70+i*34}M0 ${-50+i*34}L-36 ${-70+i*34}`,'none','#8ea66a88',1.6)));
const work=s.p<1&&s.st<3;let r='';
if(work)r=tripod(330,130)+flame(330,262,t,.9)+beaker(280,96,100,102,.8,WATER,(s.st===2?tube(312,70,36,116,.7,mix('#eef4e6','#8ccf7a',q),leaf(330,150,.2)):leaf(330,150,.32))+bubbles(286,120,88,70,20,t*1.4))+T(330,56,s.st===1?'Boiling water':'Alcohol in a water bath');
else r=EL(330,252,104,18,'#fff',`stroke="${GLASS}" stroke-width="3"`)+leaf(330,140,1)+(s.st===3&&s.p<1?dropper(400,96,'#a4561c')+drops(400,100,40,t,'#a4561c'):'');
const dk=s.l==='dark',lc='#3f9b45';
return wall('#eef6e9')+R(0,0,200,270,dk?'#343b4b':'#bfe2fb')+(dk?'':sun(48,52,20))+bench()+pot(104)+L(104,216,104,110,'#5e8f3a',6)+seq(6,i=>leafS(104,190-i*15,52,i%2?-28:208,i%2?lc:'#7fbf6a'))+T(100,304,dk?'36 hours in the dark':'36 hours in sunlight')+r+T(330,304,s.st===3?'After iodine':['Fresh leaf','Softened leaf','Colour removed'][s.st])},
say:s=>s.m||(s.p<1?{1:'Boiling water softens the leaf.',2:'Alcohol takes the green colour out. It is warmed in hot water because alcohol catches fire easily.',3:'Adding iodine to find starch.'}[s.st]:s.st===3?(s.l==='sun'?'The green patches turned blue-black, so they made starch. The white patches did not.':'No blue-black anywhere. Without light the leaf made no starch.'):['The leaf is plucked. Prepare it for the starch test.','The leaf is soft. Now remove its green colour.','The leaf is pale, so a colour change will be easy to see.'][s.st]),
tasks:[['Test the leaf from sunlight',s=>s.log.some(r=>r[0]==='Sunlight')],['Test the leaf from the dark room',s=>s.log.some(r=>r[0]==='Dark')]],
why:'<p>Green leaves make their own food by photosynthesis. The green substance, chlorophyll, traps sunlight. The leaf uses that energy with water and carbon dioxide to make sugar, and stores the extra as starch.</p><p>White patches have no chlorophyll, so they make no starch. A leaf in the dark has chlorophyll but no light, so it makes none either and uses up what it had.</p>',
key:'Both chlorophyll and light are needed to make food in a leaf.',
words:[['Photosynthesis','how green plants make food using light'],['Chlorophyll','the green substance in leaves'],['Decolourise','remove the colour']],
real:'This is a teacher demonstration. Alcohol catches fire easily, so warm it only in a beaker of hot water and never over a flame.',
qz:[['A plant is kept in a dark room for 36 hours. Its leaf will show',['no starch','more starch than before','starch in the white parts'],'No light, no new food.'],['Why do the white patches stay free of blue-black?',['They have no chlorophyll','They get no water','They are too thin'],'Only green parts trap light.'],['Which order is right for the test?',['Boil in water, warm in alcohol, add iodine','Add iodine, boil in water, warm in alcohol','Warm in alcohol, add iodine, boil in water'],'Soften, remove the green, then test.']]});

add({id:'c7-lungs',c:7,s:'bio',ch:'Life Processes in Animals',t:'Build a breathing machine',
q:'Lungs have no muscles to pull air in. So how do we breathe?',
out:['Show how the diaphragm moves when we breathe in and out','Explain that more chest space makes air rush in','Compare breathing rate at rest and after exercise'],
pre:['When the rubber sheet at the bottom is pulled down, the balloons will',['fill with air','shrink','burst']],
init:()=>({d:0,mode:'hand',ph:0,n:0,sec:0,hi:0,lo:0}),th:{d:80},
ctl:s=>[['seg','mode','Breathing',[['hand','I pull the sheet'],['rest','At rest'],['run','After running']]],...(s.mode==='hand'?[['range','d','Pull the rubber sheet down',0,100,5,'%']]:[])],
set(s,k){if(k==='mode'){s.ph=0;s.n=0;s.sec=0;if(s.mode==='hand')s.d=0}else{if(s.d>=90)s.hi=1;if(s.hi&&s.d<=5)s.lo=1;if(s.lo&&s.hi)log(s,['By hand','Sheet down: balloons fill','Sheet up: balloons shrink'])}},do(){},
tick(s,dt){if(s.mode==='hand'||s.n>=5)return;const r=s.mode==='rest'?18:42;s.sec+=dt*2;s.ph+=dt*2*r/60;s.n=Math.min(5,Math.floor(s.ph));s.d=Math.round(50-50*Math.cos(s.ph*2*Math.PI));if(s.n>=5){s.d=0;log(s,[s.mode==='rest'?'At rest':'After running','5 breaths in '+Math.round(300/r)+' s','About '+r+' breaths a minute'])}return true},
cols:['Test','What happened','Result'],
draw(s,t){const f=s.d/100,y=232+40*f,k=.55+.45*f;
const lung=(x)=>P(`M${x} 128C${x-34*k} 130 ${x-36*k} ${150+62*k} ${x} ${150+66*k}C${x+36*k} ${150+62*k} ${x+34*k} 130 ${x} 128Z`,'#f08a94','#c2525f',3)+EL(x-10*k,150,4,10*k,'#ffffff77');
return R(0,0,480,290,'#eef6e9')+R(0,290,480,50,'#d9a066')+P('M150 44Q112 56 100 110L84 232H296L280 110Q268 56 230 44Z','#e4f1fb99',GLASS,4)+R(166,26,48,24,'#a8743a',4)+P('M186 6V84Q186 96 172 104L148 124V134M194 6V84Q194 96 208 104L232 124V134','none','#5b7698',5)+lung(146)+lung(234)+
P(`M84 232Q190 ${y+(y-232)} 296 232`,'#e9a13a88','#d9822b',6)+(s.mode==='hand'&&f>0?arrow(190,y+4,190,y+34,'#d9822b',4):'')+
(Math.abs(s.mode==='hand'?(f>.05?1:0):Math.sin(s.ph*2*Math.PI))>.25?(s.mode==='hand'||Math.sin(s.ph*2*Math.PI)>0?arrow(150,8,176,20,'#1259c3',3)+T(140,14,'air in','end'):arrow(176,18,150,6,'#1259c3',3)+T(140,14,'air out','end')):'')+
T(312,128,'Balloons =','start')+T(312,148,'lungs','start',INK,600)+T(312,196,'Bottle = chest','start')+T(312,236,'Rubber sheet =','start')+T(312,256,'diaphragm','start',INK,600)+T(312,34,'Tube =','start')+T(312,54,'windpipe','start',INK,600)+(s.mode==='hand'?'':T(190,326,`${s.n} of 5 breaths, ${f1(s.sec)} s`,'middle',INK,600))},
say:s=>s.mode==='hand'?(s.d>=90?'Sheet down: more space inside, so air rushes in and the balloons fill. This is breathing in.':s.d<=5?(s.hi?'Sheet up: less space inside, so air is pushed out. This is breathing out.':'Move the slider to pull the rubber sheet down.'):'Keep going and watch the balloons.'):s.n>=5?'Five breaths done. Compare the time with the other setting.':s.mode==='rest'?'Slow, steady breaths at rest.':'After running, breaths come faster because the body needs more oxygen.',
tasks:[['Fill the balloons, then empty them',s=>s.hi&&s.lo],['Measure breathing at rest',s=>s.log.some(r=>r[0]==='At rest')],['Measure breathing after running',s=>s.log.some(r=>r[0]==='After running')]],
why:'<p>The diaphragm is a sheet of muscle below the lungs. When it moves down and the ribs move out, the space in the chest grows. Air from outside rushes in and fills the lungs. When the diaphragm moves up, the space shrinks and air is pushed out.</p><p>During exercise your muscles use more oxygen and make more carbon dioxide, so you breathe faster.</p>',
key:'The lungs do not pull air. Making more space in the chest lets air rush in.',
words:[['Diaphragm','the muscle sheet under the lungs'],['Inhale and exhale','breathe in and breathe out'],['Breathing rate','the number of breaths in one minute']],
real:'Make this with a cut plastic bottle, a Y-tube or two straws, two small balloons and a big cut balloon as the sheet. Count your own breaths for a full minute. In a real chest the ribs move too, which this model does not show.',
qz:[['When we breathe in, the diaphragm moves',['down','up','not at all'],'Moving down makes more space in the chest.'],['Why do the balloons fill when the sheet is pulled?',['The space inside grows, so outside air rushes in','The sheet blows air into them','The balloons have muscles'],'Air moves in to fill the bigger space.'],['Ravi breathes 18 times a minute at rest. After running it will be',['more than 18','less than 18','exactly 18'],'Working muscles need more oxygen.']]});
