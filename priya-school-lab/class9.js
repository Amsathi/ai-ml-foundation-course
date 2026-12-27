// Class 9 chemistry
const MX={salt:['Salt in water','Solution'],chalk:['Chalk in water','Suspension'],milk:['Milk in water','Colloid']};
add({id:'c9-tyndall',c:9,s:'chem',ch:'Exploring Mixtures and their Separation',t:'See the light beam',
q:'Three mixtures, one laser. Light reveals what your eyes cannot.',
out:['Classify mixtures as solutions, suspensions or colloids','Explain why a light beam is visible in some mixtures','Relate particle size to settling and filtering'],
pre:['A laser is passed through salt water. From the side, you will see',['no beam inside the liquid','a bright beam inside the liquid','a rainbow']],
init:()=>({m:'salt',las:0,min:0,run:0,fil:0,fp:0,r:{salt:{},chalk:{},milk:{}}}),th:{m:'milk',las:1},
ctl:s=>[['seg','m','Mixture',Object.entries(MX).map(([k,v])=>[k,v[0]]),s.run||s.fp>0&&s.fp<1],['btn','las',s.las?'Laser off':'Laser on',1],['btn','wait','Leave it for 10 minutes',0,s.run||s.min>=10||s.fil],['btn','fil','Filter it',0,s.run||s.fil]],
set(s){s.min=0;s.fil=0;s.fp=0},
rec(s){const r=s.r[s.m];log(s,[MX[s.m][0],r.b??'Not tested',r.w??'Not tested',r.f??'Not tested',r.b&&r.w&&r.f?MX[s.m][1]:'?'])},
do(a,s){const r=s.r[s.m];if(a==='las'){s.las=!s.las;if(s.las&&s.min<1){r.b=s.m==='salt'?'Not visible':'Visible';this.rec(s)}}if(a==='wait')s.run=1;if(a==='fil'){s.fil=1;s.fp=0;s.las=0}},
tick(s,dt){if(s.run){s.min=Math.min(10,s.min+dt*4);if(s.min>=10){s.run=0;s.r[s.m].w=s.m==='chalk'?'Settles':'Does not settle';this.rec(s)}return true}if(s.fil&&s.fp<1){s.fp=Math.min(1,s.fp+dt/2.4);if(s.fp===1){s.r[s.m].f=s.m==='chalk'?'Residue left':'No residue';this.rec(s)}return true}},
cols:['Mixture','Beam','After 10 minutes','Filter paper','Type'],
draw(s,t){const set=s.m==='chalk'?s.min/10:0,c=s.m==='salt'?'#cfe7f7':s.m==='milk'?'#e9eef3':mix('#e6e9ea','#cfe7f7',set),x=170,y=110,w=130,h=160;
if(s.fil)return wall()+bench()+P('M190 60H310L262 126V176H238V126Z','#ffffff88',GLASS,3)+P('M200 68H300L250 122Z','#f3ead4','#c9b98f',1.5)+(s.m==='chalk'&&s.fp>.3?P('M226 96H274L250 122Z','#fff','#9aa6b5',1.2):'')+(s.fp<1?drops(250,182,34,t,s.m==='milk'?'#e9eef3':'#a9d5f2'):'')+beaker(190,190,120,80,.1+.55*s.fp,s.m==='milk'?'#e9eef3':'#cfe7f7')+T(400,90,s.fp<1?'filtering...':s.m==='chalk'?'chalk stays':'nothing')+T(400,108,s.fp<1?'':s.m==='chalk'?'on the paper':'left on paper')+T(250,304,s.m==='milk'?'Still cloudy: milk passed through':s.m==='salt'?'Salt passed through':'Clear water passed through');
const sc=s.m==='salt'?0:s.m==='milk'?.85:.85*(1-set*.75);
return wall('#2a3548')+R(0,270,480,70,'#d9a066')+beaker(x,y,w,h,.8,c,(s.m==='salt'?'':s.m==='chalk'?grains(x+6,y+40+set*96,w-12,114-set*96,70,'#ffffff',2.4)+(set>.2?R(x+5,y+h-6-12*set,w-10,12*set,'#fff',4):''):grains(x+6,y+38,w-12,114,90,'#ffffff',.9))+(s.las&&sc?R(x+3,196,w-6,8,`rgba(255,40,60,${sc})`)+(calm?'':seq(24,i=>C(x+8+(w-16)*rnd(i),200+4*Math.sin(t*9+i),1.6,'#ffd0d6'))):''))+
R(30,186,92,28,'#11151d',6)+R(118,192,10,16,'#8794a8')+T(76,205,'LASER','middle','#fff',600)+(s.las?R(128,199,42,2,'#ff283c88')+R(300,199,150,2,'#ff283c88')+C(452,200,5,s.m==='salt'?'#ff283c':'#ff8a96'):'')+R(452,140,8,120,'#e6ebf2')+(s.las?T(235,90,s.m==='salt'?'No beam seen in the liquid':'The beam is visible','middle','#fff',600):'')+T(235,304,s.min?`After ${Math.floor(s.min)} minutes`:MX[s.m][0],'middle',INK,600)},
say(s){const k=s.m;if(s.run)return'Leaving the beaker undisturbed...';if(s.fil)return s.fp<1?'Pouring the mixture through filter paper.':k==='chalk'?'The chalk was too big for the holes in the paper.':k==='milk'?'Milk particles are small enough to pass through ordinary filter paper.':'Dissolved salt passes through easily.';if(s.min>=10)return k==='chalk'?'The chalk has settled at the bottom.':'Nothing has settled.';return s.las?(k==='salt'?'You cannot see the beam in the liquid. Salt particles are too small to scatter light.':'The particles scatter the light sideways into your eyes, so you can see its path.'):'Switch on the laser and look from the side, never into the beam.'},
tasks:[['Shine the laser through all three',s=>Object.values(s.r).every(r=>r.b)],['Find the one that settles',s=>s.r.chalk.w],['Complete all tests to name each type',s=>s.log.length===3&&s.log.every(r=>r[4]!=='?')]],
why:'<p>The three mixtures differ in particle size. In a solution the particles are tiny, so they do not scatter light, settle or get caught in a filter. In a suspension they are big enough to see, so they scatter light, settle and stay on the filter paper.</p><p>A colloid is in between. Its particles do not settle and they pass through filter paper, yet they are big enough to scatter light. This scattering is called the Tyndall effect. You see it when sunlight enters a dusty room.</p>',
key:'Solution: no beam. Colloid: beam, no settling. Suspension: beam and settling.',
words:[['Tyndall effect','scattering of light by particles, which makes a beam visible'],['Colloid','a mixture with medium-sized particles that do not settle'],['Suspension','a mixture whose particles settle on standing']],
real:'Never look into a laser or point it at anyone, because it can damage eyes for life. A torch with a narrow beam in a dark room is safer. Use only a few drops of milk in 50 mL of water.',
qz:[['A mixture shows a beam and does not settle overnight. It is a',['colloid','solution','suspension'],'Milk and fog behave like this.'],['Why is a sunbeam visible in a dusty room?',['Dust and tiny particles scatter light','Air is a true solution','Light becomes heavier'],'This is the Tyndall effect.'],['Which mixture leaves a residue on filter paper?',['Chalk in water','Salt in water','Milk in water'],'Only suspension particles are too big for the holes.']]});

const DYE={blue:['#2358d8',.86],pink:['#e0327c',.62],yellow:['#f2b600',.4],green:['#1f9a55',.72]};
const PEN={A:['blue','pink','yellow'],B:['green','pink'],C:['blue','yellow']};
add({id:'c9-chromatography',c:9,s:'chem',ch:'Exploring Mixtures and their Separation',t:'The case of the secret note',
q:'A note was written in black ink. Three pens are suspects. Which one wrote it?',
out:['Separate the dyes in black ink using paper chromatography','Explain why the ink spot must stay above the water level','Compare patterns to identify an unknown ink'],
pre:['A single black ink spot is left with water rising past it. You will probably see',['several colours at different heights','one black spot that moves up','no change at all']],
init:()=>({lv:'below',p:0,run:0,pick:''}),th:{p:.9},
ctl:s=>[['seg','lv','Water level',[['below','Below the ink line'],['above','Above the ink line']],s.run],['btn','go','Lower the paper into water',1,s.run||s.p>=1],...(s.p>=1&&s.lv==='below'?[['btn','A','Pen A wrote it'],['btn','B','Pen B wrote it'],['btn','C','Pen C wrote it']]:[])],
set(s){s.p=0;s.pick=''},do(a,s){if(a==='go'){s.p=0;s.run=1}else s.pick=a},
tick(s,dt){if(!s.run)return;s.p+=dt/6;if(s.p>=1){s.p=1;s.run=0;if(s.lv==='below'){log(s,['Note','Blue, yellow']);log(s,['Pen A','Blue, pink, yellow']);log(s,['Pen B','Green, pink']);log(s,['Pen C','Blue, yellow'])}else log(s,['Water above the line','Ink washed into the water'])}return true},
cols:['Ink','Dyes seen from top to bottom'],
draw(s,t){const base=s.lv==='below'?226:200,wy=s.lv==='below'?246:212,line=226-0,fr=wy-s.p*180,bad=s.lv==='above',x0=130;
const lanes=[['Note','C'],['A','A'],['B','B'],['C','C']];
return wall()+bench()+R(100,34,280,232,'#ffffff66')+R(x0,40,220,222,'#fffdf4',2,'stroke="#d8cfb4" stroke-width="1.5"')+(s.p>0?R(x0+1,fr,218,262-fr,'#cfe6f7'):'')+R(103,s.p>0||s.run?wy:252,274,(s.p>0||s.run?266-wy:14),bad&&s.p>.1?mix('#a9d5f2','#6c6a86',s.p*.7):'#a9d5f2cc')+L(x0+6,226,x0+214,226,'#8a97ab',1.5)+
lanes.map(([n,k],i)=>{const x=x0+28+i*55;let g='';if(s.p<.06)g=C(x,226,8,'#1a1a22');else if(bad)g=EL(x,226+4*s.p,8+10*s.p,8,'#1a1a22',`opacity="${1-.85*s.p}"`);else g=PEN[k].map(d=>{const D=DYE[d],yy=226-(226-Math.min(226,fr))*D[1];return EL(x,yy,9+3*s.p,7+4*s.p,D[0],`opacity="${.55+.4*s.p}"`)}).join('');return g+T(x,58,n,'middle',INK,600)}).join('')+
(s.p>.08?P(`M${x0} ${f1(fr)}H${x0+220}`,'none','#5fa8d8',2,'stroke-dasharray="6 4"')+T(92,fr+5,'water','end'):'')+P('M100 26V258Q100 268 110 268H370Q380 268 380 258V26','none',GLASS,4)+T(92,230,'pencil','end')+T(92,246,'line','end')+T(240,304,'Chromatography paper in a jar')},
say:s=>s.run?(s.lv==='below'?'Water climbs the paper and carries the dyes with it, some faster than others.':'The ink is under water and is washing off the paper.'):s.p<1?'Set the water level, then lower the paper.':s.lv==='above'?'The ink dissolved into the water in the jar, so the test is ruined. Keep the water below the ink line.':s.pick?(s.pick==='C'?'Case solved! Pen C has the same two dyes, blue and yellow, at the same heights as the note.':`Not pen ${s.pick}. Its pattern of colours is different from the note.`):'Now match the note with a pen. Look for the same colours at the same heights.',
tasks:[['Separate the inks properly',s=>s.log.some(r=>r[0]==='Note')],['See what goes wrong when the water is too high',s=>s.log.some(r=>r[0].startsWith('Water'))],['Name the pen that wrote the note',s=>s.pick==='C']],
why:'<p>Black ink is usually a mixture of dyes. As water climbs the paper, each dye is pulled two ways: it dissolves in the water and it clings to the paper. A dye that prefers the water travels far. A dye that clings to the paper stays low.</p><p>The same ink gives the same pattern each time, so patterns can be matched. The line is drawn in pencil because pencil does not dissolve and run.</p>',
key:'Dyes separate because they travel up the paper at different speeds.',
words:[['Chromatography','separating dissolved substances as a liquid carries them through paper'],['Solvent','here, the water that moves up'],['Dye','a coloured substance']],
real:'Use a 3 cm wide strip of filter paper, a black sketch pen and a tall glass. Draw the line with a pencil 2 cm from the bottom and keep the water below it. Permanent markers need alcohol, not water.',
qz:[['A black ink gives blue, pink and yellow spots. This shows black ink is',['a mixture of dyes','a pure substance','an element'],'One substance would give one spot.'],['Why is the ink spot kept above the water?',['So that it is not washed into the water','So that it stays dry forever','To make the paper stronger'],'Below the water the ink would dissolve into the jar.'],['Two inks give spots of the same colours at the same heights. Most likely they are',['the same ink','two different inks','not inks'],'Matching patterns suggest the same dyes.']]});

const MR={ppt:['Sodium sulfate + barium chloride',0],gas:['Vinegar + baking soda',1.1]};
add({id:'c9-mass',c:9,s:'chem',ch:'Atomic Foundations of Matter',t:'Does mass vanish in a reaction?',
q:'Weigh everything before and after a chemical change. Does anything get lost?',
out:['State the law of conservation of mass','Explain why an open container can seem to lose mass','Predict the total mass of products from the reactants'],
pre:['Vinegar and baking soda react in an open flask on a balance. The reading will',['go down','go up','stay the same']],
init:()=>({r:'ppt',lid:0,p:0,run:0}),th:{r:'gas',lid:1,p:.6,run:1},m0:s=>s.r==='ppt'?152.4:148.6,
mass(s){return this.m0(s)-(s.lid?0:MR[s.r][1]*s.p)},
ctl:s=>[['seg','r','Reaction',Object.entries(MR).map(([k,v])=>[k,v[0]]),s.run],['seg','lid','Flask',[[0,'Open'],[1,'Closed tightly']],s.run],['btn','go','Mix them',1,s.run||s.p>=1]],
set(s){s.p=0},do(a,s){s.p=0;s.run=1},
tick(s,dt){if(!s.run)return;s.p+=dt/4;if(s.p>=1){s.p=1;s.run=0;log(s,[MR[s.r][0],s.lid?'Closed':'Open',f1(this.m0(s))+' g',f1(this.mass(s))+' g',this.mass(s)<this.m0(s)?'Gas escaped':'No change'],2)}return true},
cols:['Reaction','Flask','Mass before','Mass after','Result'],
draw(s,t){const g=s.r==='gas',st=s.p>0||s.run,x=170;
return wall()+windowPane(368,24)+bench()+R(120,226,240,16,'#c7d0dc',4)+P('M112 242H368L380 276H100Z','#5b6b84')+R(186,248,108,24,'#0d1a12',4)+T(240,266,f1(this.mass(s))+' g','middle','#7dff9a',600)+
flask(x,86,130,140,st?.72:.5,g?'#f0e4c0':st?mix('#dceefa','#f4f6f8',s.p*2):'#dceefa',(!g&&st?grains(x+22,170,86,50,90*s.p,'#ffffff',2.4)+R(x+14,214,102,8*s.p,'#fff',3):'')+(g&&s.run?bubbles(x+22,160,86,58,34,t*1.7):''))+(s.lid?R(x+50,72,30,22,'#a8743a',4):'')+
(!st?(g?P('M318 226l6 -22h26l6 22Z','#fff',GLASS,2)+T(338,196,'soda'):tube(322,140,28,86,.6,'#eaf3fa')):P('M318 226l6 -22h26l6 22Z','#ffffff88',GLASS,2))+
(g&&s.run&&!s.lid?seq(9,i=>{const q=(t*.6+rnd(i))%1;return C(x+65+60*(rnd(i+3)-.5)*q,80-80*q,6,'#9fb9d1',`opacity="${1-q}"`)})+T(330,60,'CO₂ escapes'):'')+(g&&s.lid&&st?T(92,118,'gas stays')+T(92,136,'inside'):'')+(!g&&s.p>.5?T(86,150,'white solid')+T(86,168,'forms'):'')+T(240,304,MR[s.r][0])},
say(s){return s.run?'Watch the reading on the balance.':s.p<1?`Total mass before mixing: ${f1(this.m0(s))} g. Mix them and watch the balance.`:this.mass(s)<this.m0(s)?'The reading fell by 1.1 g. That is the mass of the carbon dioxide that escaped into the air. Now try it with the flask closed.':s.r==='gas'?'A gas formed but could not leave, so the mass is unchanged.':'New substances formed, but the reading is the same.'},
tasks:[['Mix sodium sulfate and barium chloride',s=>s.log.some(r=>r[0].includes('barium'))],['Find a case where the reading falls',s=>s.log.some(r=>r[4]==='Gas escaped')],['Fix that case so that the reading stays the same',s=>s.log.some(r=>r[0].includes('Vinegar')&&r[1]==='Closed')]],
why:'<p>In a chemical reaction atoms are only rearranged. None are created and none are destroyed. So the total mass of the products equals the total mass of the reactants.</p><p>If a gas forms in an open flask, it floats away and the balance no longer weighs it. The mass is not lost. It has only moved into the air.</p>',
key:'Total mass of reactants = total mass of products.',
words:[['Reactants','the substances you start with'],['Products','the new substances formed'],['Precipitate','an insoluble solid that forms in a solution']],
real:'Keep both containers on the balance before and after mixing, so that drops left in one are still counted. Never close a strong glass flask over a fizzing mixture. Use a small amount and a flexible plastic bottle. Barium chloride is poisonous, so the teacher should handle it.',
qz:[['12 g of one substance reacts fully with 8 g of another in a closed flask. The products weigh',['20 g','4 g','96 g'],'12 g + 8 g = 20 g.'],['Why did the open flask seem to lose mass?',['Carbon dioxide escaped into the air','Atoms were destroyed','The balance was wrong'],'The missing mass is in the gas.'],['Wood burns and leaves a little ash. The law of conservation of mass is',['still true, if the gases are counted','broken','true only for liquids'],'Most of the mass leaves as carbon dioxide and water vapour.']]});

// Class 9 biology
add({id:'c9-osmosis',c:9,s:'bio',ch:'Cell: The Building Block of Life',t:'The potato that shrinks',
q:'Put potato pieces in plain and salty water. Why does one swell and one shrink?',
out:['Define osmosis as water moving through a selectively permeable membrane','Predict whether a cell gains or loses water','Use the terms hypotonic, isotonic and hypertonic correctly'],
pre:['A potato piece is kept in 20% salt solution for an hour. It will',['shrink and get lighter','swell and get heavier','stay the same']],
init:()=>({c:0,h:0,run:0}),th:{c:20,h:1},
end:c=>c<1?10*(1-c):c<1.05?0:-24*(1-Math.exp(-(c-1)/6.5)),
ctl:s=>[['range','c','Salt in the water',0,20,1,'%',s.run],['btn','go','Wait 1 hour',1,s.run||s.h>=1]],
set(s){s.h=0},do(a,s){s.h=0;s.run=1},w(s){return 20*(1+this.end(s.c)/100*(1-Math.exp(-4*s.h))/(1-Math.exp(-4)))},
tick(s,dt){if(!s.run)return;s.h+=dt/4;if(s.h>=1){s.h=1;s.run=0;const w=this.w(s);log(s,[s.c+'%','20.0 g',f1(w)+' g',(w-20>=0?'+':'')+f1((w-20)/.2)+'%',s.c<1?'Hypotonic':s.c===1?'Isotonic':'Hypertonic'])}return true},
cols:['Salt solution','Start','After 1 hour','Change','Solution is'],
draw(s,t){const k=this.w(s)/20,e=this.end(s.c),W=96*Math.pow(k,1.4),H=44*Math.pow(k,1.4),z=Math.pow(k,1.9);let g='';
const flow=(dir)=>seq(14,i=>{const a=i*.449,q=(t*.6+rnd(i))%1,r=dir>0?104-52*q:52+52*q;return C(364+r*Math.cos(a),144+r*.94*Math.sin(a),4,'#2f8fe0',`opacity="${Math.sin(q*Math.PI)}"`)});
return wall('#eef6e9')+bench()+beaker(26,110,170,160,.78,'#cfe7f7',grains(34,146,154,112,s.c*4,'#ffffff',1.8)+R(111-W/2,262-H,W,H,mix('#f0dc94','#d8bf72',clamp((1-k)*4)),7,'stroke="#a88a3a" stroke-width="2"')+(k<.92?seq(4,i=>L(111-W/2+14+i*18,262-H+8,111-W/2+20+i*18,258,'#b99c4c',1.5)):''))+T(111,304,`Potato: ${f1(this.w(s))} g`,'middle',INK,600)+T(111,92,`${s.c}% salt`)+
C(364,144,112,'#dff0fb',`stroke="${GLASS}" stroke-width="4"`)+seq(s.c*2.2,i=>{const a=i*2.4,r=78+28*rnd(i);return C(364+r*Math.cos(a),144+r*Math.sin(a),4.5,'#fff','stroke="#8b98a8" stroke-width="1.2"')})+R(304,92,120,104,'#ffffff00',14,'stroke="#8dbb63" stroke-width="7"')+EL(364,144,55*Math.min(1,z),47*Math.min(1,z),'#cfe8a8','stroke="#5b8f3a" stroke-width="3"')+EL(364,144,34*Math.min(1.12,z),28*Math.min(1.12,z),'#9fd0f3')+C(364+40*Math.min(1,z),144+6,7,'#7a5fb5')+
(s.run&&Math.abs(e)>.5?flow(e>0?1:-1):'')+T(364,304,'Zoom: one potato cell')+(s.run||s.h>=1?T(364,24,e>.5?'Water moves in':e<-.5?'Water moves out':'In = out','middle','#1259c3',600):T(364,24,'white dots = salt'))},
say(s){const e=this.end(s.c);return s.run?'Water particles are crossing the cell membrane. Salt cannot follow.':s.h<1?'Set how salty the water is, then wait 1 hour.':e>.5?'The piece swelled and became heavier. Water moved into its cells.':e<-.5?'The piece shrank and became lighter and soft. Water moved out of its cells.':'No change in mass. Water moved in and out at the same rate.'},
tasks:[['Make the potato swell',s=>s.log.some(r=>r[4]==='Hypotonic')],['Make it shrink by more than 15%',s=>s.log.some(r=>parseFloat(r[3])<-15)],['Find the concentration that gives no change',s=>s.log.some(r=>r[4]==='Isotonic')]],
why:'<p>The cell membrane lets water through but stops salt. That makes it selectively permeable. Water moves from where there is more water and less solute to where there is less water and more solute. This is osmosis.</p><p>In plain water, water enters the potato cells and they swell. In strong salt solution, water leaves and the cells shrink. When both sides have the same concentration, there is no overall change.</p>',
key:'Water moves towards the side with more solute.',
words:[['Hypotonic','the solution outside has less solute than the cell'],['Isotonic','both have the same concentration'],['Hypertonic','the solution outside has more solute than the cell']],
real:'Cut two pieces of about the same size, dry them gently with tissue before each weighing, and wait at least an hour. An adult should do the cutting. The masses here are model values, and the no-change point varies between potatoes.',
qz:[['In osmosis, what crosses the cell membrane?',['Water','Salt','Both salt and water equally'],'The membrane stops the salt.'],['Dry raisins are soaked in plain water. They will',['swell','shrink','dissolve'],'The raisin has more solute inside, so water moves in.'],['Pickles last long because the salt solution around microbes is',['hypertonic, so it draws water out of them','hypotonic, so it fills them with water','isotonic, so nothing happens'],'Microbes lose water and cannot grow.']]});

const MIT=[['Before division','The nucleus is whole. The cell copies its DNA.'],['Chromosomes appear','Threads shorten into 4 chromosomes. Each has two identical halves.'],['Lined up in the middle','The chromosomes line up at the centre of the cell.'],['Halves pulled apart','The two halves of each chromosome move to opposite ends.'],['Two new cells','A new wall forms. Each cell has 4 chromosomes, the same as the parent.']];
add({id:'c9-cell-division',c:9,s:'bio',ch:'Cell: The Building Block of Life',t:'Watch one cell become two',
q:'Onion roots grow longer every day. Look inside a growing tip to see how.',
out:['Put the main stages of mitosis in order','Explain why both new cells are identical to the parent cell','Say where in a root most cell division happens'],
pre:['A cell with 4 chromosomes divides by mitosis. Each new cell will have',['4 chromosomes','2 chromosomes','8 chromosomes']],
init:()=>({v:'one',p:0,run:0,seen:{},part:'tip',far:0}),th:{p:62},
ctl:s=>[['seg','v','View',[['one','Watch one cell'],['root','Look at a root slide']]],...(s.v==='one'?[['range','p','Time',0,100,1,'%'],['btn','play',s.run?'Pause':'Play',1]]:[['seg','part','Part of the root',[['tip','Near the tip'],['up','Higher up']]]])],
stg:p=>p<18?0:p<38?1:p<58?2:p<82?3:4,
mark(s){const i=this.stg(s.p);if(!s.seen[i]){s.seen[i]=1;log(s,[i+1+'. '+MIT[i][0],MIT[i][1]]);s.log.sort((a,b)=>a[0]<b[0]?-1:1)}},
set(s,k){if(k==='p'){s.run=0;this.mark(s)}if(s.v==='root'){const u=s.part==='up';if(u)s.far=1;log(s,[u?'Root, higher up':'Root, near the tip',u?'Cells are long. Hardly any are dividing.':'Cells are small and many are dividing.'])}},
do(a,s){if(s.p>=100)s.p=0;s.run=!s.run;this.mark(s)},
tick(s,dt){if(!s.run||s.v!=='one')return;s.p=Math.min(100,s.p+dt*9);this.mark(s);if(s.p>=100)s.run=0;s.p=+s.p.toFixed(1);return true},
cols:['Stage or part','What you saw'],
chr(x,y,l,c,a=0,two=1,gap=5){return G(x,y,`rotate(${a})`,(two?P(`M${-gap} ${-l}Q${gap*.4} 0 ${-gap} ${l}M${gap} ${-l}Q${-gap*.4} 0 ${gap} ${l}`,'none',c,6):P(`M0 ${-l}Q6 0 0 ${l}`,'none',c,6)))},
draw(s,t){const CL=['#d6246e','#1259c3','#f08a24','#1f9a55'],LN=[20,20,13,13],ch=this.chr;
if(s.v==='root'){const up=s.part==='up';return R(0,0,480,340,'#fdf3f6')+(up?seq(20,i=>{const c=i%5,r=Math.floor(i/5);return R(c*96+4,r*78+4-(c%2)*30,88,74,'#f9dbe5',6,'stroke="#b8475f" stroke-width="2.5"')+C(c*96+30,r*78+40-(c%2)*30,8,'#8c1f3f')}):seq(56,i=>{const c=i%8,r=Math.floor(i/8),x=c*60+30,y=r*44+22,k=Math.floor(rnd(i+5)*9);let g='';if(k<5)g=C(x,y,11,'#b14a6b');else if(k===5)g=ch(x-6,y-2,8,'#8c1f3f',20)+ch(x+8,y+2,8,'#8c1f3f',-30);else if(k===6)g=seq(4,j=>ch(x-15+j*10,y,7,'#8c1f3f',0,1,3));else if(k===7)g=seq(3,j=>P(`M${x-20} ${y-8+j*8}q8 -3 12 0M${x+20} ${y-8+j*8}q-8 -3 -12 0`,'none','#8c1f3f',4));else g=C(x-14,y,7,'#b14a6b')+C(x+14,y,7,'#b14a6b')+L(x,y-18,x,y+18,'#b8475f',2.5);return R(x-28,y-20,56,40,'#f9dbe5',4,'stroke="#b8475f" stroke-width="2"')+g}))+R(0,308,480,32,'#fff')+T(240,330,up?'Higher up: long cells, hardly any dividing':'Near the tip: many cells are dividing','middle',INK,600)}
const p=s.p,g=this.stg(p),f=[p/18,(p-18)/20,(p-38)/20,(p-58)/24,(p-82)/18][g];let c='';
const pts=[[196,130,20],[280,196,-40],[270,120,60],[206,198,10]],mid=i=>[240,96+i*46,90];
if(g===0)c=C(240,164,56,'#e9d3f0','stroke="#7a5fb5" stroke-width="3"')+seq(4,i=>P(`M${204+i*18} ${140+i*4}q14 ${20*(i%2?1:-1)} 6 34t8 14`,'none',CL[i],2));
if(g===1)c=C(240,164,56+6*f,'#e9d3f0',`stroke="#7a5fb5" stroke-width="3" opacity="${1-f}"`)+seq(4,i=>ch(pts[i][0],pts[i][1],LN[i],CL[i],pts[i][2]));
if(g>=2&&g<4){const a=g===2?clamp(f):1;c+=seq(5,i=>P(`M92 164Q240 ${64+i*50} 388 164`,'none','#a9a3bd',1.4,`opacity="${a}"`))}
if(g===2)c+=seq(4,i=>{const m=mid(i),q=clamp(f*1.6);return ch(pts[i][0]+(m[0]-pts[i][0])*q,pts[i][1]+(m[1]-pts[i][1])*q,LN[i],CL[i],pts[i][2]*(1-q))});
if(g===3)c+=seq(4,i=>{const y=96+i*46,yy=164+(y-164)*(1-.35*f),d=8+92*f;return P(`M${240-d+12} ${yy-LN[i]*.7}Q${240-d-10} ${yy} ${240-d+12} ${yy+LN[i]*.7}M${240+d-12} ${yy-LN[i]*.7}Q${240+d+10} ${yy} ${240+d-12} ${yy+LN[i]*.7}`,'none',CL[i],6)});
const w=g===4?clamp(f*1.3):0;
if(g===4)c+=[-1,1].map(d=>C(240+d*100,164,44,'#e9d3f0',`stroke="#7a5fb5" stroke-width="3" opacity="${w}"`)+seq(4,i=>{const y=164+(i-1.5)*22;return P(`M${240+d*(100-6)} ${y-8}q${-d*12} 8 0 16`,'none',CL[i],5)})).join('')+L(240,164-122*w,240,164+122*w,'#8dbb63',7);
return wall('#eef6e9').replace('270','340')+R(46,40,388,248,'#fdf6fa',22,'stroke="#8dbb63" stroke-width="8"')+c+(g===4&&w>.8?T(140,268,'4 chromosomes')+T(340,268,'4 chromosomes'):'')+T(240,26,`${g+1}. ${MIT[g][0]}`,'middle',INK,600)+T(240,318,'A plant cell with 4 chromosomes')},
say(s){return s.v==='root'?(s.part==='up'?'Higher up, cells have stopped dividing and grown long.':'Near the tip you can catch cells in every stage. Can you spot chromosomes being pulled apart?'):MIT[this.stg(s.p)][1]},
tasks:[['Watch all five stages',s=>Object.keys(s.seen).length>4],['Compare the root tip with a part higher up',s=>s.far]],
why:'<p>Growth needs more cells. Before a cell divides, it copies its DNA, so each chromosome has two identical halves. In mitosis these halves are pulled apart, one to each side. Then the cell splits in two.</p><p>So each new cell gets the same number of chromosomes and the same information as the parent. This also happens when a wound heals. A real onion cell has 16 chromosomes. This model shows 4 to keep it clear.</p>',
key:'One cell divides by mitosis into two identical cells.',
words:[['Chromosome','a thread of DNA seen when a cell divides'],['Mitosis','cell division that makes two identical cells'],['Root tip','the growing end of a root']],
real:'Grow onion roots over a jar of water for 5 to 6 days. Fixing, acid softening and staining the tips needs chemicals and a flame, so it must be done with the teacher.',
qz:[['Which order is right?',['Chromosomes appear, line up, move apart, two cells form','Line up, chromosomes appear, two cells form, move apart','Move apart, line up, chromosomes appear, two cells form'],'They must be lined up before they are shared out.'],['Why are the two new cells identical?',['The DNA was copied and shared equally','They share one nucleus','One cell gets all the DNA'],'Each cell receives one half of every chromosome.'],['To see the most dividing cells, look at',['the tip of a growing root','an old part of the root','a dry onion scale'],'Growth happens near the tip.']]});

const FL=[['sepals','Sepals','Protect the bud'],['petals','Petals','Attract insects'],['stamens','Stamens','Make pollen (male part)'],['carpel','Carpel','Holds the ovules (female part)']];
add({id:'c9-flower',c:9,s:'bio',ch:'Reproduction: How Life Continues',t:'Take a flower apart',
q:'Open a flower ring by ring, then bring the pollen and watch a fruit begin.',
out:['Identify the four whorls of a flower and their jobs','Tell the difference between pollination and fertilisation','Describe how the ovary becomes a fruit and ovules become seeds'],
pre:['After fertilisation, which part of the flower becomes the fruit?',['The ovary','The petals','The stamens']],
init:()=>({n:0,m:'part',p:0,run:0,a:1}),th:{n:0},
ctl:s=>[['seg','m','What do you want to do?',[['part','Take the flower apart'],['seed','Make a seed']],s.run],...(s.m==='part'?[['btn','rem',s.n<3?`Remove the ${FL[s.n][1].toLowerCase()}`:'Cut open the carpel',1,s.n>=4]]:[['btn','bee','Bring pollen to the stigma',1,s.run||s.p>0],['btn','tube','Let the pollen tube grow',0,s.run||s.p!==1],['btn','fruit','Wait a few weeks',0,s.run||s.p!==2]])],
set(s,k){s.a=1},do(a,s){if(a==='rem'){log(s,[FL[s.n][1],FL[s.n][2]]);s.n++;s.a=0}else s.run=1},
tick(s,dt){if(s.a<1){s.a=Math.min(1,s.a+dt*1.2);return true}if(!s.run)return;const g=Math.floor(s.p)+1;s.p+=dt/2.6;if(s.p>=g){s.p=g;s.run=0;log(s,[['Pollination','Pollen reaches the stigma'],['Fertilisation','Male cell from the pollen joins the egg in the ovule'],['Fruit forms','Ovary becomes the fruit, ovules become seeds']][g-1])}return true},
cols:['Part or step','What it does'],
draw(s,t){const cx=200,by=250;
if(s.m==='part'){const off=i=>s.n>i?1:0,mv=i=>s.n===i+1&&s.a<1?s.a:1;
const fly=(i,h)=>!off(i)?h:mv(i)<1?G(140*mv(i),-20*Math.sin(mv(i)*3.1),'',`<g opacity="${1-mv(i)*.9}">${h}</g>`):'';
const pet=(a,c)=>`<g transform="rotate(${a} ${cx} 206)">${P(`M${cx} 206C${cx-46} 160 ${cx-40} 80 ${cx} 58C${cx+40} 80 ${cx+46} 160 ${cx} 206Z`,c,'#a81c4e',2)}${L(cx,196,cx,84,'#ffffff66',2)}</g>`;
const sep=(a)=>`<g transform="rotate(${a} ${cx} 214)">${P(`M${cx} 218C${cx-18} 190 ${cx-14} 160 ${cx} 142C${cx+14} 160 ${cx+18} 190 ${cx} 218Z`,'#4f9e4f','#2f6e35',2)}</g>`;
const st=seq(6,i=>{const a=(i-2.5)*13,x=cx+Math.sin(a/57.3)*100,y=206-Math.cos(a/57.3)*96;return L(cx+(i-2.5)*4,204,x,y,'#f3e3a0',3.5)+EL(x,y,8,5,'#e8a317','stroke="#a86f08" stroke-width="1.2"')});
const ca=s.n>=4;const car=P(`M${cx-5} 196V88H${cx+5}V196Z`,'#b9d98a','#5e8f3a',1.5)+EL(cx,84,13,7,'#8fbf55','stroke="#5e8f3a" stroke-width="1.5"')+EL(cx,204,22,26,'#9ccc65','stroke="#5e8f3a" stroke-width="2.5"')+(ca?EL(cx,204,15,19,'#f1f8df')+seq(6,i=>C(cx+(i%2?6:-6),192+Math.floor(i/2)*12,4.6,'#fff','stroke="#5e8f3a" stroke-width="1.5"')):'');
const lb=(i,x1,y1,y)=>arrow(352,y-5,x1,y1,INK,1.8)+T(358,y,FL[i][1],'start',INK,600);
return wall('#eef6e9').replace('270','340')+L(cx,228,cx-6,340,'#4f9e4f',12)+leafS(cx-6,310,80,200)+fly(1,pet(-72,'#e8436f')+pet(72,'#e8436f')+pet(-38,'#f0567f')+pet(38,'#f0567f')+pet(0,'#f77298'))+fly(0,sep(-78)+sep(78)+sep(-48)+sep(48))+fly(2,st)+car+
(s.a<1?'':(off(1)?'':lb(1,276,110,96))+(off(0)?'':lb(0,264,196,226))+(off(2)?'':lb(2,cx+34,106,146))+(s.n>=3?T(358,90,'Stigma','start',INK,600)+arrow(352,85,218,84,INK,1.8)+T(358,150,'Style','start',INK,600)+arrow(352,145,210,142,INK,1.8)+T(358,210,'Ovary','start',INK,600)+arrow(352,205,228,204,INK,1.8):lb(3,cx+10,s.n>1?170:186,s.n>1?190:182))+(ca?T(358,250,'Ovules inside','start',INK,600)+arrow(352,245,212,216,INK,1.8):''))}
const p=s.p,a=clamp(p),b=clamp(p-1),c=clamp(p-2),ov=1+.75*c,X=240;
return wall('#eef6e9').replace('270','340')+L(X,250,X,340,'#4f9e4f',14)+(c<1?`<g opacity="${1-c}">${P(`M${X-15} 200V84H${X+15}V200Z`,'#c5e09a','#5e8f3a',2.5)}${EL(X,80,34,13,'#8fbf55','stroke="#5e8f3a" stroke-width="2.5"')}</g>`:'')+(b>0&&c<.3?P(`M${X+4} 74V${f1(74+134*b)}${b>.95?'Q240 226 228 222':''}`,'none','#e8a317',5)+C(X+4,74+134*Math.min(b,1),4,'#8c4a00'):'')+
EL(X,236,50*ov,44*ov,mix('#9ccc65','#e8633a',c),`stroke="${mix('#5e8f3a','#a83c1a',c)}" stroke-width="3"`)+EL(X,236,38*ov,32*ov,mix('#f1f8df','#ffd9a8',c))+[[-18,-12],[18,-12],[-18,14],[18,14]].map(([x,y],i)=>EL(X+x*ov,236+y*ov,11,9,c>.4?'#7a4a25':i===2&&b>=1?'#ffd84d':'#fff','stroke="#5e8f3a" stroke-width="2"')+(c>.4?'':C(X+x*ov,236+y*ov,3,'#7a5fb5'))).join('')+
(p<=1?seq(5,i=>C(X-12+i*6+(1-a)*(170+i*5),70-3*(i%2)-(1-a)*30,4.5,'#e8a317','stroke="#a86f08"')):b<.2?seq(4,i=>C(X-14+i*7,70,4.5,'#e8a317','stroke="#a86f08"')):'')+
(p<1?G(X+20+(1-a)*170,40-(1-a)*20+5*Math.sin(t*9),'',EL(0,0,20,12,'#f2b600')+R(-7,-11,5,22,INK)+R(4,-10,5,20,INK)+C(-20,-2,8,INK)+EL(4,-14,9,13,'#ffffffbb','stroke="#7a879a"')+EL(-6,-14,8,12,'#ffffffbb','stroke="#7a879a"')):'')+
(c<.1?T(300,86,'Stigma','start',INK,600)+T(270,150,b>0?'Pollen tube':'Style','start',INK,600):'')+T(X+58*ov+8,240,c>.9?'Fruit':'Ovary','start',INK,600)+T(X-56*ov-6,240,c>.9?'Seeds inside':'Ovules inside','end',INK,600)},
say:s=>s.m==='part'?(s.a<1?'Removing carefully...':s.n===0?'This flower has four rings of parts. Start from the outside.':s.n<4?`${FL[s.n-1][1]} removed. Their job: ${FL[s.n-1][2].toLowerCase()}. What is underneath?`:'Inside the ovary are tiny ovules. Each one can become a seed. Now choose "Make a seed".'):s.run?['The bee carries pollen from another flower.','A tube grows down through the style, carrying the male cell.','The ovary is growing and its walls are changing.'][Math.floor(s.p)]:['A bee is ready with pollen from another flower.','Pollination is done: pollen is on the stigma. But there is no seed yet.','Fertilisation is done: the male cell has joined the egg inside an ovule.','The ovary has become a fruit and the ovules have become seeds.'][s.p],
tasks:[['Remove all the rings and open the carpel',s=>s.n>3],['Pollinate the flower',s=>s.log.some(r=>r[0]==='Pollination')],['Get a fruit with seeds',s=>s.p>=3]],
why:'<p>A flower is built for making seeds. Pollination is only the delivery of pollen to the stigma, by insects, wind, water or people. Fertilisation comes later, when the male cell travels down the pollen tube and joins the egg in the ovule.</p><p>After that, each fertilised ovule becomes a seed and the ovary around it becomes the fruit. Petals and stamens usually dry up and fall because their work is done.</p>',
key:'Pollination → pollen tube → fertilisation → seed and fruit.',
words:[['Whorl','a ring of flower parts'],['Pollination','pollen reaching the stigma'],['Fertilisation','the male and female cells joining'],['Ovule','the part that becomes a seed']],
real:'Use a hibiscus flower and remove the parts by hand, laying them in rows on white paper. Slice the ovary across with a teacher\'s help and look for ovules with a lens. Check first if anyone has a pollen allergy.',
qz:[['Which part makes pollen?',['Stamen','Sepal','Carpel'],'Pollen is made in the anther at the top of the stamen.'],['Pollen has landed on the stigma, but its tube has not grown. What has happened?',['Pollination only','Fertilisation only','Both'],'Fertilisation needs the male cell to reach the egg.'],['A tomato has many seeds. This tells us that its ovary had',['many ovules','no ovules','many petals'],'Each seed grew from one ovule.']]});
