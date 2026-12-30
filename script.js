const $=s=>document.querySelector(s);
let d={tasks:[],plan:[],notes:[],mins:{},theme:''};
try{Object.assign(d,JSON.parse(localStorage.getItem('desk'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('desk',JSON.stringify(d))}catch(e){}};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=(n=0)=>{const x=new Date();x.setDate(x.getDate()-n);return x.toLocaleDateString('en-CA')};
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const tabs={home:'Dashboard',tasks:'Tasks',plan:'Planner',focus:'Focus',progress:'Progress',notes:'Notes'};
let tab='home',len=25,left=1500,end=0,audio;
if(d.timer)({len,left,end}=d.timer);
const today=()=>d.mins[day()]||0;
const time=()=>`${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`;
const item=(k,t,i,del=true)=>`<li>${k=='tasks'?`<input type="checkbox" data-check="${i}" ${t.done?'checked':''} aria-label="Done">`:''}<span class="${t.done?'done':''}">${t.day?`<b>${t.day}</b> `:''}${esc(t.text)}</span>${del?`<button data-del="${i}">Delete</button>`:''}</li>`;
const list=(k,empty)=>d[k].length?'<ul>'+d[k].map((t,i)=>item(k,t,i)).join('')+'</ul>':`<p>${empty}</p>`;
const chart=()=>'<div class="bars">'+[6,5,4,3,2,1,0].map(n=>{const m=d.mins[day(n)]||0;return`<div>${m}<i style="height:${Math.min(m,240)/2}px"></i>${day(n).slice(5)}</div>`}).join('')+'</div>';
function streak(){let n=d.mins[day()]?0:1,c=0;while(d.mins[day(n)]){c++;n++}return c}
function home(){
 const done=d.tasks.filter(t=>t.done).length,all=d.tasks.length,h=new Date().getHours();
 const next=d.tasks.map((t,i)=>[t,i]).filter(([t])=>!t.done).slice(0,4);
 return`<div class="card hero"><div><h2>Good ${h<12?'morning':h<17?'afternoon':'evening'}</h2><p>${today()} of 120 focus minutes today. Your crystal brightens as you get closer.</p><div class="row"><button class="main" data-tab="focus">Start focusing</button><button data-tab="tasks">Add a task</button></div></div><div id="gem" aria-hidden="true"></div></div>
 <div class="grid">${[[(all?Math.round(done/all*100):0)+'%','Tasks completed'],[today()+'m','Focused today'],[streak(),'Day streak'],[d.notes.length,'Saved notes']].map(([n,l])=>`<div class="card"><b>${n}</b>${l}</div>`).join('')}</div>
 <div class="grid wide"><div class="card"><h3>Up next</h3>${next.length?'<ul>'+next.map(([t,i])=>item('tasks',t,i,false)).join('')+'</ul>':'<p>Nothing waiting. Add a task to see it here.</p>'}</div><div class="card"><h3>This week’s focus (minutes)</h3>${chart()}</div></div>`}
let renderer,scene,cam,gem,mat;
try{
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(45,1,.1,50);cam.position.z=6;
 gem=new THREE.Group();mat=new THREE.MeshStandardMaterial({color:0xffa630,flatShading:true,emissive:0x7a3d00});
 const core=new THREE.Mesh(new THREE.OctahedronGeometry(1.3),mat);core.scale.y=1.45;
 const cage=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1),new THREE.MeshBasicMaterial({color:0x35c9a5,wireframe:true,transparent:true,opacity:.35}));
 gem.add(core,cage);const lamp=new THREE.DirectionalLight(0xffffff,.9);lamp.position.set(2,3,4);scene.add(gem,lamp,new THREE.AmbientLight(0xffffff,.35));
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let px=0,py=0;addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5});
 renderer.setAnimationLoop(()=>{const box=$('#gem');if(!box)return;const w=box.clientWidth,h=box.clientHeight;
  renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();
  if(!still){core.rotation.y+=end?.02:.006;cage.rotation.y-=.002;gem.rotation.x+=(py*.6-gem.rotation.x)*.05;gem.rotation.z+=(-px*.4-gem.rotation.z)*.05}
  mat.emissiveIntensity=.3+Math.min(today()/120,1)*1.4;renderer.render(scene,cam)});
}catch(e){renderer=null}
const ring=()=>$('#clock')?.style.setProperty('--p',(len*60-left)/(len*.6));
function render(){
 $('#nav').innerHTML=Object.entries(tabs).map(([k,v])=>`<button data-tab="${k}" aria-current="${k==tab}">${v}</button>`).join('');
 const add=(p,extra='')=>`<form class="row" id="add">${extra}<input id="text" required placeholder="${p}" aria-label="${p}"><button class="main">Add</button></form>`;
 let h=`<h2>${tabs[tab]}</h2>`;
 if(tab=='tasks')h+=add('What do you need to do?')+list('tasks','No tasks yet. Add your first one above.');
 if(tab=='plan')h+=add('What will you study?',`<select id="day" aria-label="Day">${days.map(x=>`<option>${x}</option>`).join('')}</select>`)+list('plan','Pick a day and add a subject.');
 if(tab=='notes')h+=`<form id="add"><textarea id="text" required placeholder="Write a note" aria-label="Note"></textarea><button class="main">Add note</button></form>`+list('notes','No notes yet.');
 if(tab=='focus')h+=`<div id="clock">${time()}</div><div class="row mid"><button class="main" id="go">${end?'Pause':'Start'}</button><button id="reset">Reset</button></div><div class="row mid">${[15,25,50].map(n=>`<button data-len="${n}" class="${n==len?'main':''}">${n} min</button>`).join('')}</div><p>Finish a full session to add its minutes to your daily goal.</p>`;
 if(tab=='progress')h+=`<p>${d.tasks.filter(t=>t.done).length} of ${d.tasks.length} tasks done. Focus minutes over the last 7 days:</p>`+chart();
 $('#view').innerHTML=tab=='home'?home():`<div class="card">${h}</div>`;
 if(tab=='home'&&renderer)$('#gem').appendChild(renderer.domElement);
 ring();d.timer={len,left,end};save()}
function beep(){if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=660;g.gain.setValueAtTime(.2,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+1.2);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+1.2)}
document.addEventListener('click',e=>{const b=e.target.closest('button'),c=e.target.dataset.check;
 if(c!==undefined){d.tasks[c].done=e.target.checked;save();render()}
 if(!b)return;
 if(b.dataset.tab){tab=b.dataset.tab;render()}
 if(b.dataset.del!==undefined){d[tab].splice(b.dataset.del,1);save();render()}
 if(b.dataset.len){len=+b.dataset.len;left=len*60;end=0;render()}
 if(b.id=='go'){try{audio=audio||new AudioContext();audio.resume()}catch(e){}end=end?0:Date.now()+left*1000;render()}
 if(b.id=='reset'){end=0;left=len*60;render()}
 if(b.id=='theme'){const dark=d.theme?d.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches;d.theme=dark?'light':'dark';document.documentElement.dataset.theme=d.theme;save()}
});
document.addEventListener('submit',e=>{e.preventDefault();const text=$('#text').value.trim();if(!text)return;
 d[tab].push({text,day:$('#day')?.value});
 if(tab=='plan')d.plan.sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day));
 save();render()});
setInterval(()=>{if(!end)return;left=Math.max(0,Math.round((end-Date.now())/1000));
 if(!left){d.mins[day()]=today()+len;end=0;left=len*60;save();beep();if(['home','focus','progress'].includes(tab))render()}
 else if(tab=='focus'){$('#clock').textContent=time();ring()}},500);
$('#backup').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='study-desk-backup.json';a.click()};
$('#restore').onchange=async e=>{try{const x=JSON.parse(await e.target.files[0].text());if(!['tasks','plan','notes'].every(k=>Array.isArray(x[k])&&x[k].every(t=>typeof t.text=='string'))||typeof x.mins!='object')throw 0;if(!confirm('Replace your current data with this backup?'))return;x.plan.forEach(t=>{if(!days.includes(t.day))t.day=days[0]});x.tasks.forEach(t=>delete t.day);x.notes.forEach(t=>delete t.day);delete x.timer;localStorage.setItem('desk',JSON.stringify(x));location.reload()}catch(err){alert('That file is not a Study Desk backup.')}};
if(d.theme)document.documentElement.dataset.theme=d.theme;
render();
