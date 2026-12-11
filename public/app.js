const openNotes=new Set();const $=s=>document.querySelector(s), names=['Бутащи + бицепс','Дърпащи + трицепс','Цяло тяло'];const exercises=window.EXERCISES;const key='koko-workout-test-v3';let state={week:3,group:0,details:false,logs:{},notes:{},pending:{},baseline:{}};try{state={...state,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{};function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{notify('Не може да се запази на устройството')}}function notify(msg){$('#toast').textContent=msg;$('#toast').classList.add('on');clearTimeout(notify.t);notify.t=setTimeout(()=>$('#toast').classList.remove('on'),1800)}
function parse(raw,n){const parts=String(raw||'').replace(/[х×]/gi,'x').replace(/,/g,'.').split('&');let kg='';return Array.from({length:n},(_,i)=>{const t=parts[i]||'';if(!t)return ['',''];if(t.includes('x')){const [w,r]=t.split('x');kg=w;return [w,r]}if(/^\d+$/.test(t))return [kg,t];return ['','']})}function entry(e){const k=state.week+':'+e.id;if(!state.logs[k])state.logs[k]=parse(e.history[state.week],e.sets);return state.logs[k]}function prev(e){for(let i=state.week-1;i>=0;i--){const k=i+':'+e.id;if(i>0&&state.logs[k]){if(state.logs[k].some(p=>p.some(Boolean)))return state.logs[k];continue}if(e.history[i])return parse(e.history[i],e.sets)}return []}function clean(v){return v.replace(/[^\d.,]/g,'').replace(',','.')}function progress(){const ex=exercises.filter(e=>e.group===state.group),total=ex.reduce((n,e)=>n+e.sets,0),done=ex.reduce((n,e)=>n+entry(e).filter(p=>p[1]!=='').length,0);$('#progressText').textContent=done+' / '+total+' серии';$('#percent').textContent=Math.round(100*done/total)+'%';$('#bar').style.width=100*done/total+'%'}function make(tag,cls,txt){let el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
function exerciseCard(e){const card=make('article','exercise');const head=make('h3','',e.name);card.append(head);const meta=make('div','meta');meta.append(make('span','chip target','ЦЕЛ '+e.target+' повт.'),make('span','chip',e.sets+' серии'),make('span','chip','RIR '+String(e.rir).replace(' в резерв','')));card.append(meta);const header=make('div','setHeader');['СЕТ','ПРЕДИШНО','КГ','ПОВТ.'].forEach(x=>header.append(make('span','',x)));card.append(header);const vals=entry(e),history=prev(e);for(let i=0;i<e.sets;i++){const row=make('div','setRow'),p=history[i]||['',''];let label=String(i+1);if(e.name.includes('Топ сет'))label=i===0?'Топ':'Бек '+i;row.append(make('span','setLabel',label),make('span','previous',p.some(Boolean)?(p[0]!==''?p[0]+'×'+(p[1]||'—'):p[1]+' повт.'):'—'));for(let j=0;j<2;j++){const input=make('input');input.type='text';input.inputMode=j===0?'decimal':'numeric';input.autocomplete='off';input.placeholder='—';input.value=vals[i][j];input.disabled=!ready;input.setAttribute('aria-label',e.name+' серия '+(i+1)+(j===0?' килограми':' повторения'));input.addEventListener('focus',()=>input.select());input.addEventListener('input',()=>{let value=clean(input.value);if(j===1)value=value.replace(/\./g,'');input.value=value;vals[i][j]=value;queue(e);save();progress();card.classList.toggle('done',vals.every(p=>p[1]!==''))});row.append(input)}card.append(row)}card.classList.toggle('done',vals.every(p=>p[1]!==''));const noteKey=state.week+':'+e.id;const disclosure=make('details','noteDisclosure');disclosure.open=openNotes.has(noteKey);const summary=make('summary','',state.notes[noteKey]?'Бележка •':'Добави бележка');disclosure.append(summary);disclosure.addEventListener('toggle',()=>{if(disclosure.open)openNotes.add(noteKey);else openNotes.delete(noteKey)});const noteLabel=make('label','noteLabel','');const note=make('textarea','note');note.rows=2;note.placeholder='Добави бележка';note.value=state.notes[state.week+':'+e.id]||'';note.addEventListener('input',()=>{state.notes[noteKey]=note.value;summary.textContent=note.value?'Бележка •':'Добави бележка';save()});noteLabel.append(note);disclosure.append(noteLabel);card.append(disclosure);return card}
function render(){const root=$('#cards');root.replaceChildren();$('#sessionTitle').textContent=names[state.group];$('#week').value=state.week;$('#nav').dataset.active=state.group;document.querySelectorAll('nav button').forEach(b=>{const selected=+b.dataset.group===state.group;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});const ex=exercises.filter(e=>e.group===state.group);for(let i=0;i<ex.length;i++){if(ex[i].alt&&ex[i+1]){const pair=make('div','pair');pair.append(exerciseCard(ex[i]),exerciseCard(ex[++i]));root.append(pair)}else root.append(exerciseCard(ex[i]))}progress();save()}
$('#week').addEventListener('change',e=>{state.week=+e.target.value;render()});let tabTransition=null, queuedTab=null;
function switchWorkout(next){
 if(tabTransition){queuedTab=next;return}
 if(next===state.group)return;
 const direction=Math.sign(next-state.group);
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cards=$('#cards'),stage=$('#workoutStage');
 if(reduceMotion||!cards.animate){
   state.group=next;render();window.scrollTo({top:0,behavior:'auto'});return;
 }
 // Keep the old workout visible while the new one slides in.
 const outgoing=cards.cloneNode(true);
 outgoing.removeAttribute('id');outgoing.className='workout-outgoing';
 outgoing.setAttribute('aria-hidden','true');outgoing.inert=true;
 stage.append(outgoing);stage.classList.add('is-switching');
 state.group=next;render();
 const timing={duration:260,easing:'cubic-bezier(.25,.7,.25,1)',fill:'both'};
 const leave=outgoing.animate([{transform:'translateX(0)'},{transform:'translateX('+(-direction*100)+'%)'}],timing);
 const enter=cards.animate([{transform:'translateX('+(direction*100)+'%)'},{transform:'translateX(0)'}],timing);
 tabTransition=Promise.allSettled([leave.finished,enter.finished]).then(()=>{
   outgoing.remove();leave.cancel();enter.cancel();stage.classList.remove('is-switching');
   tabTransition=null;const requested=queuedTab;queuedTab=null;
   if(requested!==null&&requested!==state.group)switchWorkout(requested);
 });
 if(window.scrollY>0)window.scrollTo({top:0,behavior:'smooth'});
}
$('#nav').addEventListener('click',e=>{
 const button=e.target.closest('button[data-group]');if(button)switchWorkout(+button.dataset.group);
});
let busy=false, timer, ready=false;function status(v){$('#syncStatus').textContent=v}
function serialize(v){return v.map(([kg,reps])=>kg?kg+'x'+reps:reps).join('&').replace(/&+$/,'')}
function queue(e){const k=state.week+':'+e.id;state.pending[k]=serialize(entry(e));status('Несинхронизирани промени');clearTimeout(timer);timer=setTimeout(sync,850)}
async function api(payload){const r=await fetch('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const d=await r.json();if(!r.ok||!d.ok)throw Object.assign(new Error(d.error||'Грешка'),{current:d.current});return d}
async function sync(){if(busy)return;busy=true;status('Синхронизиране…');try{
 const {rows}=await api({action:'read'});if(!Array.isArray(rows))throw Error('Невалидни данни');
 for(const e of exercises){const row=rows[e.id-1];if(!row||row[0]!==e.name)throw Error('Несъответствие на упражнения');for(let w=1;w<=4;w++){const k=w+':'+e.id,raw=String(row[w+5]??'');e.history[w]=raw;if(!(k in state.pending)){const parsed=parse(raw,e.sets);if(state.logs[k])state.logs[k].splice(0,state.logs[k].length,...parsed);else state.logs[k]=parsed;state.baseline[k]=raw}else if(!(k in state.baseline)){state.baseline[k]=raw}}}
 for(const [k,value] of Object.entries(state.pending)){const [week,id]=k.split(':').map(Number),e=exercises.find(x=>x.id===id);if(!e)continue;const current=String(rows[id-1][week+5]??'');if(current===value){if(state.pending[k]===value)delete state.pending[k];state.baseline[k]=current;continue}if(current!==state.baseline[k])throw Error('Конфликт: променено в таблицата');const result=await api({action:'write',row:id,week,name:e.name,value,expected:current});state.baseline[k]=result.value;if(state.pending[k]===value)delete state.pending[k];}
 ready=true;save();if(!document.activeElement?.matches('input,textarea'))render();status(Object.keys(state.pending).length?'Чакащи промени':'Синхронизирано · тестова таблица');
 }catch(err){save();status('Не е синхронизирано: '+err.message)}finally{busy=false}}
$('#sync').onclick=sync;window.addEventListener('online',sync);window.addEventListener('focus',()=>{if(!document.activeElement?.matches('input,textarea'))sync()});render();sync();if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
