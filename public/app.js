(function(){
"use strict";
var KEY="baseline.v2",OLD="jawTracker.v1";
var TASKS=[
 {id:"spray",t:"Saline rinse + nasal steroid spray",w:"Every day. Two weeks before it works."},
 {id:"protein",t:"Hit 145g protein",w:"Protects muscle while you lose fat."},
 {id:"water",t:"3 litres of water",w:"Dehydration makes you retain more."},
 {id:"posture",t:"Posture set — chin tucks, wall slides",w:"Head-forward posture flattens the jawline."},
 {id:"nolate",t:"Nothing within 2 hours of bed",w:"This is the morning puffiness."},
 {id:"sleep",t:"8+ hours sleep",w:"Drives both fluid retention and appetite."}];
var APPTS=[
 {id:"records",t:"Request old orthodontic records",w:"Pre-treatment X-rays and the cephalometric analysis. This answers 'is my jaw recessed' definitively."},
 {id:"ortho",t:"Airway orthodontist — CBCT + MARPE",w:"Time-sensitive. The window closes in your mid-twenties."},
 {id:"doctor",t:"Doctor — snoring, ask for a sleep test",w:"Craniofacial risk is not captured by the usual questionnaires."},
 {id:"pharmacy",t:"Pharmacy — spray, saline kit, antihistamine",w:"Phase 1 cannot start without these."},
 {id:"haircut",t:"Haircut — tighter sides, volume on top",w:"Free, immediate, changes the shape of your face."}];
var EX=[
 ["Spot hold",90,"Hold the tongue tip on the spot just behind your upper front teeth, without touching the teeth. Breathe through your nose."],
 ["Palate push-ups",60,"Suction your whole tongue flat against the roof of your mouth. Hold three seconds, release, repeat."],
 ["Clicks",60,"Suction and release the tongue to make a click, keeping the seal as wide as you can."],
 ["Lip seals",90,"Lips firmly together, teeth slightly apart, breathing through the nose the whole time."],
 ["Lateralizations",60,"Tongue tip sweeps side to side along the upper gum line, slow and controlled."],
 ["Light breathing",180,"Slow, quiet, low-volume nasal breathing. Barely disturb the air."]];
var SB=["Do you snore loudly — louder than talking, or loud enough to be heard through a closed door?",
 "Do you often feel tired, fatigued or sleepy during the day?",
 "Has anyone ever seen you stop breathing during your sleep?",
 "Do you have, or are you treated for, high blood pressure?",
 "Is your BMI over 35?","Are you over 50?",
 "Is your neck circumference over 16 inches / 40cm?","Are you male?"];
var EP=["Sitting and reading","Watching TV","Sitting inactive in a public place",
 "As a passenger in a car for an hour without a break","Lying down to rest in the afternoon",
 "Sitting and talking to someone","Sitting quietly after lunch without alcohol",
 "In a car, stopped for a few minutes in traffic"];
var LM=[["Tragion","The small notch just in front of your ear canal."],
 ["Orbitale","The lowest point of the bony rim under your eye."],
 ["Glabella","The most forward point of your forehead, between the brows."],
 ["Nasion","The deepest dip where your nose meets your forehead."],
 ["Subnasale","Where the base of your nose meets your upper lip."],
 ["Pogonion","The most forward point of your chin."],
 ["Menton","The lowest point of your chin."],
 ["Cervical point","The deepest crease where the underside of your chin meets your neck."],
 ["Neck point","A point on the front of your neck, level with your Adam's apple."],
 ["Gonion","The corner of your jaw, below and in front of your earlobe."]];
var PROTEIN_TARGET=145;
var FOODS=[
 ["Chicken breast","100g",31],["3 eggs","",18],["Greek yogurt","170g",17],["Whey scoop","",25],
 ["Cottage cheese","½ cup",14],["Tuna tin","",25],["Lean beef","100g",26],["Milk","250ml",8],
 ["Tofu","100g",12],["Edamame","100g",11]];
var CONG=["Clear","Slightly blocked","Blocked","Can't breathe through it"];
var SPRAY_DAYS=14;
var S=null;

/* ---------- diagrams ---------- */
var HEAD="M100 16 C120 18 130 36 130 56 L128 66 L122 78 L138 96 L121 102 L119 108 L127 114 L122 120 L127 126 L118 134 L125 146 L106 156 L92 164 L88 200 L44 200 L46 158 C28 150 16 122 18 82 C20 44 62 14 100 16 Z";
function mouth(tongue,extra,label){
  return '<svg viewBox="0 0 140 122" class="dia" role="img" aria-label="'+label+'">'+
  '<path d="M104 6 L99 30 L120 48 L100 54 L98 60" fill="none" stroke="var(--muted)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+
  '<path d="M96 92 L104 106 L80 116 L38 120" fill="none" stroke="var(--muted)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+
  '<path d="M38 60 Q68 52 94 62" fill="none" stroke="var(--muted)" stroke-width="3" stroke-linecap="round"/>'+
  '<path d="M38 100 Q66 108 92 86" fill="none" stroke="var(--muted)" stroke-width="3" stroke-linecap="round"/>'+
  '<path d="M38 60 L36 100" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="3 3"/>'+
  '<path d="M94 62 L100 65 L97 74 L91 71 Z" fill="var(--muted)"/>'+
  '<path d="M91 82 L97 79 L100 88 L93 89 Z" fill="var(--muted)"/>'+
  '<path d="'+tongue+'" fill="var(--accent)" fill-opacity=".25" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>'+
  (extra||'')+'</svg>';
}
var T_LOW="M41 100 Q66 106 90 86 L90 82 Q64 88 41 84 Z";
var T_SPOT="M41 100 Q66 106 90 86 L92 68 Q72 82 41 82 Z";
var T_FULL="M41 100 Q66 106 90 86 L93 64 Q66 56 40 66 Z";
var LIPS_OPEN='<path d="M100 56 Q110 62 106 70" fill="none" stroke="var(--warn)" stroke-width="3" stroke-linecap="round"/><path d="M106 80 Q110 88 99 92" fill="none" stroke="var(--warn)" stroke-width="3" stroke-linecap="round"/>';
var LIPS_SHUT='<path d="M100 56 Q114 74 99 92" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>';
var NOSE_AIR='<path d="M118 34 Q106 36 101 42" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-dasharray="4 3"/><path d="M112 30 L121 33 L116 39 Z" fill="var(--accent)"/>';
function arch(extra,label){
  return '<svg viewBox="0 0 120 100" class="dia" role="img" aria-label="'+label+'">'+
  '<path d="M30 88 C28 44 44 20 60 20 C76 20 92 44 90 88 L78 88 C80 50 70 32 60 32 C50 32 40 50 42 88 Z" fill="var(--card)" stroke="var(--muted)" stroke-width="2" stroke-linejoin="round"/>'+
  (extra||'')+'</svg>';
}
function EXDIA(i){
  switch(i){
    case 0: return mouth(T_SPOT,'<circle cx="92" cy="68" r="7" fill="none" stroke="var(--accent)" stroke-width="2"/>'+LIPS_SHUT,"Tongue tip held on the spot behind the upper front teeth");
    case 1: return mouth(T_FULL,'<path d="M52 60 L52 50 M68 57 L68 47 M84 58 L84 48" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round"/>'+LIPS_SHUT,"Whole tongue suctioned flat against the palate");
    case 2: return mouth(T_FULL,'<text x="46" y="34" font-size="14" fill="var(--accent)" font-family="monospace">click</text>'+LIPS_SHUT,"Tongue suctions then releases to make a click");
    case 3: return mouth(T_LOW,LIPS_SHUT+'<path d="M92 71 L96 79" stroke="var(--accent)" stroke-width="2" stroke-dasharray="3 2"/>',"Lips sealed with the teeth slightly apart");
    case 4: return arch('<path d="M46 40 Q60 30 74 40" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M70 34 L77 41 L69 45 Z" fill="var(--accent)"/><path d="M50 34 L43 41 L51 45 Z" fill="var(--accent)"/>',"Tongue tip sweeping side to side along the upper gum line");
    case 5: return mouth(T_FULL,NOSE_AIR+LIPS_SHUT,"Slow quiet nasal breathing with the tongue on the palate");
  }
  return "";
}
function postureDia(){
  return '<div class="diarow"><div>'+mouth(T_LOW,LIPS_OPEN,"Mouth open with the tongue resting low")+'<span class="diacap bad">mouth open · tongue low</span></div>'+
  '<div>'+mouth(T_FULL,LIPS_SHUT,"Lips sealed with the tongue on the palate")+'<span class="diacap good">sealed · tongue up</span></div></div>';
}
var IMG_TILT="img/head-tilt.jpg";
var IMG_POSTURE="img/posture.jpg";
function tiltDia(){
  return '<figure class="photofig"><img src="'+IMG_TILT+'" alt="Two side profiles: on the left the head is level, on the right the chin is raised."/>'+
  '<figcaption><span class="diacap good">head level · correct</span><span class="diacap bad">chin up · wrong</span></figcaption></figure>';
}
function postureImg(){
  return '<figure class="photofig"><img src="'+IMG_POSTURE+'" alt="Two side views: on the left the head juts forward of the shoulders, on the right the ear is stacked over the shoulder."/>'+
  '<figcaption><span class="diacap bad">head forward · wrong</span><span class="diacap good">ear over shoulder · correct</span></figcaption></figure>';
}
function anatomyDia(){
  return '<svg viewBox="0 0 300 215" class="dia" role="img" aria-label="Profile showing the hyoid bone and the chin-to-neck angle">'+
  '<path d="'+HEAD+'" fill="var(--card)" stroke="var(--muted)" stroke-width="2.5" stroke-linejoin="round"/>'+
  '<path d="M92 164 L125 146 M92 164 L88 200" stroke="var(--accent)" stroke-width="2.5"/>'+
  '<path d="M115 152 A28 28 0 0 1 90 192" fill="none" stroke="var(--accent)" stroke-width="1.6"/>'+
  '<circle cx="99" cy="176" r="6" fill="var(--warn)"/>'+
  '<path d="M168 176 L108 176" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3"/>'+
  '<text x="176" y="172" font-size="12" fill="var(--warn)" font-family="var(--sans)">hyoid bone</text>'+
  '<text x="176" y="188" font-size="11" fill="var(--muted)" font-family="var(--sans)">inherited · cannot move</text>'+
  '<path d="M168 128 L128 148" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3"/>'+
  '<text x="176" y="124" font-size="12" fill="var(--accent)" font-family="var(--sans)">chin-to-neck angle</text>'+
  '<text x="176" y="140" font-size="11" fill="var(--muted)" font-family="var(--sans)">90–105° reads sharp</text>'+
  '</svg>';
}
function landmarkDia(){
  var P=[[74,100],[110,74],[129,52],[124,70],[120,101],[124,142],[119,151],[94,162],[89,186],[80,142]];
  var s='<svg viewBox="0 0 260 215" class="dia" role="img" aria-label="Profile with the ten measurement landmarks numbered">'+
  '<path d="'+HEAD+'" fill="var(--card)" stroke="var(--muted)" stroke-width="2.5" stroke-linejoin="round"/>';
  P.forEach(function(p,i){
    s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6" fill="var(--accent)"/>'+
    '<text x="'+p[0]+'" y="'+(p[1]+3.5)+'" font-size="9" fill="var(--onacc)" font-family="monospace" text-anchor="middle">'+(i+1)+'</text>';
  });
  s+='<text x="160" y="30" font-size="11" fill="var(--muted)" font-family="var(--sans)">roughly where each</text>'+
     '<text x="160" y="46" font-size="11" fill="var(--muted)" font-family="var(--sans)">point sits</text></svg>';
  return s;
}
function ringSvg(pct,center){
  var r=38,c=2*Math.PI*r;
  return '<svg viewBox="0 0 96 96" role="img" aria-label="'+Math.round(pct*100)+' percent of today\'s tasks done">'+
  '<circle cx="48" cy="48" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="8"/>'+
  '<circle cx="48" cy="48" r="'+r+'" fill="none" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" '+
  'stroke-dasharray="'+(c*pct).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 48 48)"/>'+
  '<text x="48" y="54" text-anchor="middle" font-size="22" font-family="monospace" fill="var(--ink)">'+center+'</text></svg>';
}

/* The icon and web-app meta tags are real tags in index.html now, so nothing
   needs injecting here — just point the brand mark at the same file. */
(function(){
  var m=document.getElementById("brandMark");
  if(m)m.src="icons/icon-192.png";
  if("serviceWorker" in navigator){
    window.addEventListener("load",function(){
      navigator.serviceWorker.register("/sw.js")["catch"](function(){});
    });
  }
})();

function td(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function pd(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2]);}
function db(a,b){return Math.round((pd(b)-pd(a))/86400000);}
function fm(s){return pd(s).toLocaleDateString(undefined,{month:"short",day:"numeric"});}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function msg(id,t){var e=document.getElementById(id);if(e){e.textContent=t;if(t)setTimeout(function(){if(e.textContent===t)e.textContent="";},4000);}}
function cv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}

function load(){
  try{var r=localStorage.getItem(KEY);if(r)S=JSON.parse(r);}catch(e){}
  if(!S){try{var o=localStorage.getItem(OLD);if(o){var v1=JSON.parse(o);S={start:v1.start,days:{},weights:v1.weights||[],photos:v1.photos||[],measures:v1.measures||[],appts:v1.appts||{}};
    for(var k in v1.days){var d=v1.days[k];d.pcFix=d.lips||0;d.pcOk=0;delete d.lips;S.days[k]=d;}}}catch(e2){}}
  if(!S||typeof S!=="object")S={};
  if(!S.start)S.start=td();
  S.days=S.days||{};S.weights=S.weights||[];S.photos=S.photos||[];S.measures=S.measures||[];
  S.cp=S.cp||[];S.sessions=S.sessions||[];S.appts=S.appts||{};S.screen=S.screen||{};
  if(typeof S.sleepClear!=="boolean")S.sleepClear=false;
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true;}catch(e){msg("ioMsg","Storage is full. Export a backup, then remove some photos.");return false;}}
function day(k){k=k||td();if(!S.days[k])S.days[k]={pcFix:0,pcOk:0};var d=S.days[k];
  if(d.pcFix==null)d.pcFix=0;if(d.pcOk==null)d.pcOk=0;
  if(d.prot==null)d.prot=0;if(!d.protLog)d.protLog=[];
  return d;}

/* Consecutive days the spray was actually taken, counting back from today.
   Today not being ticked yet does not break the run. */
function sprayStreak(){
  var n=0,dt=new Date();
  for(var i=0;i<400;i++){
    var k=td(dt),r=S.days[k];
    if(i===0&&(!r||!r.spray)){dt.setDate(dt.getDate()-1);continue;}
    if(r&&r.spray)n++;else break;
    dt.setDate(dt.getDate()-1);
  }
  return n;
}
function dc(d){var n=0;for(var i=0;i<TASKS.length;i++)if(d[TASKS[i].id])n++;return n;}
function wk(){return Math.floor(db(S.start,td())/7)+1;}
function streak(){var n=0,d=new Date();for(var i=0;i<400;i++){var k=td(d),r=S.days[k];
  if(i===0&&(!r||dc(r)<4)){d.setDate(d.getDate()-1);continue;}
  if(r&&dc(r)>=4)n++;else break;d.setDate(d.getDate()-1);}return n;}
function avg7(){if(!S.weights.length)return null;var l=S.weights.slice(-7),s=0;for(var i=0;i<l.length;i++)s+=l[i].w;return s/l.length;}
function cpBest(){if(!S.cp.length)return null;var m=0;for(var i=0;i<S.cp.length;i++)if(S.cp[i].s>m)m=S.cp[i].s;return m;}
function screened(){return S.screen.sb!=null&&S.screen.ep!=null;}
function phase(){
  if(!screened()||!S.photos.length)return["Phase 0","Screen & baseline"];
  var w=wk();
  if(w<=4)return["Phase 1","Open the nose"];
  if(w<=12)return["Phase 2","Daytime lip seal"];
  return["Phase 4","Review & escalate"];
}

var VIEWS=["today","train","progress","photos","plan"];
function show(v){
  for(var i=0;i<VIEWS.length;i++)document.getElementById("v-"+VIEWS[i]).classList.toggle("hide",VIEWS[i]!==v);
  var b=document.querySelectorAll("nav button");
  for(var j=0;j<b.length;j++)b[j].setAttribute("aria-selected",String(b[j].dataset.v===v));
  if(v==="progress")charts();
  if(v==="photos")gallery();
  window.scrollTo(0,0);
}
document.querySelector("nav").addEventListener("click",function(e){var b=e.target.closest("button[data-v]");if(b)show(b.dataset.v);});
function stat(k,v,n){var d=el("div","stat");d.appendChild(el("span","lbl",k));d.appendChild(el("span","v",v));if(n)d.appendChild(el("span","n",n));return d;}

function renderToday(){
  var d=day(),w=wk(),n=db(S.start,td());
  document.getElementById("dayN").textContent="Day "+(n+1);
  var ph=phase();
  document.getElementById("phaseLine").textContent=ph[0]+" · "+ph[1];

  document.getElementById("ringBox").innerHTML=ringSvg(dc(d)/TASKS.length,dc(d)+"/6");
  var RM=document.getElementById("ringMeta");RM.innerHTML="";
  RM.appendChild(el("span","lbl","Today"));
  RM.appendChild(el("span","big",streak()+" day streak"));
  RM.appendChild(el("span","sub",dc(d)>=4?"Counts toward the streak.":"Four of six tasks makes the day count."));
  var TL=document.getElementById("tl");TL.innerHTML="";
  for(var i=1;i<=12;i++){var b=document.createElement("i");
    if(i<w)b.className="on";else if(i===w)b.className="now";TL.appendChild(b);}
  document.getElementById("postureDia").innerHTML=postureDia();
  document.getElementById("postureImg").innerHTML=postureImg();
  renderSpray(d);
  renderProtein(d);

  var H=document.getElementById("stats");H.innerHTML="";
  H.appendChild(stat("Tasks",dc(d)+"/6","today"));
  H.appendChild(stat("Streak",String(streak()),"days"));
  var a=avg7();H.appendChild(stat("Weight",a?a.toFixed(1):"—","7-day avg"));
  var lost=(S.weights.length&&a)?(S.weights[0].w-a):0;
  H.appendChild(stat("Change",(lost>0?"-":"")+Math.abs(lost).toFixed(1),"lb"));

  var A=document.getElementById("alerts");A.innerHTML="";
  function al(l,t){var x=el("div","alert");x.appendChild(el("span","lbl",l));x.appendChild(el("p","sub",t));A.appendChild(x);}
  if(!screened())al("Before anything else","Take the sleep screening on the Plan tab. It is eight yes/no questions plus a sleepiness scale, and it gates the night protocol.");
  var lp=S.photos.length?S.photos[S.photos.length-1].d:null;
  if(!lp)al("Photo day","Shoot your baseline: side profile at 90°, head level, lips closed, side window light. You will want this later.");
  else if(db(lp,td())>=28)al("Photo due","It has been "+db(lp,td())+" days. Same spot, same light.");
  var lw=S.weights.length?S.weights[S.weights.length-1].d:null;
  if(lw!==td())al("Not weighed today","Log it below. One reading means nothing alone — the average needs the data.");

  var F=document.getElementById("focus"),t,b;
  if(w<=1){t="This week";b="Phase 1 only. Get the spray routine locked before you worry about lip seal — you cannot keep your lips closed if you cannot breathe through your nose.";}
  else if(w===2){t="Week 2 checkpoint";b="Your nose should be noticeably clearer by now, and morning puffiness down. If the spray has done nothing and you have genuinely used it daily, check your technique — aim outward toward your ear.";}
  else if(w===3){t="Week 3";b="Last week of food tracking. You have learned what 2,200 looks like; after this, estimate. Start the posture check-ins in earnest.";}
  else if(w<=5){t="Weeks 4–5";b="Nothing to change. Keep the streak. This is the stretch where people quit because nothing visible has happened yet — that is expected, face fat goes last.";}
  else if(w===6){t="Week 6 checkpoint";b="Roughly 5 lb down if the deficit is right, and your posture ratio should be tilting toward 'already correct'. If neither is true, the plan is not being followed rather than not working.";}
  else if(w<=11){t="Weeks 7–11";b="Hold the line. Take the monthly photo. Do not evaluate your face in the mirror daily — you will not see change day to day and you will quit something that is working.";}
  else if(w===12){t="Week 12 — review";b="Compare your baseline and week-12 photos side by side in the same light. That is the honest verdict. Re-run the measurement and check whether the airway appointments actually got booked.";}
  else{t="Past week 12";b="The block is done. Review the photos, then decide whether to run another or move to maintenance. If the airway appointments are still unbooked, that is the outstanding item.";}
  F.innerHTML="";F.appendChild(el("span","lbl acc",t));F.appendChild(el("p","sub",b));

  document.getElementById("nFix").textContent=d.pcFix;
  document.getElementById("nOk").textContent=d.pcOk;
  var tot=d.pcFix+d.pcOk;
  document.getElementById("ratioLine").textContent=tot?(Math.round(d.pcOk/tot*100)+"% already correct, from "+tot+" check-ins today."):"No check-ins yet today.";

  var cb=cpBest();
  document.getElementById("cpBest").textContent=cb?cb.toFixed(1)+"s":"—";
  document.getElementById("cpNote").textContent=S.cp.length?("best of "+S.cp.length+" tests · expect ~1–2s gain a week"):"no tests yet · expect ~1–2s gain a week";

  var T=document.getElementById("tasks");T.innerHTML="";
  TASKS.forEach(function(x){
    var bt=el("button","task");bt.dataset.done=d[x.id]?"1":"0";
    bt.appendChild(el("span","box",d[x.id]?"✓":""));
    var wr=el("span","t");wr.appendChild(el("span",null,x.t));wr.appendChild(el("span","why",x.w));
    bt.appendChild(wr);
    bt.addEventListener("click",function(){d[x.id]=!d[x.id];save();renderToday();});
    T.appendChild(bt);
  });
}
document.getElementById("bFix").addEventListener("click",function(){var d=day();d.pcFix++;save();renderToday();});
document.getElementById("bOk").addEventListener("click",function(){var d=day();d.pcOk++;save();renderToday();});

/* control pause */
var cpT=null,cpS=0;
document.getElementById("cpStart").addEventListener("click",function(){document.getElementById("cpPanel").classList.remove("hide");});
document.getElementById("cpCancel").addEventListener("click",function(){stopCP();document.getElementById("cpPanel").classList.add("hide");});
document.getElementById("cpGo").addEventListener("click",function(){
  cpS=Date.now();document.getElementById("cpGo").disabled=true;document.getElementById("cpStop").disabled=false;
  cpT=setInterval(function(){document.getElementById("cpT").textContent=((Date.now()-cpS)/1000).toFixed(1);},100);
});
document.getElementById("cpStop").addEventListener("click",function(){
  var s=(Date.now()-cpS)/1000;stopCP();
  S.cp.push({d:td(),s:+s.toFixed(1)});save();
  document.getElementById("cpPanel").classList.add("hide");renderToday();
});
function stopCP(){if(cpT)clearInterval(cpT);cpT=null;document.getElementById("cpGo").disabled=false;document.getElementById("cpStop").disabled=true;document.getElementById("cpT").textContent="0.0";}

/* session */
var sIdx=0,sLeft=0,sTick=null,sPaused=false;
function renderExList(){
  var L=document.getElementById("sList");L.innerHTML="";
  L.appendChild(el("span","lbl acc","The six exercises"));
  EX.forEach(function(e,i){
    var row=el("div","diarow");row.style.gridTemplateColumns="88px 1fr";row.style.alignItems="center";
    var d=document.createElement("div");d.innerHTML=EXDIA(i);row.appendChild(d);
    var t=el("div");t.appendChild(el("h3",null,e[0]));
    t.appendChild(el("span","lbl",e[1]+" seconds"));
    t.appendChild(el("p","sub",e[2]));
    row.appendChild(t);L.appendChild(row);
  });
  document.getElementById("sCount").textContent=S.sessions.length?(S.sessions.length+" sessions completed"):"none yet";
}
document.getElementById("sStart").addEventListener("click",function(){sIdx=0;document.getElementById("sRun").classList.remove("hide");startEx();});
function startEx(){
  if(sIdx>=EX.length){endSession(true);return;}
  sLeft=EX[sIdx][1];sPaused=false;
  document.getElementById("sStep").textContent="Exercise "+(sIdx+1)+" of "+EX.length;
  document.getElementById("sName").textContent=EX[sIdx][0];
  document.getElementById("sDia").innerHTML=EXDIA(sIdx);
  document.getElementById("sDesc").textContent=EX[sIdx][2];
  document.getElementById("sPause").textContent="Pause";
  tickEx();
  if(sTick)clearInterval(sTick);
  sTick=setInterval(function(){if(sPaused)return;sLeft--;tickEx();if(sLeft<=0){sIdx++;startEx();}},1000);
}
function tickEx(){
  var m=Math.floor(sLeft/60),s=sLeft%60;
  document.getElementById("sT").textContent=m+":"+String(s).padStart(2,"0");
  document.getElementById("sBar").style.width=(100*(1-sLeft/EX[sIdx][1]))+"%";
}
document.getElementById("sPause").addEventListener("click",function(){sPaused=!sPaused;this.textContent=sPaused?"Resume":"Pause";});
document.getElementById("sSkip").addEventListener("click",function(){sIdx++;startEx();});
document.getElementById("sQuit").addEventListener("click",function(){endSession(false);});
function endSession(done){
  if(sTick)clearInterval(sTick);sTick=null;
  document.getElementById("sRun").classList.add("hide");
  if(done){S.sessions.push({d:td()});save();}
  renderExList();
}

/* weight */
document.getElementById("wSave").addEventListener("click",function(){
  var v=parseFloat(document.getElementById("wIn").value);
  if(!isFinite(v)||v<60||v>500){msg("wMsg","Enter a weight in pounds.");return;}
  var k=td(),f=false;
  for(var i=0;i<S.weights.length;i++)if(S.weights[i].d===k){S.weights[i].w=v;f=true;}
  if(!f)S.weights.push({d:k,w:v});
  S.weights.sort(function(a,b){return a.d<b.d?-1:1;});
  save();document.getElementById("wIn").value="";msg("wMsg","Logged.");renderToday();
});

/* charts */
function fit(c,h){var r=Math.min(window.devicePixelRatio||1,2),w=c.clientWidth||480;
  c.width=Math.round(w*r);c.height=Math.round(h*r);var x=c.getContext("2d");x.setTransform(r,0,0,r,0,0);return{x:x,w:w,h:h};}
function noData(g,t){g.x.fillStyle=cv("--muted");g.x.font="12px sans-serif";g.x.fillText(t,10,g.h/2);}
/* ---------- spray streak + congestion ---------- */
function renderSpray(d){
  var n=sprayStreak();
  document.getElementById("sprayN").textContent=n;
  document.getElementById("sprayOf").textContent=n>=SPRAY_DAYS?"days straight":"of "+SPRAY_DAYS+" needed";
  document.getElementById("sprayBar").style.width=Math.min(100,n/SPRAY_DAYS*100)+"%";
  var m=document.getElementById("sprayMsg");
  if(n===0)m.textContent="A nasal steroid needs about two weeks of unbroken daily use before it does anything. The count restarts whenever you miss a day.";
  else if(n<SPRAY_DAYS)m.textContent=(SPRAY_DAYS-n)+" more days before you can judge whether it works. Miss one and this resets.";
  else m.textContent="You have given it a fair trial. If your nose is still blocked, that is an ENT question rather than an allergy one.";

  var O=document.getElementById("congOpts");O.innerHTML="";
  CONG.forEach(function(label,i){
    var b=el("button","opt",String(i));
    b.title=label;b.setAttribute("aria-label",label);
    b.dataset.on=(d.cong===i)?"1":"0";
    b.addEventListener("click",function(){d.cong=(d.cong===i)?null:i;save();renderToday();});
    O.appendChild(b);
  });
  var cap=el("span","sub",d.cong!=null?CONG[d.cong]:"0 clear · 3 fully blocked");
  O.appendChild(cap);
}

/* ---------- protein ---------- */
function renderProtein(d){
  document.getElementById("protN").textContent=d.prot;
  document.getElementById("protBar").style.width=Math.min(100,d.prot/PROTEIN_TARGET*100)+"%";
  document.getElementById("protUndo").disabled=!d.protLog.length;
  var Q=document.getElementById("protQuick");
  if(!Q.childElementCount){
    FOODS.forEach(function(f){
      var b=el("button");
      b.appendChild(el("span",null,f[0]+(f[1]?" · "+f[1]:"")));
      var g=document.createElement("b");g.textContent=f[2]+"g";b.appendChild(g);
      b.addEventListener("click",function(){addProtein(f[2]);});
      Q.appendChild(b);
    });
  }
}
function addProtein(g){
  if(!isFinite(g)||g<=0)return;
  var d=day();
  d.prot+=g;d.protLog.push(g);
  if(d.prot>=PROTEIN_TARGET)d.protein=true;
  save();renderToday();
}
document.getElementById("protAdd").addEventListener("click",function(){
  var v=parseInt(document.getElementById("protIn").value,10);
  if(!isFinite(v)||v<=0||v>300){msg("protMsg","Enter grams of protein.");return;}
  document.getElementById("protIn").value="";addProtein(v);
});
document.getElementById("protUndo").addEventListener("click",function(){
  var d=day();
  if(!d.protLog.length)return;
  d.prot=Math.max(0,d.prot-d.protLog.pop());
  if(d.prot<PROTEIN_TARGET)d.protein=false;
  save();renderToday();
});

function charts(){
  var P=document.getElementById("pStats");P.innerHTML="";
  var a=avg7(),f=S.weights.length?S.weights[0].w:null;
  P.appendChild(stat("Now",a?a.toFixed(1):"—","7-day"));
  P.appendChild(stat("Start",f?f.toFixed(1):"—","lb"));
  P.appendChild(stat("Target","149","lb"));
  var dn=0;for(var k in S.days)if(dc(S.days[k])>=4)dn++;
  P.appendChild(stat("Days",String(dn),"completed"));

  var g=fit(document.getElementById("wChart"),200);g.x.clearRect(0,0,g.w,g.h);
  if(S.weights.length<2)noData(g,"Log at least two weigh-ins to see a trend.");
  else{
    var pad=32,ws=S.weights.map(function(p){return p.w;}),n=S.weights.length;
    var lo=Math.min.apply(null,ws.concat([149]))-1.5,hi=Math.max.apply(null,ws)+1.5;
    var X=function(i){return pad+(g.w-pad-10)*(n===1?0:i/(n-1));},Y=function(v){return 10+(g.h-34)*(1-(v-lo)/(hi-lo));};
    g.x.strokeStyle=cv("--line");g.x.lineWidth=1;
    for(var t=0;t<=3;t++){var yy=10+(g.h-34)*t/3;g.x.beginPath();g.x.moveTo(pad,yy);g.x.lineTo(g.w-10,yy);g.x.stroke();}
    g.x.setLineDash([4,4]);g.x.strokeStyle=cv("--muted");g.x.beginPath();g.x.moveTo(pad,Y(149));g.x.lineTo(g.w-10,Y(149));g.x.stroke();g.x.setLineDash([]);
    g.x.fillStyle=cv("--muted");g.x.font="10px "+cv("--mono");
    g.x.fillText(hi.toFixed(0),3,Y(hi)+4);g.x.fillText(lo.toFixed(0),3,Y(lo)+4);
    g.x.fillStyle=cv("--accent");g.x.globalAlpha=.3;
    for(var i=0;i<n;i++){g.x.beginPath();g.x.arc(X(i),Y(S.weights[i].w),2.2,0,6.284);g.x.fill();}
    g.x.globalAlpha=1;g.x.strokeStyle=cv("--accent");g.x.lineWidth=2;g.x.beginPath();
    for(var j=0;j<n;j++){var s=0,c2=0;for(var q=Math.max(0,j-6);q<=j;q++){s+=S.weights[q].w;c2++;}
      var yv=Y(s/c2);if(j===0)g.x.moveTo(X(j),yv);else g.x.lineTo(X(j),yv);}
    g.x.stroke();
  }
  bars("rChart",150,ratioSeries(),"%","Log posture check-ins to see the ratio.",100);
  bars("cChart",150,S.cp.map(function(p){return{d:p.d,v:p.s};}),"s","No control pause tests yet.",0);
  var cong=[];Object.keys(S.days).sort().forEach(function(k){
    if(S.days[k].cong!=null)cong.push({d:k,v:S.days[k].cong});});
  bars("nChart",150,cong,"","Rate your nose on the Today tab to see this.",3);
  heat();
}
function ratioSeries(){
  var out=[],ks=Object.keys(S.days).sort();
  ks.forEach(function(k){var d=S.days[k],t=(d.pcFix||0)+(d.pcOk||0);if(t>=3)out.push({d:k,v:Math.round((d.pcOk||0)/t*100)});});
  return out;
}
function bars(id,h,series,unit,emptyMsg,fixedMax){
  var g=fit(document.getElementById(id),h);g.x.clearRect(0,0,g.w,g.h);
  if(!series.length){noData(g,emptyMsg);return;}
  var vals=series.map(function(p){return p.v;});
  var max=fixedMax||Math.max.apply(null,vals)*1.15,pad=28,n=series.length;
  var bw=Math.max(3,Math.min(22,(g.w-pad-10)/n-3));
  g.x.fillStyle=cv("--accent");
  series.forEach(function(p,i){
    var x=pad+(g.w-pad-10)*(n===1?0:i/(n-1)),hh=(g.h-28)*(p.v/max);
    g.x.globalAlpha=.85;g.x.fillRect(x-bw/2,g.h-18-hh,bw,hh);
  });
  g.x.globalAlpha=1;g.x.fillStyle=cv("--muted");g.x.font="10px "+cv("--mono");
  g.x.fillText(Math.round(max)+unit,3,14);
  g.x.fillText(fm(series[0].d),pad-8,g.h-4);
  var lastLbl=series[n-1].v+unit+" latest";
  g.x.fillText(lastLbl,g.w-10-g.x.measureText(lastLbl).width,g.h-4);
}
function heat(){
  var g=fit(document.getElementById("hChart"),110);g.x.clearRect(0,0,g.w,g.h);
  var days=56,cols=28,cw=(g.w-4)/cols,rh=(g.h-20)/2,d=new Date();
  d.setDate(d.getDate()-(days-1));
  for(var i=0;i<days;i++){
    var k=td(d),r=S.days[k],n=r?dc(r):0,col=i%cols,row=Math.floor(i/cols);
    g.x.fillStyle=n>=4?cv("--accent"):cv("--line");
    g.x.globalAlpha=n>=4?Math.min(1,.45+n/12):.55;
    g.x.fillRect(2+col*cw,row*rh,Math.max(2,cw-3),Math.max(2,rh-4));
    d.setDate(d.getDate()+1);
  }
  g.x.globalAlpha=1;g.x.fillStyle=cv("--muted");g.x.font="10px "+cv("--mono");
  g.x.fillText("last 8 weeks",2,g.h-3);
}
window.addEventListener("resize",function(){if(!document.getElementById("v-progress").classList.contains("hide"))charts();});

/* photos */
function shrink(f,mw,q,cb){var r=new FileReader();r.onload=function(e){var im=new Image();
  im.onload=function(){var w=Math.min(mw,im.width),h=Math.round(w*im.height/im.width);
    var c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);cb(c.toDataURL("image/jpeg",q));};
  im.onerror=function(){cb(null);};im.src=e.target.result;};r.readAsDataURL(f);}
document.getElementById("pIn").addEventListener("change",function(e){
  var f=e.target.files&&e.target.files[0];if(!f)return;
  shrink(f,620,.72,function(u){if(!u){msg("pMsg","Could not read that image.");return;}
    S.photos.push({d:td(),url:u});S.photos.sort(function(a,b){return a.d<b.d?-1:1;});
    if(save())msg("pMsg","Saved.");gallery();renderToday();});
  e.target.value="";
});
/* ---------- camera with alignment ghost ---------- */
var camStream=null;
function camHintText(){
  return S.photos.length
    ? "Line your head up with the faded previous photo before you shoot. Matching the tilt is what makes month-to-month comparable."
    : "No previous photo to line up against yet — this one becomes the reference. Head level, lips closed, side window light.";
}
document.getElementById("camOpen").addEventListener("click",function(){
  var panel=document.getElementById("camPanel");
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    msg("pMsg","No camera access here — use Choose file.");return;
  }
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280}},audio:false})
   .then(function(st){
     camStream=st;
     var v=document.getElementById("cam");
     v.srcObject=st;v.play();
     var g=document.getElementById("camGhost");
     if(S.photos.length){g.src=S.photos[S.photos.length-1].url;g.style.display="";}
     else g.style.display="none";
     document.getElementById("camHint").textContent=camHintText();
     panel.classList.remove("hide");
   })
   .catch(function(){msg("pMsg","Camera blocked — allow access, or use Choose file.");});
});
document.getElementById("ghostOp").addEventListener("input",function(){
  document.getElementById("camGhost").style.opacity=this.value/100;
});
function camStop(){
  if(camStream){camStream.getTracks().forEach(function(t){t.stop();});camStream=null;}
  var v=document.getElementById("cam");v.srcObject=null;
  document.getElementById("camPanel").classList.add("hide");
}
document.getElementById("camClose").addEventListener("click",camStop);
document.getElementById("camShot").addEventListener("click",function(){
  var v=document.getElementById("cam");
  if(!v.videoWidth){msg("pMsg","Camera not ready yet.");return;}
  // Crop the frame to the 3:4 window actually shown, so what you saw is what you get.
  var vw=v.videoWidth,vh=v.videoHeight,want=3/4,have=vw/vh,sx=0,sy=0,sw=vw,sh=vh;
  if(have>want){sw=Math.round(vh*want);sx=Math.round((vw-sw)/2);}
  else{sh=Math.round(vw/want);sy=Math.round((vh-sh)/2);}
  var outW=620,outH=Math.round(outW/want);
  var c=document.createElement("canvas");c.width=outW;c.height=outH;
  c.getContext("2d").drawImage(v,sx,sy,sw,sh,0,0,outW,outH);
  S.photos.push({d:td(),url:c.toDataURL("image/jpeg",.72)});
  S.photos.sort(function(a,b){return a.d<b.d?-1:1;});
  if(save())msg("pMsg","Captured.");
  camStop();gallery();renderToday();
});

var sel=[];
function gallery(){
  var G=document.getElementById("gallery");G.innerHTML="";
  document.getElementById("gEmpty").classList.toggle("hide",S.photos.length>0);
  S.photos.forEach(function(p,i){
    var w=Math.floor(db(S.start,p.d)/7)+1;
    var d=el("div","shot");d.dataset.sel=sel.indexOf(i)>=0?"1":"0";
    var im=document.createElement("img");im.src=p.url;im.alt="Profile photo from week "+w+", "+fm(p.d);
    d.appendChild(im);d.appendChild(el("div","cap","wk "+w+" · "+fm(p.d)));
    d.addEventListener("click",function(){
      var at=sel.indexOf(i);
      if(at>=0)sel.splice(at,1);else{sel.push(i);if(sel.length>2)sel.shift();}
      gallery();
    });
    G.appendChild(d);
  });
  var C=document.getElementById("cmpBox");C.innerHTML="";
  if(sel.length===2){
    var box=el("div","cmp");
    sel.slice().sort(function(a,b){return a-b;}).forEach(function(i){
      var p=S.photos[i],fg=document.createElement("figure");
      var im=document.createElement("img");im.src=p.url;im.alt="Comparison photo from "+fm(p.d);
      fg.appendChild(im);fg.appendChild(el("figcaption",null,"wk "+(Math.floor(db(S.start,p.d)/7)+1)+" · "+fm(p.d)));
      box.appendChild(fg);
    });
    C.appendChild(box);
    var rm=el("button","ghost","Clear comparison");
    rm.addEventListener("click",function(){sel=[];gallery();});
    C.appendChild(rm);
  }
}

/* measure */
var img=null,pts=[],dpr=Math.min(window.devicePixelRatio||1,2),lastM=null;
var an=document.getElementById("an"),ax=an.getContext("2d");
document.getElementById("mIn").addEventListener("change",function(e){
  var f=e.target.files&&e.target.files[0];if(!f)return;
  var r=new FileReader();r.onload=function(ev){var im=new Image();im.onload=function(){img=im;pts=[];mLayout();};im.src=ev.target.result;};
  r.readAsDataURL(f);e.target.value="";
});
function mLayout(){
  if(!img)return;var host=an.parentElement,w=Math.min(host.clientWidth-2,480),h=Math.round(w*img.height/img.width);
  if(h>520){h=520;w=Math.round(h*img.width/img.height);}
  an.style.width=w+"px";an.style.height=h+"px";an.width=Math.round(w*dpr);an.height=Math.round(h*dpr);
  an.hidden=false;document.getElementById("mEmpty").classList.add("hide");mDraw();
}
function mDraw(){
  ax.setTransform(dpr,0,0,dpr,0,0);var w=an.width/dpr,h=an.height/dpr;
  ax.clearRect(0,0,w,h);ax.drawImage(img,0,0,w,h);
  var a=cv("--accent");
  pts.forEach(function(p,i){var x=p.x*w,y=p.y*h;
    ax.beginPath();ax.arc(x,y,5,0,6.284);ax.fillStyle=a;ax.fill();
    ax.lineWidth=1.5;ax.strokeStyle="#fff";ax.stroke();
    ax.font="600 11px sans-serif";ax.lineWidth=3;ax.strokeStyle="rgba(0,0,0,.7)";
    ax.strokeText(String(i+1),x+8,y-6);ax.fillStyle="#fff";ax.fillText(String(i+1),x+8,y-6);});
  var P=document.getElementById("mPrompt");
  document.getElementById("mUndo").disabled=!pts.length;document.getElementById("mReset").disabled=!pts.length;
  if(pts.length<LM.length){
    P.hidden=false;P.innerHTML="";
    P.appendChild(el("span","lbl acc","Point "+(pts.length+1)+" of "+LM.length));
    P.appendChild(el("strong",null,LM[pts.length][0]));
    P.appendChild(el("p","sub",LM[pts.length][1]));
    document.getElementById("mResults").classList.add("hide");
  }else{P.hidden=true;mCompute();}
}
function mTap(cx,cy){
  if(!img||pts.length>=LM.length)return;
  var r=an.getBoundingClientRect();
  pts.push({x:(cx-r.left)/r.width,y:(cy-r.top)/r.height});mDraw();
}
if(window.PointerEvent){
  an.addEventListener("pointerup",function(e){e.preventDefault();mTap(e.clientX,e.clientY);});
}else{
  an.addEventListener("touchend",function(e){
    if(e.changedTouches&&e.changedTouches.length){e.preventDefault();
      mTap(e.changedTouches[0].clientX,e.changedTouches[0].clientY);}},{passive:false});
  an.addEventListener("click",function(e){mTap(e.clientX,e.clientY);});
}
document.getElementById("mUndo").addEventListener("click",function(){pts.pop();mDraw();});
document.getElementById("mReset").addEventListener("click",function(){pts=[];mDraw();});
function mp(i){var w=an.width/dpr,h=an.height/dpr;return{x:pts[i].x*w,y:pts[i].y*h};}
function ang(A,B,C){var v1={x:A.x-B.x,y:A.y-B.y},v2={x:C.x-B.x,y:C.y-B.y};
  return Math.atan2(Math.abs(v1.x*v2.y-v1.y*v2.x),v1.x*v2.x+v1.y*v2.y)*180/Math.PI;}
function la(A,B){return Math.atan2(B.y-A.y,B.x-A.x)*180/Math.PI;}
function mrow(l,v,u,lo,hi){var tr=document.createElement("tr"),ok=v>=lo&&v<=hi;
  tr.innerHTML="<td>"+l+"</td><td class='val'>"+v.toFixed(1)+u+"</td><td class='val' style='color:var(--muted)'>"+lo+"–"+hi+u+
   "</td><td><span class='chip "+(ok?"ok":"off")+"'>"+(ok?"typical":(v<lo?"below":"above"))+"</span></td>";return tr;}
function mCompute(){
  var tra=mp(0),orb=mp(1),gla=mp(2),nas=mp(3),sn=mp(4),pog=mp(5),men=mp(6),cer=mp(7),nck=mp(8),gon=mp(9);
  var fh=la(tra,orb),m=Math.abs(la(gon,men)-fh);if(m>180)m=360-m;if(m>90)m=180-m;
  var cma=ang(men,cer,nck),gon2=ang(tra,gon,men),cx=ang(gla,sn,pog);
  var rad=fh*Math.PI/180,ux=Math.cos(rad),uy=Math.sin(rad);
  var dP=(pog.x-nas.x)*ux+(pog.y-nas.y)*uy;
  var fhh=Math.abs((men.x-nas.x)*-uy+(men.y-nas.y)*ux);
  var chin=fhh>0?(dP/fhh)*100:0;
  lastM={d:td(),cma:cma,mp:m,gonial:gon2,convex:cx,chin:chin};
  var R=document.getElementById("mRows");R.innerHTML="";
  R.appendChild(mrow("Cervicomental",cma,"°",90,110));
  R.appendChild(mrow("Mandibular plane",m,"°",20,30));
  R.appendChild(mrow("Gonial angle",gon2,"°",115,130));
  R.appendChild(mrow("Facial convexity",cx,"°",165,175));
  R.appendChild(mrow("Chin vs brow",chin,"%",-4,2));
  var o=[];
  if(cma>110)o.push("Your <strong>cervicomental angle is wide</strong> — this is the measurement behind what reads as fat or skin under the jaw. It is mostly hyoid position, which is inherited.");
  if(m>30)o.push("Your <strong>mandibular plane is steep</strong>, which softens the jawline independently of body fat.");
  if(gon2>130)o.push("Your <strong>gonial angle is obtuse</strong> — a rounder jaw corner rather than a squared one.");
  if(cx>175)o.push("Your profile reads <strong>concave</strong>, consistent with your underbite history and pointing at the upper jaw rather than the lower.");
  if(cx<165)o.push("Your profile reads <strong>convex</strong>, the pattern usually associated with a retruded chin.");
  if(chin<-4)o.push("Your <strong>chin sits behind the brow vertical</strong> — reduced chin projection.");
  if(!o.length)o.push("Everything landed inside the typical range. What is left is body fat, posture, lighting, and being 18.");
  o.push("<span style='color:var(--muted)'>Soft tissue only — this cannot give you SNA, SNB or ANB, which need a lateral cephalogram. Head tilt is the dominant error source: 10° of chin lift moves the cervicomental angle by about the same amount.</span>");
  document.getElementById("mVerdict").innerHTML=o.map(function(t){return "<p class='sub' style='margin-bottom:.45rem'>"+t+"</p>";}).join("");
  document.getElementById("mResults").classList.remove("hide");
}
document.getElementById("mSave").addEventListener("click",function(){if(!lastM)return;S.measures.push(lastM);save();msg("mMsg","Saved.");renderMeas();});
function renderMeas(){
  var P=document.getElementById("mHistPanel"),B=document.getElementById("mHist");
  P.classList.toggle("hide",!S.measures.length);B.innerHTML="";
  S.measures.forEach(function(m){var tr=document.createElement("tr");
    tr.innerHTML="<td class='val'>"+fm(m.d)+"</td><td class='val'>"+m.cma.toFixed(0)+"°</td><td class='val'>"+m.mp.toFixed(0)+
    "°</td><td class='val'>"+m.gonial.toFixed(0)+"°</td><td class='val'>"+m.convex.toFixed(0)+"°</td><td class='val'>"+m.chin.toFixed(1)+"%</td>";
    B.appendChild(tr);});
}

/* screening */
var quiz=null,ans=[];
function openQuiz(kind){
  quiz=kind;ans=[];
  var qs=kind==="sb"?SB:EP;
  document.getElementById("quizTitle").textContent=kind==="sb"?"STOP-BANG":"Epworth Sleepiness Scale";
  var B=document.getElementById("quizBody");B.innerHTML="";
  if(kind==="ep")B.appendChild(el("p","sub","How likely are you to doze off in each situation? 0 = never, 3 = high chance."));
  qs.forEach(function(q,i){
    var d=el("div","q");d.appendChild(el("span","qt",q));
    var o=el("div","opts");
    var choices=kind==="sb"?[["No",0],["Yes",1]]:[["0",0],["1",1],["2",2],["3",3]];
    choices.forEach(function(c){
      var b=el("button","opt",c[0]);
      b.addEventListener("click",function(){
        ans[i]=c[1];
        var sib=o.querySelectorAll(".opt");
        for(var z=0;z<sib.length;z++)sib[z].dataset.on="0";
        b.dataset.on="1";
      });
      o.appendChild(b);
    });
    d.appendChild(o);B.appendChild(d);
  });
  document.getElementById("quizBox").classList.remove("hide");
  document.getElementById("quizBox").scrollIntoView({block:"start"});
}
document.getElementById("sbBtn").addEventListener("click",function(){openQuiz("sb");});
document.getElementById("epBtn").addEventListener("click",function(){openQuiz("ep");});
document.getElementById("quizCancel").addEventListener("click",function(){document.getElementById("quizBox").classList.add("hide");});
document.getElementById("quizDone").addEventListener("click",function(){
  var qs=quiz==="sb"?SB:EP,s=0,missing=false;
  for(var i=0;i<qs.length;i++){if(ans[i]==null){missing=true;break;}s+=ans[i];}
  if(missing){alert("Answer every question first.");return;}
  S.screen[quiz]={score:s,d:td()};save();
  document.getElementById("quizBox").classList.add("hide");
  renderPlan();renderToday();
});
/* ---------- cephalometric numbers ---------- */
document.getElementById("cephSave").addEventListener("click",function(){
  function v(id){var n=parseFloat(document.getElementById(id).value);return isFinite(n)?n:null;}
  var sna=v("sna"),snb=v("snb"),anb=v("anb");
  if(sna===null&&snb===null&&anb===null)return;
  S.ceph={sna:sna,snb:snb,anb:anb,d:td()};save();renderCeph();
});
function renderCeph(){
  var O=document.getElementById("cephOut");O.innerHTML="";
  var c=S.ceph;
  if(!c){
    O.appendChild(el("p","sub","Not entered yet. Ask whoever fitted your retainer for the pre-treatment cephalometric analysis — it already exists in your file."));
    return;
  }
  ["sna","snb","anb"].forEach(function(k){var i=document.getElementById(k);if(c[k]!=null)i.value=c[k];});
  var row=el("div","cephrow");
  [["SNA",c.sna,"82 ± 2"],["SNB",c.snb,"80 ± 2"],["ANB",c.anb,"2–4"]].forEach(function(p){
    var m=el("div","m");m.appendChild(el("span","k",p[0]));
    m.appendChild(el("span","v",p[1]!=null?p[1]+"°":"—"));
    m.appendChild(el("span","sub","norm "+p[2]));row.appendChild(m);
  });
  O.appendChild(row);
  var out=[];
  if(c.sna!=null)out.push(c.sna<80
    ? "<strong>SNA "+c.sna+"° — upper jaw is retruded.</strong> This is the pattern that produces an underbite without the lower jaw being large, and it is the one that narrows the nasal airway."
    : (c.sna>84?"<strong>SNA "+c.sna+"° — upper jaw sits forward of average.</strong>":"<strong>SNA "+c.sna+"° — upper jaw is normally positioned.</strong>"));
  if(c.snb!=null)out.push(c.snb<77
    ? "<strong>SNB "+c.snb+"° — lower jaw is genuinely recessed.</strong> This is the one case where 'recessed jaw' is the right description."
    : (c.snb>83?"<strong>SNB "+c.snb+"° — lower jaw sits forward of average.</strong>":"<strong>SNB "+c.snb+"° — lower jaw is normally positioned.</strong> Your jaw is not recessed."));
  if(c.anb!=null){
    if(c.anb<0)out.push("<strong>ANB "+c.anb+"° — skeletal Class III.</strong> Consistent with the underbite you were treated for. Combined with the SNA above, this says the problem is the upper jaw, not the lower.");
    else if(c.anb>5)out.push("<strong>ANB "+c.anb+"° — skeletal Class II.</strong> The upper jaw sits well ahead of the lower.");
    else out.push("<strong>ANB "+c.anb+"° — normal skeletal relationship.</strong>");
  }
  out.push("<span style='color:var(--muted)'>Recorded "+fm(c.d)+". These come from an X-ray and describe bone, so they override anything the photo measurement suggests.</span>");
  out.forEach(function(t){var p=el("p","sub");p.innerHTML=t;p.style.marginTop=".4rem";O.appendChild(p);});
}

function renderPlan(){
  var L=document.getElementById("scoreLine"),bits=[];
  if(S.screen.sb)bits.push("STOP-BANG "+S.screen.sb.score+"/8 ("+fm(S.screen.sb.d)+")");
  if(S.screen.ep)bits.push("Epworth "+S.screen.ep.score+"/24 ("+fm(S.screen.ep.d)+")");
  L.innerHTML=bits.length?bits.join(" · "):"Not taken yet.";
  if(S.screen.sb){
    L.innerHTML+="<br><br>STOP-BANG is weighted toward age over 50 and BMI over 35. At 18 with a normal BMI you will score low almost regardless. <strong>A low score does not rule out sleep apnea when the risk factor is craniofacial.</strong> Mention the snoring and mouth breathing to a doctor directly rather than relying on this number.";
  }
  if(S.screen.ep&&S.screen.ep.score>10){
    L.innerHTML+="<br><br><strong>Epworth above 10 indicates excessive daytime sleepiness.</strong> Take that to a doctor.";
  }
  var N=document.getElementById("nightLock");N.innerHTML="";
  if(S.sleepClear){
    N.className="card";
    N.appendChild(el("span","lbl acc","Night protocol · unlocked"));
    N.appendChild(el("p","sub","Side sleeping, head slightly elevated, allergen-controlled bedroom. Anything beyond that stays a conversation with the clinician who ran your study."));
    var un=el("button","ghost","Lock again");
    un.addEventListener("click",function(){S.sleepClear=false;save();renderPlan();});
    N.appendChild(un);
  }else{
    N.className="alert locked";
    N.appendChild(el("span","lbl","Night protocol · locked"));
    N.appendChild(el("p","sub","Do not tape your mouth shut at night. A 2025 systematic review found all ten available studies were poor quality, benefit only in mild sleep apnea, and warned of asphyxiation risk in anyone with nasal obstruction. You snore, you have allergies that block your nose, and you have never been evaluated — that is exactly the profile the warning describes."));
    N.appendChild(el("p","sub","A questionnaire score does not unlock this. Only an actual sleep study does."));
    N.appendChild(el("p","sub","Available now regardless: side sleeping, head slightly elevated, allergen-controlled bedroom."));
    var b=el("button",null,"A sleep study came back clear");
    b.addEventListener("click",function(){
      if(confirm("Only tick this if a real sleep study has been done and came back clear. Has it?")){S.sleepClear=true;save();renderPlan();}
    });
    N.appendChild(b);
  }
  var A=document.getElementById("appts");A.innerHTML="";
  APPTS.forEach(function(t){
    var bt=el("button","task");bt.dataset.done=S.appts[t.id]?"1":"0";
    bt.appendChild(el("span","box",S.appts[t.id]?"✓":""));
    var w=el("span","t");w.appendChild(el("span",null,t.t));w.appendChild(el("span","why",t.w));
    bt.appendChild(w);
    bt.addEventListener("click",function(){S.appts[t.id]=!S.appts[t.id];save();renderPlan();});
    A.appendChild(bt);
  });
}

/* backup */
document.getElementById("exp").addEventListener("click",function(){
  var data=JSON.stringify(S),name="baseline-"+td()+".json";
  if(window.claude&&window.claude.downloads){
    window.claude.downloads.save({filename:name,data:data}).then(function(){msg("ioMsg","Backup saved.");})
    ["catch"](function(e){var c=e&&e.code;
      if(c==="declined")msg("ioMsg","Save cancelled.");
      else if(c==="rate_limited")msg("ioMsg","Too many prompts — wait a moment.");
      else fb(name,data);});
  }else fb(name,data);
});
function fb(name,data){try{var b=new Blob([data],{type:"application/json"}),u=URL.createObjectURL(b);
  var a=document.createElement("a");a.href=u;a.download=name;a.click();
  setTimeout(function(){URL.revokeObjectURL(u);},1000);msg("ioMsg","Backup downloaded.");}
  catch(e){msg("ioMsg","Could not export here.");}}
document.getElementById("imp").addEventListener("change",function(e){
  var f=e.target.files&&e.target.files[0];if(!f)return;
  var r=new FileReader();r.onload=function(ev){
    try{var o=JSON.parse(ev.target.result);if(!o||!o.start)throw 0;
      S=o;load();save();all();msg("ioMsg","Restored.");}
    catch(err){msg("ioMsg","That file is not a valid backup.");}};
  r.readAsText(f);e.target.value="";});
document.getElementById("wipe").addEventListener("click",function(){
  if(!confirm("Erase everything — tasks, weights, photos, measurements and screening? Export a backup first if you want to keep it."))return;
  try{localStorage.removeItem(KEY);localStorage.removeItem(OLD);}catch(e){}
  S=null;load();save();all();msg("ioMsg","Reset.");});

(function(){
  var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||
    (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  var standalone=window.navigator.standalone===true||
    (window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches);
  var dismissed=false;
  try{dismissed=localStorage.getItem("baseline.a2hs")==="1";}catch(e){}
  if(ios&&!standalone&&!dismissed)document.getElementById("a2hs").classList.remove("hide");
  document.getElementById("a2hsX").addEventListener("click",function(){
    document.getElementById("a2hs").classList.add("hide");
    try{localStorage.setItem("baseline.a2hs","1");}catch(e){}
  });
})();

function all(){
  document.getElementById("tiltDia").innerHTML=tiltDia();
  document.getElementById("lmDia").innerHTML=landmarkDia();
  document.getElementById("anatDia").innerHTML=anatomyDia();
  renderToday();renderPlan();renderCeph();renderMeas();renderExList();
}
load();all();
})();
