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

const ZONAS_DEF=['Comedor','Balcón','Mi habitación','Habitación Daniel','Habitación chicas','Cocina','Fregadero','Mi WC','WC','General'];
const TAREAS_DEF=[
 ['Comedor','Aspirar y fregar el comedor',4],['Comedor','Quitar el polvo de muebles y estanterías',7],['Comedor','Limpiar mesa y sillas',7],['Comedor','Limpiar cristales del comedor',30],['Comedor','Limpiar el sofá y cojines',14],
 ['Balcón','Barrer el balcón',14],['Balcón','Fregar el suelo del balcón',30],['Balcón','Regar las plantas del balcón',4],['Balcón','Limpiar barandilla y cristales del balcón',60],
 ['Mi habitación','Cambiar sábanas mi habitación',7],['Mi habitación','Aspirar mi habitación',7],['Mi habitación','Quitar el polvo y ordenar armario mi habitación',14],
 ['Habitación Daniel','Cambiar sábanas habitación Daniel',7],['Habitación Daniel','Aspirar habitación Daniel',7],['Habitación Daniel','Quitar el polvo y ordenar armario habitación Daniel',14],
 ['Habitación chicas','Cambiar sábanas habitación chicas',7],['Habitación chicas','Aspirar habitación chicas',7],['Habitación chicas','Quitar el polvo y ordenar armario habitación chicas',14],
 ['Cocina','Limpiar encimera y fogones',2],['Cocina','Fregar el suelo de la cocina',3],['Cocina','Limpiar el horno',30],['Cocina','Vaciar y limpiar la nevera',14],['Cocina','Limpiar la campana y filtros',90],['Cocina','Limpiar armarios y cajones de cocina',30],
 ['Fregadero','Fregadero a fondo',14],['Fregadero','Cambiar bayetas y estropajo',14],['Fregadero','Limpiar la zona del fregadero',30],
 ['Mi WC','Limpiar mi WC a fondo',7],['Mi WC','Limpiar la ducha',7],['Mi WC','Cambiar toallas mi WC',4],['Mi WC','Limpiar espejo mi WC',7],
 ['WC','Limpiar WC a fondo',7],['WC','Limpiar la bañera',7],['WC','Cambiar toallas WC',4],['WC','Limpiar espejo WC',7],
 ['General','Sacar la basura y reciclaje',1],['General','Limpiar filtros del aire acondicionado',90],['General','Revisar caducidades de la despensa',30],['General','Limpiar puertas y pomos',30]
];
let zonas,tareas,historial;
function cargar(){
 zonas=store.get('zonas',null);tareas=store.get('tareas',null);historial=store.get('historial',[]);
 if(!zonas){zonas=ZONAS_DEF.map(n=>({id:uid(),nombre:n}));store.set('zonas',zonas)}
 if(!tareas){const h=hoyStr();tareas=TAREAS_DEF.map(([z,n,f],i)=>({id:uid(),nombre:n,
   zona:(zonas.find(x=>x.nombre===z)||zonas[0]).id,frec:f,quien:'Chemari',ultima:addDias(h,-f+(i%Math.min(f,14)))}));store.set('tareas',tareas)}
 if(zonas&&tareas&&!store.get('habitacionesRenombradas',false)){
  const ren={'Habitación 1':'Mi habitación','Habitación 2':'Habitación Daniel','Habitación 3':'Habitación chicas'};
  const renT={'habitación 1':'mi habitación','habitación 2':'habitación Daniel','habitación 3':'habitación chicas'};
  zonas.forEach(z=>{if(ren[z.nombre])z.nombre=ren[z.nombre]});
  tareas.forEach(t=>{Object.keys(renT).forEach(k=>{t.nombre=t.nombre.split(k).join(renT[k])})});
  historial.forEach(h=>{if(ren[h.zona])h.zona=ren[h.zona];Object.keys(renT).forEach(k=>{h.tarea=h.tarea.split(k).join(renT[k])})});
  store.set('zonas',zonas);store.set('tareas',tareas);store.set('historial',historial);store.set('habitacionesRenombradas',true)}
 if(zonas&&tareas&&!store.get('wcRenombrados',false)){
  const ren={'Baño 1':'Mi WC','Baño 2':'WC'};
  const renT={'baño 1':'mi WC','baño 2':'WC','Baño 1':'Mi WC','Baño 2':'WC'};
  zonas.forEach(z=>{if(ren[z.nombre])z.nombre=ren[z.nombre]});
  tareas.forEach(t=>{Object.keys(renT).forEach(k=>{t.nombre=t.nombre.split(k).join(renT[k])})});
  historial.forEach(h=>{if(ren[h.zona])h.zona=ren[h.zona];Object.keys(renT).forEach(k=>{h.tarea=h.tarea.split(k).join(renT[k])})});
  const h=hoyStr();
  const miwc=zonas.find(z=>z.nombre==='Mi WC'),wc=zonas.find(z=>z.nombre==='WC');
  if(miwc&&!tareas.some(t=>t.zona===miwc.id&&/ducha/i.test(t.nombre)))
   tareas.push({id:uid(),nombre:'Limpiar la ducha',zona:miwc.id,frec:7,quien:'Chemari',ultima:addDias(h,-4)});
  if(wc&&!tareas.some(t=>t.zona===wc.id&&/bañera/i.test(t.nombre)))
   tareas.push({id:uid(),nombre:'Limpiar la bañera',zona:wc.id,frec:7,quien:'Chemari',ultima:addDias(h,-2)});
  store.set('zonas',zonas);store.set('tareas',tareas);store.set('historial',historial);store.set('wcRenombrados',true)}
 if(zonas&&tareas&&!store.get('frecuenciasEspaciadas',false)){
  /* Fregadero casi lleno y balcón pequeño: espaciar solo si siguen con la frecuencia de ejemplo */
  const esp={'Fregadero a fondo':[2,14],'Cambiar bayetas y estropajo':[7,14],'Limpiar la zona del fregadero':[4,30],
   'Barrer el balcón':[7,14],'Fregar el suelo del balcón':[14,30],'Regar las plantas del balcón':[3,4],
   'Limpiar barandilla y cristales del balcón':[30,60]};
  tareas.forEach(t=>{const e=esp[t.nombre];if(e&&t.frec===e[0])t.frec=e[1]});
  store.set('tareas',tareas);store.set('frecuenciasEspaciadas',true)}

 if(!store.get('inicioRepartido4dias',false)){
  const h=hoyStr();
  const vencidas=tareas.filter(t=>diffDias(proxima(t),h)<=0&&t.frec>1).sort((x,y)=>proxima(x).localeCompare(proxima(y)));
  vencidas.forEach((t,i)=>{const dia=i%4;t.ultima=addDias(h,dia-t.frec)});
  store.set('tareas',tareas);store.set('inicioRepartido4dias',true);
 }
 if(!historial.length&&!store.get('repartido',false)){const h=hoyStr();tareas.forEach((t,i)=>{t.ultima=addDias(h,-t.frec+(i%Math.min(t.frec,14)))});store.set('tareas',tareas);store.set('repartido',true)}

 /* Como la Viejuno: el calendario se mueve con Chemari, no por fechas.
    Si hay tareas vencidas, todo el plan se desplaza para que la más antigua toque hoy. */
 const _h=hoyStr();let _min=null;
 tareas.forEach(t=>{const p=proxima(t);if(diffDias(p,_h)<0&&(!_min||p<_min))_min=p});

 if(!store.get('inicioRepartidoV2',false)){
  const h=hoyStr();let i=0;
  tareas.forEach(t=>{if(t.frec>1){t.ultima=addDias(h,(i%4)-t.frec);i++}});
  store.set('tareas',tareas);store.set('inicioRepartidoV2',true);
 }

 if(!store.get('inicioSinLargas',false)){
  const h=hoyStr();
  tareas.forEach(t=>{if(t.frec>=30)t.ultima=addDias(h,7)});
  store.set('tareas',tareas);store.set('inicioSinLargas',true);
 }

 if(!store.get('fregaderoRenombrado',false)){
  tareas.forEach(t=>{if(t.nombre==='Limpiar el fregadero')t.nombre='Fregadero a fondo'});
  store.set('tareas',tareas);store.set('fregaderoRenombrado',true);
 }
 const inicioAcabado=historial.length>=tareas.length;
 if(_min&&!inicioAcabado){const salto=diffDias(_h,_min);tareas.forEach(t=>{if(t.ultima)t.ultima=addDias(t.ultima,salto)});store.set('tareas',tareas)}
}

const zonaNombre=id=>{const z=zonas.find(x=>x.id===id);return z?z.nombre:'General'};
const proxima=t=>t.ultima?addDias(t.ultima,t.frec):hoyStr();
const estado=t=>{const d=diffDias(proxima(t),hoyStr());return d<0?['vencida','Vencida hace '+(-d)+' día'+(d===-1?'':'s')]:d===0?['hoy','Toca hoy']:d<=2?['pronto','En '+d+' día'+(d===1?'':'s')]:['bien','El '+fmt(proxima(t))]};
const FELICITACIONES=['¡Bien hecho, Chemari! Una menos.','¡Así se hace, Chemari! La casa lo nota.','¡Perfecto, Chemari! Tarea tachada.','¡Grande, Chemari! Constancia pura.','¡Hecho, Chemari! Ni una se te escapa.','¡Bravo, Chemari! Casa en orden, cabeza en orden.','¡Muy bien, Chemari! A por la siguiente.','¡Eso es, Chemari! Disciplina de la buena.','¡Fenómeno, Chemari! Otra cumplida.','¡Genial, Chemari! Tu casa te lo agradece.','¡Vamos, Chemari! Ritmo imparable.','¡Excelente, Chemari! Sin dejarlo para mañana.','¡Crack, Chemari! Así da gusto.','¡Perfecto, Chemari! Un paso más.','¡Bien, Chemari! Lo hecho, hecho está.','¡Ánimo, Chemari! Ya queda menos.','¡Estupendo, Chemari! Orden y limpieza.','¡Sí, Chemari! Cumplido como un reloj.','¡Magnífico, Chemari! Ejemplo en casa.','¡Adelante, Chemari! No hay tarea que se resista.'];
let ultimaFelicitacion=-1;
function felicitacion(){let i;do{i=Math.floor(Math.random()*FELICITACIONES.length)}while(i===ultimaFelicitacion);ultimaFelicitacion=i;return FELICITACIONES[i]}
const hechaHoy=t=>t.ultima===hoyStr();
function toast(m,ok){const t=$('#toast');t.textContent=m;t.classList.toggle('ok',!!ok);t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),4200)}
function tarjeta(t,conZona){
 const[e,txt]=estado(t),hh=hechaHoy(t);
 return '<div class="tarea '+e+(hh?' hecha-hoy':'')+'"><div class="t-info"><b>'+esc(t.nombre)+'</b>'+
  '<span>'+(conZona?esc(zonaNombre(t.zona))+' · ':'')+'cada '+t.frec+' días'+(t.quien?' · '+esc(t.quien):'')+'</span>'+
   '<span class="t-estado">'+(hh?'✔ Hecha hoy · próxima: '+fmt(proxima(t))+' · pulsa el botón verde para deshacer':txt+' · última vez: '+fmt(t.ultima))+'</span></div>'+
  '<button class="hecha'+(hh?' hecha-ok':'')+'" data-hecha="'+t.id+'"'+(hh?' title="Pulsa para deshacer"':'')+'>'+(hh?'✔ Hecha hoy':'✔ Hecha')+'</button></div>';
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
 return l.length?l.map(t=>'<div class="plan-tarea'+(hechaHoy(t)?' hecha-hoy':'')+'"><b>'+(hechaHoy(t)?'✔ ':'')+esc(t.nombre)+'</b><span>'+esc(zonaNombre(t.zona))+' · cada '+t.frec+' días'+(hechaHoy(t)?' · hecha hoy':'')+'</span>'+(hechaHoy(t)?'<button class="hecha hecha-ok mini-hecha" data-hecha="'+t.id+'" title="Pulsa para deshacer">✔ Hecha hoy</button>':'')+'</div>').join('')
  :'<p class="hint">Nada este día. 🎉</p>';
}
let semanaDiaSel=0,mesDiaSel=0;
const diaCorto=f=>new Date(f+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short'}).replace('.','');
const numDia=f=>new Date(f+'T12:00:00').getDate();
const mesCorto=f=>new Date(f+'T12:00:00').toLocaleDateString('es-ES',{month:'short'}).replace('.','');
function detalleDia(f,l,hoy){
 const titulo=f===hoy?'Hoy · '+fmtLargo(f):fmtLargo(f);
 const hechas=f===hoy?historial.filter(x=>x.fecha===hoy):[];
 const hechasHtml=hechas.length?'<h3 class="hechas-tit">✔ Hechas hoy</h3>'+hechas.map(x=>{const t=tareas.find(y=>y.id===x.tareaId)||tareas.find(y=>y.nombre===x.tarea&&zonaNombre(y.zona)===x.zona);return '<div class="plan-tarea hecha-hoy"><b>✔ '+esc(x.tarea)+'</b><span>'+esc(x.zona)+' · hecha hoy</span>'+(t&&hechaHoy(t)?'<button class="hecha hecha-ok mini-hecha" data-hecha="'+t.id+'" title="Pulsa para deshacer">✔ Hecha hoy</button>':'')+'</div>'}).join(''):'';
 return '<div class="card dia'+(f===hoy?' dia-hoy':'')+'"><div class="dia-cab"><h3>'+titulo+'</h3><span class="cuenta">'+l.length+(l.length===1?' tarea':' tareas')+'</span></div>'+listaPlan(l)+hechasHtml+'</div>';
}
function renderPlan(){
 const mapa=distribucion(30),hoy=hoyStr();
 /* Semana compacta: 7 tarjetas en rejilla, tocar despliega */
 $('#semana-lista').innerHTML='<div class="cal cal-semana">'+Array.from({length:7},(_,i)=>{
  const f=addDias(hoy,i),l=mapa[f];
  const nombres=l.slice(0,3).map(t=>esc(t.nombre)).join(' · ');
  return '<button class="cal-dia'+(i===0?' cal-hoy':'')+(i===semanaDiaSel?' cal-sel':'')+'" data-semana-dia="'+i+'">'+
   '<span class="cal-sem">'+(i===0?'Hoy':i===1?'Mañana':diaCorto(f))+'</span><span class="cal-num">'+numDia(f)+'</span>'+
   '<span class="cuenta">'+l.length+'</span>'+(nombres?'<span class="cal-mini">'+nombres+(l.length>3?'…':'')+'</span>':'<span class="cal-mini">Nada 🎉</span>')+'</button>';
 }).join('')+'</div>';
 const fs=addDias(hoy,semanaDiaSel);
 $('#semana-detalle').innerHTML=detalleDia(fs,mapa[fs],hoy);
 /* Mes compacto: calendario 30 días de un vistazo */
 const totalMes=Object.values(mapa).reduce((n,l)=>n+l.length,0);
 $('#mes-lista').innerHTML='<p class="hint"><b>'+totalMes+' tareas</b> en los próximos 30 días.</p><div class="cal cal-mes">'+Array.from({length:30},(_,i)=>{
  const f=addDias(hoy,i),l=mapa[f];
  return '<button class="cal-dia'+(i===0?' cal-hoy':'')+(i===mesDiaSel?' cal-sel':'')+(l.length>=6?' cal-cargado':'')+'" data-mes-dia="'+i+'" aria-label="'+fmtLargo(f)+': '+l.length+' tareas">'+
   '<span class="cal-sem">'+diaCorto(f)+'</span><span class="cal-num">'+numDia(f)+'</span><span class="cal-mesnom">'+mesCorto(f)+'</span>'+
   '<span class="cuenta">'+l.length+'</span></button>';
 }).join('')+'</div>';
 const fm=addDias(hoy,mesDiaSel);
 $('#mes-detalle').innerHTML=detalleDia(fm,mapa[fm],hoy);
}
function render(){
 const orden=[...tareas].sort((a,b)=>proxima(a).localeCompare(proxima(b)));
 const tocan=orden.filter(t=>diffDias(proxima(t),hoyStr())<=0);
 const prox=orden.filter(t=>diffDias(proxima(t),hoyStr())>0).slice(0,8);
 const enInicio=historial.length<tareas.length;
 const inicioHtml=enInicio?(()=>{const mapa=distribucion(4);const hoy=hoyStr();return '<div class="card"><b>🏁 Inicio</b>'+[0,1,2,3].map(i=>{const f=addDias(hoy,i);const l=mapa[f]||[];return '<h3>Día '+(i+1)+' · '+l.length+' tareas</h3>'+listaPlan(l)}).join('')+'</div>'})():'';
 $('#hoy-lista').innerHTML=(enInicio?'<div class="card"><b>🏁 Inicio</b><p class="hint">Estás en el plan de inicio, repartido en 4 días. El calendario se mueve contigo: hasta que no acabes el inicio, no avanza por fechas.</p></div>':'<div class="card"><b>📅 Calendario en marcha</b><p class="hint">Inicio acabado. Ahora manda el calendario; si un día no puedes, pulsa «Retrasar todo un día».</p></div>')+inicioHtml+(tocan.length?tocan.map(t=>tarjeta(t,true)).join(''):
  '<div class="card ok-card">🎉 Nada pendiente hoy. Todo al día.</div>');
 $('#proximas-lista').innerHTML=prox.length?prox.map(t=>tarjeta(t,true)).join(''):'<p class="hint">Sin tareas próximas.</p>';
 $('#zonas-lista').innerHTML=zonas.map(z=>{
   const ts=tareas.filter(t=>t.zona===z.id).sort((a,b)=>proxima(a).localeCompare(proxima(b)));
   return '<div class="card zona"><h3>'+esc(z.nombre)+' <span class="hint">('+ts.length+')</span>'+
    (ZONAS_DEF.includes(z.nombre)?'':' <button class="mini danger" data-delzona="'+z.id+'">Borrar zona</button>')+'</h3>'+
    (ts.length?ts.map(t=>{const[e,txt]=estado(t);
      const hh=hechaHoy(t);
      return '<div class="tarea '+e+(hh?' hecha-hoy':'')+'"><div class="t-info"><b>'+esc(t.nombre)+'</b>'+
      '<span>cada '+t.frec+' días'+(t.quien?' · '+esc(t.quien):'')+'</span>'+
       '<span class="t-estado">'+(hh?'✔ Hecha hoy · próxima: '+fmt(proxima(t))+' · pulsa el botón verde para deshacer':txt+' · última vez: '+fmt(t.ultima)+' · próxima: '+fmt(proxima(t)))+'</span></div>'+
      '<div class="t-btns"><button class="hecha'+(hh?' hecha-ok':'')+'" data-hecha="'+t.id+'"'+(hh?' title="Pulsa para deshacer"':'')+'>'+(hh?'✔ Hecha hoy':'✔ Hecha')+'</button>'+
      '<button class="mini" data-edit="'+t.id+'">Editar</button>'+
      '<button class="mini danger" data-del="'+t.id+'">Borrar</button></div></div>'}).join('')
     :'<p class="hint">Sin tareas en esta zona.</p>')+'</div>';
 }).join('');
 $('#t-zona').innerHTML=zonas.map(z=>'<option value="'+z.id+'">'+esc(z.nombre)+'</option>').join('');
 renderPlan();
 $('#hist-lista').innerHTML=historial.length?[...historial].reverse().slice(0,100).map(h=>{
   const t=h.fecha===hoyStr()?(tareas.find(y=>y.id===h.tareaId)||tareas.find(y=>y.nombre===h.tarea&&zonaNombre(y.zona)===h.zona)):null;
   return '<div class="hist"><span>'+fmt(h.fecha)+'</span><b>'+esc(h.tarea)+'</b><span class="hint">'+esc(h.zona)+(h.quien?' · '+esc(h.quien):'')+'</span>'+(t&&hechaHoy(t)?'<button class="hecha hecha-ok mini-hecha" data-hecha="'+t.id+'" title="Pulsa para deshacer">✔ Hecha hoy</button>':'')+'</div>'}).join('')
  :'<p class="hint">Todavía no has marcado ninguna tarea como hecha.</p>';
}
function guardar(){store.set('zonas',zonas);store.set('tareas',tareas);store.set('historial',historial);render()}
document.addEventListener('click',e=>{
 const sd=e.target.closest('[data-semana-dia]'),md=e.target.closest('[data-mes-dia]');
 if(sd){semanaDiaSel=parseInt(sd.dataset.semanaDia)||0;renderPlan();const det=$('#semana-detalle');if(det)setTimeout(()=>det.scrollIntoView({behavior:'smooth',block:'start'}),60);return}
 if(md){mesDiaSel=parseInt(md.dataset.mesDia)||0;renderPlan();const det=$('#mes-detalle');if(det)setTimeout(()=>det.scrollIntoView({behavior:'smooth',block:'start'}),60);return}
 const h=e.target.closest('[data-hecha]'),d=e.target.closest('[data-del]'),
       ed=e.target.closest('[data-edit]'),dz=e.target.closest('[data-delzona]');
 if(h){const t=tareas.find(x=>x.id===h.dataset.hecha);if(!t||h.disabled)return;
   if(hechaHoy(t)){ /* deshacer: vuelve a negro y a tocar hoy */
     let anterior=t.ultimaAnterior||null;
     for(let i=historial.length-1;i>=0;i--){const x=historial[i];
       if(x.fecha===hoyStr()&&(x.tareaId===t.id||(x.tarea===t.nombre&&x.zona===zonaNombre(t.zona)))){
         if(anterior==null&&x.anterior!==undefined)anterior=x.anterior;
         historial.splice(i,1);break}}
     t.ultima=anterior||addDias(hoyStr(),-t.frec);
     if(diffDias(proxima(t),hoyStr())>0)t.ultima=addDias(hoyStr(),-t.frec); /* que vuelva a tocar hoy */
     delete t.ultimaAnterior;
     guardar();toast('↩ Deshecho: «'+t.nombre+'» vuelve a estar pendiente hoy.');return}
   t.ultimaAnterior=t.ultima||null;
   historial.push({fecha:hoyStr(),tarea:t.nombre,zona:zonaNombre(t.zona),quien:'Chemari',tareaId:t.id,anterior:t.ultimaAnterior});
   t.ultima=hoyStr();
   store.set('zonas',zonas);store.set('tareas',tareas);store.set('historial',historial);
   h.disabled=true;h.classList.add('hecha-ok');h.textContent='✔ ¡Hecha!';
   const card=h.closest('.tarea');if(card)card.classList.add('hecha-hoy');
   toast(felicitacion()+' ✔ '+t.nombre+' hecha. Próxima: '+fmt(proxima(t))+' Si te has equivocado, pulsa el botón verde para deshacer.',true);
   setTimeout(render,1500)}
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
 const blob=new Blob([JSON.stringify({zonas,tareas,historial,trucos_guardados:trucosGuardados},null,1)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download='myhome-copia-'+hoyStr()+'.json';a.click();URL.revokeObjectURL(a.href)};
$('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;
 f.text().then(txt=>{try{const d=JSON.parse(txt);
   if(!Array.isArray(d.zonas)||!Array.isArray(d.tareas))throw 0;
   zonas=d.zonas;tareas=d.tareas;historial=d.historial||[];if(Array.isArray(d.trucos_guardados)){trucosGuardados=d.trucos_guardados;store.set('trucos_guardados',trucosGuardados);renderTrucos()}guardar();toast('Copia restaurada');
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
window.MyHome={reload(){cargar();trucosGuardados=store.get('trucos_guardados',[]);render();renderTrucos()}};
cargar();render();

/* ===== Trucos: base fija sin conexión + IA Gemini ===== */
const TRUCOS=[
['Limpieza general','De arriba abajo y de dentro hacia fuera','Empieza por lo alto (estanterías, lámparas) y termina fregando el suelo, para no manchar lo ya limpio.'],
['Limpieza general','Quitar el polvo sin levantarlo','Pasa un paño de microfibra ligeramente húmedo: atrapa el polvo en vez de moverlo de sitio.'],
['Limpieza general','Zócalos y rodapiés','Se limpian en minutos con una toallita húmeda o un calcetín viejo en la mano, y la habitación parece otra.'],
['Limpieza general','Pomadas no: pomos y interruptores','Son lo que más se toca. Pásales un paño con un poco de jabón neutro una vez por semana.'],
['Limpieza general','Suelos de baldosa','Agua tibia con un chorro de jabón neutro. Mucho producto deja velo y el suelo se ensucia antes.'],
['Limpieza general','Suelos de madera o tarima','Mopa bien escurrida, casi seca. El exceso de agua hincha las juntas.'],
['Limpieza general','Aspirar antes de fregar','Siempre: si friegas sobre polvo y pelos, haces barro y lo repartes.'],
['Cocina','Encimera y fogones al momento','La grasa caliente sale con un paño; la grasa fría de días cuesta diez veces más.'],
['Cocina','Grasa pegada en la campana','Filtros en agua muy caliente con lavavajillas y un poco de bicarbonato, 20 minutos, y cepillo suave.'],
['Cocina','Horno sin productos fuertes','Pasta de bicarbonato con agua por las paredes, déjala actuar unas horas y retira con paño húmedo.'],
['Cocina','Microondas con vapor','Bol de agua con medio limón, 3-4 minutos a máxima potencia. El vapor ablanda la suciedad y quita olores.'],
['Cocina','Nevera sin olores','Un vasito de bicarbonato abierto en un estante absorbe olores. Cámbialo cada mes.'],
['Cocina','Fregadero de acero brillante','Bicarbonato con un paño húmedo, en el sentido del acero, aclara y seca: sin cal ni marcas.'],
['Cocina','Cal en el hervidor o cafetera','Agua con un chorro de vinagre blanco, hierve, deja actuar 20 minutos y aclara muy bien.'],
['Cocina','Tabla de cortar con olor','Frota medio limón con sal gruesa, aclara y seca de pie.'],
['Cocina','Sartenes con fondo quemado','Agua caliente con bicarbonato, hierve unos minutos y deja templar antes de fregar.'],
['Cocina','Bayetas y estropajos','Son el nido de bacterias de la cocina: cámbialos cada semana y déjalos secar extendidos, no hechos bola.'],
['Baños','Cal en grifos y ducha','Paño empapado en vinagre blanco sobre la cal, 30 minutos, retira y aclara. No usar en mármol ni piedra natural.'],
['Baños','Mampara sin marcas','Rasqueta el agua después de cada ducha: 20 segundos que ahorran la limpieza a fondo.'],
['Baños','Juntas de azulejos','Cepillo de dientes viejo con pasta de bicarbonato y agua. Aclara bien.'],
['Baños','Espejo que no se empaña','Un poco de espuma de afeitar extendida y retirada con paño seco crea una capa que retrasa el vaho.'],
['Baños','Desagüe lento','Retira pelos con un gancho o pinza antes de pensar en productos. Casi siempre es eso.'],
['Baños','Inodoro con sarro','Vinagre blanco por la noche dentro de la taza y cepillo por la mañana. Repite si hace falta.'],
['Baños','Toallas que huelen a humedad','Lávalas con menos detergente y un chorro de vinagre en el aclarado, y sécalas del todo antes de guardarlas.'],
['Ropa y colada','Separar por colores y tejidos','Blanco, color y oscuro por separado; toallas y sábanas aparte de la ropa delicada.'],
['Ropa y colada','Menos detergente, ropa más limpia','El exceso de detergente se queda en la fibra, huele mal y estropea la lavadora. La mitad de lo que crees suele bastar.'],
['Ropa y colada','Agua fría para casi todo','La ropa de diario sale igual de limpia a 30° y dura más. Reserva 60° para toallas, sábanas y ropa muy sucia.'],
['Ropa y colada','Camisas sin arrugas','Sácalas de la lavadora en cuanto acabe, sacúdelas y cuélgalas en percha a secar: plancha mínima.'],
['Ropa y colada','Ropa blanca amarillenta','Remojo con agua tibia, detergente y un poco de bicarbonato o percarbonato antes del lavado.'],
['Ropa y colada','Zapatillas en la lavadora','Dentro de una bolsa de red, agua fría y sin centrifugar fuerte. Secar al aire con papel dentro.'],
['Ropa y colada','Pelos en la ropa','Rodillo quitapelos o guante de goma húmedo frotando en una dirección.'],
['Ropa y colada','Cremalleras y botones','Lava con cremalleras cerradas y prendas del revés: menos enganchones y menos desgaste.'],
['Cristales y espejos','Cristales sin marcas','Agua con un chorro de vinagre y paño de microfibra. Seca con otro paño seco o papel de periódico.'],
['Cristales y espejos','Día nublado para los cristales','Con sol directo el producto se seca antes de tiempo y deja rayas.'],
['Cristales y espejos','Espejos del baño','Poco producto y paño seco al final. El exceso es lo que deja el velo.'],
['Olores','Ventilar cada día','Diez minutos de corriente por la mañana renuevan la casa más que cualquier ambientador.'],
['Olores','Cubo de basura','Bicarbonato en el fondo del cubo y bolsa bien cerrada. Lava el cubo una vez al mes.'],
['Olores','Sofá y cojines','Aspira, espolvorea bicarbonato, espera 30 minutos y aspira otra vez.'],
['Olores','Armarios','Un saquito de bicarbonato o café molido absorbe el olor a cerrado.'],
['Olores','Olor a fritura','Hierve agua con cáscara de limón o naranja mientras ventilas la cocina.'],
['Manchas','Regla de oro de las manchas','Actúa cuanto antes, retira el exceso sin frotar y trabaja de fuera hacia dentro para no extenderla.'],
['Manchas','Mancha de vino tinto','Sal gruesa encima enseguida para que absorba, luego agua fría. Nunca agua caliente: fija la mancha.'],
['Manchas','Mancha de grasa en ropa','Un poco de lavavajillas sobre la mancha, espera 10 minutos y a la lavadora.'],
['Manchas','Mancha de café o té','Agua fría a chorro por el revés de la tela cuanto antes.'],
['Manchas','Mancha de sangre','Siempre agua fría, nunca caliente. Jabón neutro y paciencia.'],
['Manchas','Mancha de tinta','Alcohol de farmacia con un algodón, dando toques sin frotar, sobre papel absorbente debajo.'],
['Manchas','Sudor en axilas','Pasta de bicarbonato con agua sobre la zona, 30 minutos antes de lavar.'],
['Electrodomésticos','Lavadora que huele mal','Lavado vacío a 60-90° con un vaso de vinagre o limpiador de lavadoras, y deja la puerta entreabierta entre lavados.'],
['Electrodomésticos','Goma de la lavadora','Seca el pliegue de la goma después de lavar: ahí nace el moho y el mal olor.'],
['Electrodomésticos','Filtro de la lavadora','Revisa el filtro inferior cada pocos meses: monedas, botones y pelusas acaban ahí.'],
['Electrodomésticos','Nevera eficiente','No la pegues a la pared ni metas comida caliente: consume menos y enfría mejor.'],
['Electrodomésticos','Congelador con escarcha','Descongela cuando la capa pase de medio centímetro: gasta menos y cabe más.'],
['Electrodomésticos','Aspiradora que no aspira','Casi siempre es filtro sucio o depósito lleno, no avería. Límpialos y recupera la fuerza.'],
['Electrodomésticos','Plancha con cal','Agua destilada si tu agua es dura, y vacía el depósito al terminar.'],
['Orden y casa','Un sitio para cada cosa','Si algo no tiene sitio fijo, siempre estará por medio. Asigna sitio antes de comprar cajas.'],
['Orden y casa','Regla de los dos minutos','Si una tarea de orden lleva menos de dos minutos, hazla en el momento en vez de apuntarla.'],
['Orden y casa','Entrada despejada','Llaves, cartera y correo con su sitio en la entrada: la casa parece ordenada desde la puerta.'],
['Orden y casa','Armario por temporadas','Guarda la ropa de la otra temporada en cajas etiquetadas: el armario respira y encuentras todo.'],
['Orden y casa','Cables sin líos','Bridas de velcro y una caja para cargadores. Etiqueta cada cable con su aparato.'],
['Orden y casa','Despensa a la vista','Lo que caduca antes, delante. Revisa fechas una vez al mes, como ya tienes en tus tareas.'],
];
const sinAcentos=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let trucosGuardados=store.get('trucos_guardados',[]);
function renderTrucos(){
 const q=sinAcentos(($('#trucos-buscar')||{}).value||'').trim();
 const coincide=t=>!q||sinAcentos(t.join(' ')).includes(q);
 let html='';
 const guardados=trucosGuardados.filter(t=>coincide(['Mis trucos guardados',t.titulo,t.texto]));
 if(guardados.length||!q){
  html+='<div class="card trucos-grupo"><h3>⭐ Mis trucos guardados ('+trucosGuardados.length+')</h3>'+
   (guardados.length?guardados.map(t=>'<div class="truco"><b>'+esc(t.titulo)+'</b><p>'+esc(t.texto)+'</p><button class="mini danger" data-deltruco="'+t.id+'">Borrar</button></div>').join('')
    :'<p class="hint">Todavía no has guardado trucos de la IA. Pregunta arriba y guarda los que te gusten.</p>')+'</div>';
 }
 const grupos={};
 TRUCOS.filter(coincide).forEach(t=>{(grupos[t[0]]=grupos[t[0]]||[]).push(t)});
 Object.keys(grupos).forEach(g=>{
  html+='<div class="card trucos-grupo"><h3>'+esc(g)+'</h3>'+
   grupos[g].map(t=>'<div class="truco"><b>'+esc(t[1])+'</b><p>'+esc(t[2])+'</p></div>').join('')+'</div>';
 });
 $('#trucos-lista').innerHTML=html||'<div class="card">Sin resultados para esa palabra. Prueba con otra, o pregúntaselo a la IA arriba.</div>';
}
document.addEventListener('click',e=>{
 const d=e.target.closest('[data-deltruco]');
 if(d){trucosGuardados=trucosGuardados.filter(t=>t.id!==d.dataset.deltruco);
  store.set('trucos_guardados',trucosGuardados);renderTrucos();toast('Truco borrado')}
 const g=e.target.closest('[data-guardartruco]');
 if(g){const t=trucosIA[parseInt(g.dataset.guardartruco)];if(!t)return;
  trucosGuardados.unshift({id:uid(),titulo:t.titulo,texto:t.texto});
  store.set('trucos_guardados',trucosGuardados);renderTrucos();
  g.textContent='⭐ Guardado';g.disabled=true;toast('Truco guardado en My Home')}
});
$('#trucos-buscar').addEventListener('input',renderTrucos);
/* IA con Gemini: clave solo en este móvil, nunca se sincroniza */
let trucosIA=[];
function claveGemini(){try{return localStorage.getItem(P+'gemini_key')||''}catch(e){return ''}}
function pintaClave(){$('#ia-clave-msg').textContent=claveGemini()?
 'Clave guardada solo en este móvil. Puedes preguntar a la IA.':
 'Todavía no hay clave en este móvil: pega tu clave de Gemini y pulsa «Guardar clave». Los trucos de abajo funcionan sin clave.'}
$('#ia-guardar-clave').onclick=()=>{
 const v=$('#ia-clave').value.trim();
 if(!/^(AIza[\w-]{20,}|AQ\.[\w-]{20,})$/.test(v)){$('#ia-clave-msg').textContent='Esa clave no parece de Gemini (debe empezar por AQ. o AIza).';return}
 localStorage.setItem(P+'gemini_key',v);$('#ia-clave').value='';pintaClave();toast('Clave guardada solo en este móvil')};
async function callGemini(prompt){
 const key=claveGemini();
 if(!key)throw new Error('SIN_CLAVE');
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
  {method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:.4,maxOutputTokens:4096}})});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(r.status===429?'Has llegado al límite gratuito de Gemini por ahora. Prueba más tarde.':((d.error&&d.error.message)||('Error '+r.status)));
 const txt=(((d.candidates||[])[0]||{}).content||{}).parts;
 return txt?txt.map(p=>p.text||'').join(''):'';
}
const REGLAS_IA='Eres un experto práctico en limpieza y cuidado de la casa. Responde en español, claro y breve, para Chemari. Solo consejos seguros: nunca recomiendes mezclar lejía con amoniaco, vinagre u otros productos, ni mezclas peligrosas; avisa de probar en zona poco visible cuando aplique. Nada de productos milagro.';
function muestraTrucosIA(lista){
 trucosIA=lista;
 $('#ia-resultado').innerHTML=lista.map((t,i)=>'<div class="truco ia-truco"><b>'+esc(t.titulo)+'</b><p>'+esc(t.texto)+'</p><button class="mini" data-guardartruco="'+i+'">⭐ Guardar este truco</button></div>').join('');
}
async function pideTrucosIA(prompt,espera){
 const box=$('#ia-resultado');
 if(!claveGemini()){box.innerHTML='<div class="card aviso">Falta tu clave de Gemini en este móvil. Pégala abajo y pulsa «Guardar clave en este móvil». Mientras tanto, los trucos recopilados de abajo funcionan sin clave.</div>';return}
 box.innerHTML='<p class="hint">'+espera+'</p>';
 try{
  const txt=await callGemini(prompt+'\nResponde SOLO con JSON válido, sin texto fuera: {"trucos":[{"titulo":"...","texto":"..."}]}. Cada texto, 1-3 frases prácticas.');
  const m=txt.match(/\{[\s\S]*\}/);
  const d=JSON.parse(m?m[0]:txt);
  const lista=(d.trucos||[]).filter(t=>t&&t.titulo&&t.texto).slice(0,8);
  if(!lista.length)throw new Error('La IA no devolvió trucos. Prueba otra vez.');
  muestraTrucosIA(lista);
 }catch(e){box.innerHTML='<div class="card aviso">No se pudo: '+esc(e.message)+'</div>'}
}
$('#ia-preguntar').onclick=()=>{
 const q=$('#ia-pregunta').value.trim();
 if(!q){toast('Escribe tu pregunta');return}
 pideTrucosIA(REGLAS_IA+'\nPregunta de Chemari: '+q+'\nDale de 1 a 4 trucos concretos para eso.','Preguntando a la IA…')};
$('#ia-nuevos').onclick=()=>{
 const yaTiene=TRUCOS.map(t=>t[1]).concat(trucosGuardados.map(t=>t.titulo)).join('; ');
 pideTrucosIA(REGLAS_IA+'\nDame 6 trucos actualizados y poco conocidos de limpieza de la casa, ropa/colada, cocina, baños, cristales, olores, manchas, electrodomésticos u orden, variados de apartado. No repitas estos que ya tiene: '+yaTiene,'Buscando trucos nuevos…')};
pintaClave();renderTrucos();

const _btnRetrasar=document.getElementById('retrasar-dia');if(_btnRetrasar)_btnRetrasar.onclick=()=>{if(confirm('¿Retrasar todo el calendario un día?')){tareas.forEach(t=>{if(t.ultima)t.ultima=addDias(t.ultima,1)});guardar();toast('Calendario retrasado un día.',true)}};
