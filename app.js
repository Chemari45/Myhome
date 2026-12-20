'use strict';
const $=s=>document.querySelector(s);
const P='myhome_';
const store={
 get(k,d){try{const v=JSON.parse(localStorage.getItem(P+k));return v==null?d:v}catch(e){return d}},
 set(k,v){localStorage.setItem(P+k,JSON.stringify(v));if(window.SyncApp)SyncApp.changed()}
};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const hoyStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const addDias=(f,n)=>{const d=new Date(f+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const diffDias=(a,b)=>Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/86400000);
const fmt=f=>f?new Date(f+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}):'nunca';
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const ZONAS_DEF=['Comedor','Balcón','Habitación 1','Habitación 2','Habitación 3','Cocina','Fregadero','Baño 1','Baño 2','General'];
const TAREAS_DEF=[
 ['Comedor','Aspirar y fregar el comedor',4],['Comedor','Quitar el polvo de muebles y estanterías',7],['Comedor','Limpiar mesa y sillas',7],['Comedor','Limpiar cristales del comedor',30],['Comedor','Limpiar el sofá y cojines',14],
 ['Balcón','Barrer el balcón',7],['Balcón','Fregar el suelo del balcón',14],['Balcón','Regar las plantas del balcón',3],['Balcón','Limpiar barandilla y cristales del balcón',30],
 ['Habitación 1','Cambiar sábanas habitación 1',7],['Habitación 1','Aspirar habitación 1',7],['Habitación 1','Quitar el polvo y ordenar armario habitación 1',14],
 ['Habitación 2','Cambiar sábanas habitación 2',7],['Habitación 2','Aspirar habitación 2',7],['Habitación 2','Quitar el polvo y ordenar armario habitación 2',14],
 ['Habitación 3','Cambiar sábanas habitación 3',7],['Habitación 3','Aspirar habitación 3',7],['Habitación 3','Quitar el polvo y ordenar armario habitación 3',14],
 ['Cocina','Limpiar encimera y fogones',2],['Cocina','Fregar el suelo de la cocina',3],['Cocina','Limpiar el horno',30],['Cocina','Vaciar y limpiar la nevera',14],['Cocina','Limpiar la campana y filtros',90],['Cocina','Limpiar armarios y cajones de cocina',30],
 ['Fregadero','Limpiar el fregadero',2],['Fregadero','Cambiar bayetas y estropajo',7],['Fregadero','Limpiar la zona del fregadero',4],
 ['Baño 1','Limpiar baño 1 a fondo',7],['Baño 1','Cambiar toallas baño 1',4],['Baño 1','Limpiar espejo baño 1',7],
 ['Baño 2','Limpiar baño 2 a fondo',7],['Baño 2','Cambiar toallas baño 2',4],['Baño 2','Limpiar espejo baño 2',7],
 ['General','Sacar la basura y reciclaje',1],['General','Limpiar filtros del aire acondicionado',90],['General','Revisar caducidades de la despensa',30],['General','Limpiar puertas y pomos',30]
];
let zonas,tareas,historial;
function cargar(){
 zonas=store.get('zonas',null);tareas=store.get('tareas',null);historial=store.get('historial',[]);
 if(!zonas){zonas=ZONAS_DEF.map(n=>({id:uid(),nombre:n}));store.set('zonas',zonas)}
 if(!tareas){const h=hoyStr();tareas=TAREAS_DEF.map(([z,n,f],i)=>({id:uid(),nombre:n,
   zona:(zonas.find(x=>x.nombre===z)||zonas[0]).id,frec:f,quien:'Chemari',ultima:addDias(h,-f+(i%Math.min(f,14)))}));store.set('tareas',tareas)}
 if(!historial.length&&!store.get('repartido',false)){const h=hoyStr();tareas.forEach((t,i)=>{t.ultima=addDias(h,-t.frec+(i%Math.min(t.frec,14)))});store.set('tareas',tareas);store.set('repartido',true)}
}
const zonaNombre=id=>{const z=zonas.find(x=>x.id===id);return z?z.nombre:'General'};
const proxima=t=>t.ultima?addDias(t.ultima,t.frec):hoyStr();
const estado=t=>{const d=diffDias(proxima(t),hoyStr());return d<0?['vencida','Vencida hace '+(-d)+' día'+(d===-1?'':'s')]:d===0?['hoy','Toca hoy']:d<=2?['pronto','En '+d+' día'+(d===1?'':'s')]:['bien','El '+fmt(proxima(t))]};
const FELICITACIONES=['¡Bien hecho, Chemari! Una menos.','¡Así se hace, Chemari! La casa lo nota.','¡Perfecto, Chemari! Tarea tachada.','¡Grande, Chemari! Constancia pura.','¡Hecho, Chemari! Ni una se te escapa.','¡Bravo, Chemari! Casa en orden, cabeza en orden.','¡Muy bien, Chemari! A por la siguiente.','¡Eso es, Chemari! Disciplina de la buena.','¡Fenómeno, Chemari! Otra cumplida.','¡Genial, Chemari! Tu casa te lo agradece.','¡Vamos, Chemari! Ritmo imparable.','¡Excelente, Chemari! Sin dejarlo para mañana.','¡Crack, Chemari! Así da gusto.','¡Perfecto, Chemari! Un paso más.','¡Bien, Chemari! Lo hecho, hecho está.','¡Ánimo, Chemari! Ya queda menos.','¡Estupendo, Chemari! Orden y limpieza.','¡Sí, Chemari! Cumplido como un reloj.','¡Magnífico, Chemari! Ejemplo en casa.','¡Adelante, Chemari! No hay tarea que se resista.'];
let ultimaFelicitacion=-1;
function felicitacion(){let i;do{i=Math.floor(Math.random()*FELICITACIONES.length)}while(i===ultimaFelicitacion);ultimaFelicitacion=i;return FELICITACIONES[i]}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),4200)}
function tarjeta(t,conZona){
 const[e,txt]=estado(t);
 return '<div class="tarea '+e+'"><div class="t-info"><b>'+esc(t.nombre)+'</b>'+
  '<span>'+(conZona?esc(zonaNombre(t.zona))+' · ':'')+'cada '+t.frec+' días'+(t.quien?' · '+esc(t.quien):'')+'</span>'+
  '<span class="t-estado">'+txt+' · última vez: '+fmt(t.ultima)+'</span></div>'+
  '<button class="hecha" data-hecha="'+t.id+'">✔ Hecha</button></div>';
}

const fmtLargo=f=>{const x=new Date(f+'T12:00:00').toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});return x.charAt(0).toUpperCase()+x.slice(1)};
function distribucion(dias){
 const hoy=hoyStr(),mapa={};
 for(let i=0;i<dias;i++)mapa[addDias(hoy,i)]=[];
 tareas.forEach(t=>{
  const frec=Math.max(1,parseInt(t.frec)||7);
  let f=proxima(t);
  if(diffDias(f,hoy)<0)f=hoy; /* vencida: toca hoy, y de ahí sigue su frecuencia */
  while(diffDias(f,hoy)<dias){
   if(mapa[f])mapa[f].push(t);
   f=addDias(f,frec);
  }
 });
 Object.values(mapa).forEach(l=>l.sort((a,b)=>zonaNombre(a.zona).localeCompare(zonaNombre(b.zona))||a.nombre.localeCompare(b.nombre)));
 return mapa;
}
function listaPlan(l){
 return l.length?l.map(t=>'<div class="plan-tarea"><b>'+esc(t.nombre)+'</b><span>'+esc(zonaNombre(t.zona))+' · cada '+t.frec+' días</span></div>').join('')
  :'<p class="hint">Nada este día. 🎉</p>';
}
function renderPlan(){
 const mapa=distribucion(30),hoy=hoyStr();
 $('#semana-lista').innerHTML=Array.from({length:7},(_,i)=>{
  const f=addDias(hoy,i),l=mapa[f];
  const titulo=i===0?'Hoy · '+fmtLargo(f):i===1?'Mañana · '+fmtLargo(f):fmtLargo(f);
  return '<div class="card dia'+(i===0?' dia-hoy':'')+'"><div class="dia-cab"><h3>'+titulo+'</h3><span class="cuenta">'+l.length+(l.length===1?' tarea':' tareas')+'</span></div>'+listaPlan(l)+'</div>';
 }).join('');
 let mes='';
 for(let s=0;s<5;s++){
  const desde=s*7,hasta=Math.min(desde+6,29);
  if(desde>29)break;
  let total=0,diasHtml='';
  for(let i=desde;i<=hasta;i++){
   const f=addDias(hoy,i),l=mapa[f];total+=l.length;
   diasHtml+='<div class="mes-dia"><div class="dia-cab"><b>'+(i===0?'Hoy':fmt(f))+'</b><span class="cuenta">'+l.length+'</span></div>'+
    (l.length?l.map(t=>'<div class="plan-tarea mini-plan"><span>'+esc(t.nombre)+' <span class="hint">('+esc(zonaNombre(t.zona))+')</span></span></div>').join(''):'<p class="hint">Nada</p>')+'</div>';
  }
  mes+='<div class="card semana-resumen"><div class="dia-cab"><h3>Semana '+(s+1)+' · '+fmt(addDias(hoy,desde))+' – '+fmt(addDias(hoy,hasta))+'</h3><span class="cuenta">'+total+(total===1?' tarea':' tareas')+'</span></div>'+diasHtml+'</div>';
 }
 $('#mes-lista').innerHTML=mes;
}
function render(){
 const orden=[...tareas].sort((a,b)=>proxima(a).localeCompare(proxima(b)));
 const tocan=orden.filter(t=>diffDias(proxima(t),hoyStr())<=0);
 const prox=orden.filter(t=>diffDias(proxima(t),hoyStr())>0).slice(0,8);
 $('#hoy-lista').innerHTML=tocan.length?tocan.map(t=>tarjeta(t,true)).join(''):
  '<div class="card ok-card">🎉 Nada pendiente hoy. Todo al día.</div>';
 $('#proximas-lista').innerHTML=prox.length?prox.map(t=>tarjeta(t,true)).join(''):'<p class="hint">Sin tareas próximas.</p>';
 $('#zonas-lista').innerHTML=zonas.map(z=>{
   const ts=tareas.filter(t=>t.zona===z.id).sort((a,b)=>proxima(a).localeCompare(proxima(b)));
   return '<div class="card zona"><h3>'+esc(z.nombre)+' <span class="hint">('+ts.length+')</span>'+
    (ZONAS_DEF.includes(z.nombre)?'':' <button class="mini danger" data-delzona="'+z.id+'">Borrar zona</button>')+'</h3>'+
    (ts.length?ts.map(t=>{const[e,txt]=estado(t);
      return '<div class="tarea '+e+'"><div class="t-info"><b>'+esc(t.nombre)+'</b>'+
      '<span>cada '+t.frec+' días'+(t.quien?' · '+esc(t.quien):'')+'</span>'+
      '<span class="t-estado">'+txt+' · última vez: '+fmt(t.ultima)+' · próxima: '+fmt(proxima(t))+'</span></div>'+
      '<div class="t-btns"><button class="hecha" data-hecha="'+t.id+'">✔ Hecha</button>'+
      '<button class="mini" data-edit="'+t.id+'">Editar</button>'+
      '<button class="mini danger" data-del="'+t.id+'">Borrar</button></div></div>'}).join('')
     :'<p class="hint">Sin tareas en esta zona.</p>')+'</div>';
 }).join('');
 $('#t-zona').innerHTML=zonas.map(z=>'<option value="'+z.id+'">'+esc(z.nombre)+'</option>').join('');
 renderPlan();
 $('#hist-lista').innerHTML=historial.length?[...historial].reverse().slice(0,100).map(h=>
   '<div class="hist"><span>'+fmt(h.fecha)+'</span><b>'+esc(h.tarea)+'</b><span class="hint">'+esc(h.zona)+(h.quien?' · '+esc(h.quien):'')+'</span></div>').join('')
  :'<p class="hint">Todavía no has marcado ninguna tarea como hecha.</p>';
}
function guardar(){store.set('zonas',zonas);store.set('tareas',tareas);store.set('historial',historial);render()}
document.addEventListener('click',e=>{
 const h=e.target.closest('[data-hecha]'),d=e.target.closest('[data-del]'),
       ed=e.target.closest('[data-edit]'),dz=e.target.closest('[data-delzona]');
 if(h){const t=tareas.find(x=>x.id===h.dataset.hecha);if(!t)return;
   t.ultima=hoyStr();historial.push({fecha:hoyStr(),tarea:t.nombre,zona:zonaNombre(t.zona),quien:'Chemari'});
   guardar();toast(felicitacion()+' ✔ '+t.nombre+' hecha. Próxima: '+fmt(proxima(t)))}
 if(d){const t=tareas.find(x=>x.id===d.dataset.del);
   if(t&&confirm('¿Borrar la tarea «'+t.nombre+'»?')){tareas=tareas.filter(x=>x.id!==t.id);guardar()}}
 if(ed){const t=tareas.find(x=>x.id===ed.dataset.edit);if(!t)return;
   const n=prompt('Tarea:',t.nombre);if(n===null)return;
   const f=prompt('Cada cuántos días:',t.frec);if(f===null)return;
   const q='Chemari';
   t.nombre=n.trim()||t.nombre;t.frec=Math.max(1,parseInt(f)||t.frec);t.quien=q.trim();guardar();toast('Tarea actualizada')}
 if(dz){const z=zonas.find(x=>x.id===dz.dataset.delzona);if(!z)return;
   if(confirm('¿Borrar la zona «'+z.nombre+'»? Sus tareas pasan a General.')){
     const g=zonas.find(x=>x.nombre==='General')||zonas[0];
     tareas.forEach(t=>{if(t.zona===z.id)t.zona=g.id});
     zonas=zonas.filter(x=>x.id!==z.id);guardar()}}
});
$('#t-add').onclick=()=>{
 const n=$('#t-nombre').value.trim();if(!n){toast('Escribe el nombre de la tarea');return}
 tareas.push({id:uid(),nombre:n,zona:$('#t-zona').value,
  frec:Math.max(1,parseInt($('#t-frec').value)||7),quien:'Chemari',
  ultima:addDias(hoyStr(),-Math.max(1,parseInt($('#t-frec').value)||7))});
 $('#t-nombre').value='';guardar();toast('Tarea añadida: toca hoy')};
$('#z-add').onclick=()=>{
 const n=$('#z-nombre').value.trim();if(!n){toast('Escribe el nombre de la zona');return}
 if(zonas.some(z=>z.nombre.toLowerCase()===n.toLowerCase())){toast('Esa zona ya existe');return}
 zonas.push({id:uid(),nombre:n});$('#z-nombre').value='';guardar();toast('Zona añadida')};
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+b.dataset.v))});
$('#exp').onclick=()=>{
 const blob=new Blob([JSON.stringify({zonas,tareas,historial},null,1)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download='myhome-copia-'+hoyStr()+'.json';a.click();URL.revokeObjectURL(a.href)};
$('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;
 f.text().then(txt=>{try{const d=JSON.parse(txt);
   if(!Array.isArray(d.zonas)||!Array.isArray(d.tareas))throw 0;
   zonas=d.zonas;tareas=d.tareas;historial=d.historial||[];guardar();toast('Copia restaurada');
 }catch(x){toast('Ese archivo no es una copia válida')}})};
/* Botón actualizar verde/rojo */
(function(){
 const btn=$('#upd');let waiting=null;
 function pinta(){if(waiting){btn.className='upd bad';btn.textContent='● Hay cambios: pulsa para actualizar'}
  else{btn.className='upd ok';btn.textContent='● Actualizado'}}
 if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').then(reg=>{
   if(reg.waiting){waiting=reg.waiting;pinta()}
   reg.addEventListener('updatefound',()=>{const w=reg.installing;
     w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller){waiting=w;pinta()}})});
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update()});
  }).catch(()=>{});
  let recargando=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!recargando){recargando=true;location.reload()}});
 }
 btn.onclick=()=>{if(waiting)waiting.postMessage({type:'SKIP_WAITING'});else location.reload()};
 pinta();
})();
window.MyHome={reload(){cargar();render()}};
cargar();render();
