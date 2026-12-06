/* IronLog exercise demos: an animated figure that moves between two key poses,
   plus form cues. Side-view poses face right; "front" poses face the viewer.
   Coordinates are in a 200x200 box. */
(function(){
const STAND={head:[100,46],sh:[100,62],hip:[100,110],kn:[100,147],ft:[100,182],el:[100,88],ha:[101,114]};
const FRONT={head:[100,42],sh:[86,62],sh2:[114,62],hip:[92,110],hip2:[108,110],kn:[92,147],kn2:[108,147],ft:[92,182],ft2:[108,182],
  toe:[84,184],toe2:[116,184],el:[82,88],ha:[80,114],el2:[118,88],ha2:[120,114]};
const BENT={head:[146,82],sh:[132,90],hip:[86,118],kn:[104,152],ft:[100,182]};
const LYING={head:[50,126],sh:[66,132],hip:[116,132],kn:[150,146],ft:[156,182]};
const BENCH=[{t:"rect",x:40,y:140,w:112,h:8},{t:"rect",x:52,y:148,w:6,h:36},{t:"rect",x:134,y:148,w:6,h:36}];
const SEATED={hip:[94,140],kn:[130,140],ft:[130,182]};

const P={
 squat:{a:{...STAND,head:[102,46],kn:[102,147],ft:[98,182],el:[88,72],ha:[100,60]},
        b:{head:[120,96],sh:[112,110],hip:[82,150],kn:[120,156],ft:[98,182],el:[100,120],ha:[112,108]},
        cues:["Feet shoulder-width apart, toes turned slightly out","Brace your core and keep your chest up","Sit your hips back and down until thighs are about parallel","Knees follow your toes; drive up through the middle of your foot"]},
 hinge:{a:{...STAND,ha:[104,114],el:[102,88]},b:{...BENT,el:[131,116],ha:[130,142]},
        cues:["Soft knees, then push your hips straight back","Keep the weight close to your legs","Back stays flat the whole time; don't round","Stand tall by squeezing your glutes"]},
 goodmorning:{a:{...STAND,head:[102,46],el:[88,72],ha:[100,60]},b:{...BENT,el:[118,104],ha:[130,88]},
        cues:["Bar rests on your upper back like a squat","Soft knees, push your hips straight back","Lower your chest until it's nearly parallel with the floor","Keep your back flat; squeeze glutes to stand up"]},
 deadlift:{a:{...STAND,ha:[104,114],el:[102,88]},b:{head:[142,86],sh:[128,96],hip:[84,128],kn:[112,152],ft:[100,182],el:[128,122],ha:[128,150]},
        cues:["Bar over the middle of your foot, shins close","Grip, chest up, pull the slack out of the bar","Push the floor away with a flat back","Lock out with your hips; don't lean back"]},
 row:{a:{...BENT,el:[132,116],ha:[132,142]},b:{...BENT,el:[110,106],ha:[126,122]},
        cues:["Hinge to about 45° with a flat back","Pull your elbows back toward your hips","Squeeze your shoulder blades at the top","Lower with control, don't jerk"]},
 bench:{a:{...LYING,el:[68,106],ha:[68,80]},b:{...LYING,el:[84,152],ha:[72,124]},props:BENCH,
        cues:["Squeeze shoulder blades together and down","Feet planted flat on the floor","Lower to mid chest with elbows about 45° from your body","Press up and slightly back over your shoulders"]},
 pushup:{a:{head:[48,128],sh:[62,136],el:[62,160],ha:[62,184],hip:[112,152],kn:[140,166],ft:[168,180],toe:[172,184]},
        b:{head:[48,158],sh:[62,166],el:[84,170],ha:[62,184],hip:[112,174],kn:[140,179],ft:[168,180],toe:[172,184]},
        cues:["Hands under shoulders, body in one straight line","Lower until your chest is just above the floor","Elbows about 45° from your body","Don't let your hips sag or pike up"]},
 dip:{a:{head:[102,54],sh:[100,70],el:[98,92],ha:[100,114],hip:[98,120],kn:[108,150],ft:[96,176]},
      b:{head:[108,82],sh:[104,96],el:[80,100],ha:[100,114],hip:[100,146],kn:[110,176],ft:[98,198]},
      props:[{t:"rect",x:84,y:114,w:40,h:5},{t:"rect",x:118,y:114,w:5,h:80}],ground:false,
      cues:["Lean slightly forward to work the chest","Lower until upper arms are about parallel to the floor","Keep shoulders down, away from your ears","Press back up without slamming the lockout"]},
 ohp:{a:{...STAND,el:[114,86],ha:[110,62]},b:{...STAND,el:[102,36],ha:[102,10]},
      cues:["Squeeze glutes and brace your core","Start with the weight at your upper chest","Press straight up, moving your head back then through","Finish with arms locked out overhead"]},
 lateral:{view:"front",a:{...FRONT},b:{...FRONT,el:[60,62],ha:[34,62],el2:[140,62],ha2:[166,62]},
      cues:["Keep a slight bend in your elbows","Raise arms out to the sides up to shoulder height","Lead with your elbows, not your hands","Lower slowly; no swinging"]},
 shrug:{view:"front",a:{...FRONT,el:[84,88],ha:[84,114],el2:[116,88],ha2:[116,114]},
      b:{...FRONT,sh:[86,54],sh2:[114,54],el:[84,80],ha:[84,106],el2:[116,80],ha2:[116,106]},
      cues:["Arms stay straight","Lift your shoulders straight up toward your ears","Hold for a second at the top","Don't roll your shoulders"]},
 crossover:{view:"front",a:{...FRONT,el:[62,66],ha:[40,76],el2:[138,66],ha2:[160,76]},
      b:{...FRONT,el:[80,90],ha:[96,112],el2:[120,90],ha2:[104,112]},cable:[[8,20],[192,20]],
      cues:["Step forward with a slight lean, elbows soft","Bring hands together in a wide hugging arc","Squeeze your chest when hands meet","Return slowly to the stretch"]},
 reardelt:{a:{...BENT,el:[132,116],ha:[132,140]},b:{...BENT,el:[134,96],ha:[140,98]},
      cues:["Hinge forward with a flat back","Raise your arms out to the sides","Squeeze your upper back at the top","Use a light weight and a slow tempo"]},
 facepull:{a:{...STAND,el:[124,66],ha:[150,62]},b:{...STAND,el:[76,58],ha:[106,48]},cable:[[192,58]],
      cues:["Set the rope at about face height","Pull toward your forehead with elbows high","Pull the rope ends apart as you finish","Pause, then return slowly"]},
 curl:{a:{...STAND,el:[102,90],ha:[104,116]},b:{...STAND,el:[102,90],ha:[122,72]},
      cues:["Elbows pinned to your sides","Curl up without swinging your body","Squeeze at the top","Lower all the way down slowly"]},
 pushdown:{a:{...STAND,el:[100,90],ha:[122,76]},b:{...STAND,el:[100,90],ha:[106,116]},cable:[[124,4]],
      cues:["Elbows tucked at your sides","Push down until your arms are straight","Only your forearms move","Control the weight on the way up"]},
 ohext:{a:{...STAND,el:[104,34],ha:[86,52]},b:{...STAND,el:[104,34],ha:[104,8]},
      cues:["Elbows point up, close to your head","Lower the weight behind your head","Extend your arms fully overhead","Keep your ribs down; don't arch"]},
 skull:{a:{...LYING,el:[70,106],ha:[70,80]},b:{...LYING,el:[70,106],ha:[48,114]},props:BENCH,
      cues:["Upper arms stay vertical the whole time","Bend at the elbows to lower toward your forehead","Extend back up to straight arms","Use a slow, controlled tempo"]},
 wrist:{a:{hip:[90,140],kn:[128,140],ft:[128,182],sh:[110,100],head:[118,86],el:[112,128],ha:[138,138]},
        b:{hip:[90,140],kn:[128,140],ft:[128,182],sh:[110,100],head:[118,86],el:[112,128],ha:[138,120]},
        props:[{t:"rect",x:60,y:144,w:60,h:8}],
        cues:["Rest your forearms on your thighs","Let the weight roll down toward your fingers","Curl your wrists up","Keep it small and controlled"]},
 farmer:{a:{...STAND,kn:[108,147],ft:[114,182],kn2:[94,148],ft2:[84,182]},b:{...STAND,kn:[94,148],ft:[84,182],kn2:[108,147],ft2:[114,182]},
        cues:["Stand tall with shoulders back","Grip the weights hard","Take short, steady steps","Keep your core braced"]},
 crunch:{a:{head:[48,168],sh:[64,174],hip:[114,178],kn:[140,150],ft:[162,182],el:[52,158],ha:[46,168]},
         b:{head:[66,146],sh:[78,158],hip:[114,178],kn:[140,150],ft:[162,182],el:[64,142],ha:[58,152]},
         cues:["Knees bent, feet flat","Curl your shoulders off the floor","Breathe out as you crunch","Don't pull on your neck"]},
 plank:{a:{head:[48,146],sh:[62,152],el:[62,178],ha:[84,180],hip:[112,154],kn:[140,166],ft:[168,180],toe:[172,184]},
        b:{head:[48,145],sh:[62,151],el:[62,178],ha:[84,180],hip:[112,153],kn:[140,166],ft:[168,180],toe:[172,184]},
        cues:["Elbows directly under your shoulders","Straight line from head to heels","Squeeze glutes and abs","Breathe steadily and hold"]},
 legraise:{a:{head:[106,50],sh:[100,66],el:[100,40],ha:[100,14],hip:[100,116],kn:[100,152],ft:[100,186],toe:[106,194]},
           b:{head:[106,50],sh:[100,66],el:[100,40],ha:[100,14],hip:[98,116],kn:[134,118],ft:[170,122],toe:[176,114]},
           props:[{t:"rect",x:60,y:10,w:80,h:5}],ground:false,
           cues:["Hang with your shoulders engaged","Raise your legs without swinging","Curl your pelvis up at the top","Lower slowly"]},
 pullup:{a:{head:[106,50],sh:[100,66],el:[100,40],ha:[100,14],hip:[100,116],kn:[100,152],ft:[100,186]},
         b:{head:[106,14],sh:[100,30],el:[80,26],ha:[100,14],hip:[100,80],kn:[100,116],ft:[100,152]},
         props:[{t:"rect",x:60,y:10,w:80,h:5}],ground:false,
         cues:["Hands just wider than your shoulders","Start from a full dead hang","Pull your chest toward the bar, elbows down","Lower all the way with control"]},
 pulldown:{a:{...SEATED,sh:[94,90],head:[96,74],el:[96,62],ha:[98,36]},b:{...SEATED,sh:[90,92],head:[92,76],el:[84,118],ha:[100,98]},
           props:[{t:"rect",x:70,y:144,w:50,h:8},{t:"rect",x:122,y:126,w:16,h:8}],cable:[[98,0]],
           cues:["Lock your thighs under the pad","Lean back slightly","Pull the bar down to your upper chest","Let your arms extend fully at the top"]},
 straightarm:{a:{...STAND,el:[122,44],ha:[142,26]},b:{...STAND,el:[112,86],ha:[120,112]},cable:[[170,6]],
           cues:["Keep a slight bend in the elbows; arms stay straight","Pull the bar down to your thighs","Squeeze your lats","Return slowly overhead"]},
 seatedrow:{a:{hip:[80,172],kn:[116,166],ft:[150,172],sh:[84,122],head:[86,106],el:[110,126],ha:[136,130]},
            b:{hip:[80,172],kn:[116,166],ft:[150,172],sh:[84,122],head:[86,106],el:[60,132],ha:[86,136]},
            cable:[[196,140]],ground:180,
            cues:["Sit tall with your chest up","Pull the handle to your stomach","Squeeze your shoulder blades together","Don't rock your torso"]},
 backext:{a:{hip:[100,118],kn:[72,140],ft:[46,160],sh:[116,166],head:[120,182],el:[118,150],ha:[122,156]},
          b:{hip:[100,118],kn:[72,140],ft:[46,160],sh:[142,90],head:[154,80],el:[140,104],ha:[146,108]},
          props:[{t:"rect",x:90,y:122,w:22,h:8},{t:"rect",x:98,y:130,w:6,h:54},{t:"rect",x:34,y:164,w:22,h:6},{t:"rect",x:42,y:170,w:6,h:14}],
          cues:["Pad at your hip crease","Lower with a flat back","Rise until your body is in a straight line","Don't over-arch at the top"]},
 bridge:{a:{head:[46,176],sh:[60,180],hip:[100,180],kn:[128,150],ft:[146,182],el:[76,182],ha:[92,183]},
         b:{head:[46,176],sh:[60,180],hip:[104,148],kn:[132,148],ft:[146,182],el:[76,182],ha:[92,183]},
         cues:["Feet flat, hip-width apart","Drive through your heels","Lift until shoulders, hips and knees line up","Squeeze your glutes at the top"]},
 lunge:{a:{head:[100,46],sh:[100,62],hip:[100,112],kn:[116,146],ft:[124,182],kn2:[88,148],ft2:[72,182],toe2:[84,184],el:[100,88],ha:[101,114]},
        b:{head:[100,74],sh:[100,90],hip:[100,140],kn:[132,142],ft:[132,182],kn2:[92,176],ft2:[62,180],toe2:[72,184],el:[100,116],ha:[101,142]},
        cues:["Take a long split stance","Lower your back knee toward the floor","Front knee stays over your ankle","Push up through your front heel"]},
 legpress:{a:{hip:[70,146],kn:[100,116],ft:[128,140],toe:[134,128],sh:[36,112],head:[26,98],el:[56,138],ha:[72,150]},
           b:{hip:[70,146],kn:[106,130],ft:[142,114],toe:[148,102],sh:[36,112],head:[26,98],el:[56,138],ha:[72,150]},
           props:[{t:"line",x1:24,y1:100,x2:72,y2:156},{t:"rect",x:56,y:152,w:34,h:8},{t:"rect",x:66,y:160,w:8,h:24}],plat:true,
           cues:["Back flat against the pad","Feet shoulder-width on the platform","Lower until knees are near 90°","Don't lock your knees at the top"]},
 legext:{a:{hip:[90,140],sh:[88,92],head:[90,76],el:[90,118],ha:[98,146],kn:[128,140],ft:[128,180],toe:[136,184]},
         b:{hip:[90,140],sh:[88,92],head:[90,76],el:[90,118],ha:[98,146],kn:[128,140],ft:[166,140],toe:[170,132]},
         props:[{t:"rect",x:70,y:144,w:60,h:8},{t:"rect",x:72,y:88,w:6,h:58}],
         cues:["Line your knees up with the machine's pivot","Extend your legs fully","Squeeze your quads at the top","Lower with control"]},
 legcurl:{a:{head:[36,128],sh:[52,134],hip:[102,134],kn:[140,136],ft:[178,138],toe:[182,146],el:[56,160],ha:[40,158]},
          b:{head:[36,128],sh:[52,134],hip:[102,134],kn:[140,136],ft:[148,100],toe:[156,96],el:[56,160],ha:[40,158]},
          props:[{t:"rect",x:30,y:142,w:124,h:8},{t:"rect",x:50,y:150,w:6,h:34},{t:"rect",x:130,y:150,w:6,h:34}],
          cues:["Hips pressed into the pad","Curl your heels toward your glutes","Pause at the top","Lower slowly"]},
 calf:{a:{...STAND,ft:[100,176],toe:[114,180]},b:{head:[100,34],sh:[100,50],hip:[100,98],kn:[100,135],ft:[102,166],toe:[114,180],el:[100,76],ha:[101,102]},
       props:[{t:"rect",x:96,y:180,w:40,h:6}],
       cues:["Balls of your feet on the edge","Rise up as high as you can","Pause at the top","Lower your heels below the step for a stretch"]}
};

/* exercise name -> [pattern, equipment, extra cue] */
const MAP={
 "Bench Press":["bench","bar"],"Incline Dumbbell Press":["bench","db","Set the bench to about 30°"],"Dumbbell Fly":["bench","db","Arms move in a wide arc with a slight elbow bend, not a press"],
 "Push-up":["pushup"],"Cable Crossover":["crossover"],"Chest Dip":["dip"],
 "Overhead Press":["ohp","bar"],"Dumbbell Shoulder Press":["ohp","db"],"Lateral Raise":["lateral","db"],"Rear Delt Fly":["reardelt","db"],"Face Pull":["facepull"],
 "Barbell Curl":["curl","bar"],"Dumbbell Curl":["curl","db"],"Hammer Curl":["curl","db","Palms face each other the whole time"],"Preacher Curl":["curl","bar","Upper arms rest flat on the preacher pad"],
 "Tricep Pushdown":["pushdown"],"Skull Crusher":["skull","bar"],"Overhead Tricep Extension":["ohext","db"],"Close-Grip Bench Press":["bench","bar","Hands shoulder-width; keep elbows close to your body"],
 "Wrist Curl":["wrist","db"],"Farmer's Walk":["farmer","db"],
 "Crunch":["crunch"],"Plank (sec)":["plank"],"Hanging Leg Raise":["legraise"],"Cable Crunch":["crunch",null,"Kneel facing the cable and crunch your ribs toward your hips"],
 "Deadlift":["deadlift","bar"],"Barbell Row":["row","bar"],"Seated Cable Row":["seatedrow"],"Dumbbell Row":["row","db","Support yourself with one hand and knee on a bench"],"Back Extension":["backext"],
 "Pull-up":["pullup"],"Lat Pulldown":["pulldown"],"Straight-Arm Pulldown":["straightarm"],
 "Barbell Shrug":["shrug","bar"],"Dumbbell Shrug":["shrug","db"],
 "Hip Thrust":["bridge","bar@hip","Upper back rests on a bench; bar sits across your hips"],"Glute Bridge":["bridge"],"Bulgarian Split Squat":["lunge","db","Rear foot rests on a bench behind you"],
 "Squat":["squat","bar"],"Leg Press":["legpress"],"Leg Extension":["legext"],"Lunge":["lunge","db"],"Front Squat":["squat","bar","Bar rests on the front of your shoulders, elbows high"],
 "Romanian Deadlift":["hinge","bar"],"Leg Curl":["legcurl"],"Good Morning":["goodmorning","bar"],
 "Standing Calf Raise":["calf"],"Seated Calf Raise":["calf",null,"Done seated with the pad on your knees"]
};

const SIDE_DEF=[["sh2","sh"],["hip2","hip"],["el2","el"],["ha2","ha"],["kn2","kn"],["ft2","ft"]];
function fill(p){
  const o={...p};
  for(const[k,src]of SIDE_DEF)if(!o[k])o[k]=o[src];
  if(!o.toe)o.toe=[o.ft[0]+13,o.ft[1]+2];
  if(!o.toe2)o.toe2=o.ft2===o.ft?o.toe:[o.ft2[0]+13,o.ft2[1]+2];
  return o;
}
const lerp=(a,b,k)=>{const o={};for(const key in a)o[key]=[a[key][0]+(b[key][0]-a[key][0])*k,a[key][1]+(b[key][1]-a[key][1])*k];return o};

const FG="#e3e7ee",DIM="#7e8699",EQ="#ff8d5c",PROP="#3a4152";
function L(a,b,c,w){return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`}
function draw(p,spec,eq){
  const front=spec.view==="front",dim=front?FG:DIM;let s="";
  const G=spec.ground===false?null:(spec.ground||185);
  if(G)s+=`<line x1="6" y1="${G+2}" x2="194" y2="${G+2}" stroke="${PROP}" stroke-width="3"/>`;
  (spec.props||[]).forEach(r=>{s+=r.t==="rect"?`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="2" fill="${PROP}"/>`:L([r.x1,r.y1],[r.x2,r.y2],PROP,6)});
  (spec.cable||[]).forEach((a,i)=>{s+=L(a,i?p.ha2:p.ha,"#8b93a3",1.5)});
  if(spec.plat)s+=L([p.ft[0]-6,p.ft[1]+16],[p.toe[0]+8,p.toe[1]-12],PROP,6);
  // back limbs
  s+=L(p.hip2,p.kn2,dim,8)+L(p.kn2,p.ft2,dim,8)+L(p.ft2,p.toe2,dim,6)+L(p.sh2,p.el2,dim,7)+L(p.el2,p.ha2,dim,7);
  // torso + head
  s+=`<polygon points="${[p.sh,p.sh2,p.hip2,p.hip].map(q=>q.join(",")).join(" ")}" fill="${FG}" stroke="${FG}" stroke-width="13" stroke-linejoin="round"/>`;
  s+=`<circle cx="${p.head[0]}" cy="${p.head[1]}" r="10" fill="${FG}"/>`;
  // front limbs
  s+=L(p.hip,p.kn,FG,8)+L(p.kn,p.ft,FG,8)+L(p.ft,p.toe,FG,6)+L(p.sh,p.el,FG,7)+L(p.el,p.ha,FG,7);
  // equipment
  if(eq){
    const [kind,at]=eq.split("@"),pt=p[at||"ha"],pt2=p[(at||"ha")+"2"]||pt;
    if(kind==="bar"){
      if(front&&!at)s+=L([pt[0]-16,pt[1]],[pt2[0]+16,pt2[1]],EQ,4)+`<rect x="${pt[0]-22}" y="${pt[1]-10}" width="6" height="20" rx="2" fill="${EQ}"/><rect x="${pt2[0]+16}" y="${pt2[1]-10}" width="6" height="20" rx="2" fill="${EQ}"/>`;
      else s+=`<circle cx="${pt[0]}" cy="${pt[1]}" r="13" fill="none" stroke="${EQ}" stroke-width="4"/><circle cx="${pt[0]}" cy="${pt[1]}" r="3" fill="${EQ}"/>`;
    }else if(kind==="db"){
      const d=q=>`<rect x="${q[0]-9}" y="${q[1]-4}" width="18" height="8" rx="3" fill="${EQ}"/>`;
      s+=d(pt);if(front||pt2!==pt)s+=d(pt2);
    }
  }
  return s;
}

let raf=null;
window.Demo={
  has:name=>!!MAP[name],
  info(name){const m=MAP[name];if(!m)return null;const sp=P[m[0]];return{cues:sp.cues.concat(m[2]?[m[2]]:[]),view:sp.view||"side"}},
  play(name,svg){
    this.stop();const m=MAP[name];if(!m)return;
    const spec=P[m[0]],a=fill(spec.a),b=fill(spec.b),start=performance.now();
    const loop=now=>{
      if(!svg.isConnected){raf=null;return}
      const t=((now-start)/2600)%1,k=.5-.5*Math.cos(t*2*Math.PI);
      svg.innerHTML=draw(lerp(a,b,k),spec,m[1]);
      raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
  },
  stop(){if(raf)cancelAnimationFrame(raf);raf=null},
  frame(name,k){const m=MAP[name],sp=P[m[0]];return draw(lerp(fill(sp.a),fill(sp.b),k),sp,m[1])}
};
})();
