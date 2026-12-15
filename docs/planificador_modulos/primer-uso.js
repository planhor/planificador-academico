(function(){
    'use strict';
    const modulos={
        dashboard:['Dashboard','Revisa el avance de la temporada y detecta qué falta por resolver.','Busca cuántos bloques faltan por asignar en Taller A.'],
        gestorSecciones:['Gestor Secciones','Carga y revisa la estructura académica antes de planificar.','Revisa que la fila de Taller A corresponda al nivel y jornada correctos.'],
        secciones:['Secciones','Organiza carreras, niveles y secciones por jornada.','Crea Nivel 1 y su sección ficticia Taller A.'],
        asignaturas:['Asignaturas','Define las asignaturas que necesitan bloques.','Agrega Introducción al Diseño y vincúlala al nivel o sección correspondiente.'],
        docentes:['Docentes','Registra docentes y su disponibilidad.','Agrega Docente Demo y revisa si puede trabajar el martes.'],
        fichaDocente:['Ficha Docente','Consulta el horario y la carga de un docente.','Busca Docente Demo y localiza el bloque de Taller A.'],
        salas:['Salas','Registra espacios, capacidad y disponibilidad.','Agrega Sala 101 y comprueba que su capacidad sirva para Taller A.'],
        planificacion:['Planificación','Asigna una sección, una asignatura, un docente y una sala a un bloque.','Ubica Taller A el martes a las 09:40 y revisa los topes antes de confirmar.'],
        organizarSalas:['Optimizador manual','Revisa alternativas para reorganizar bloques.','Compara una sala alternativa para Taller A antes de moverlo.'],
        vistaHorarios:['Vista Horarios','Consulta el horario resultante por sección, docente o sala.','Busca Taller A para comprobar dónde quedó su clase.'],
        reportes:['Reportes','Examina carga, ocupación y alertas de la planificación.','Busca un eventual cruce de dos clases en Sala 101.'],
        historial:['Historial','Revisa las acciones registradas en el espacio de trabajo.','Busca la acción que asignó el bloque de Taller A.']
    };
    const pasos=[
        ['Temporada','Revisa la temporada inicial. Puedes ajustar su nombre, año o fechas desde el editor existente.','temporadas','temporada'],
        ['Configuración','Revisa la jornada, grilla semanal actual, límites, presentación y motor. Los ajustes editables siguen en Configuración.','ajustes','ajustes'],
        ['Niveles y secciones',modulos.secciones[1],'secciones','secciones'],
        ['Asignaturas',modulos.asignaturas[1],'asignaturas','asignaturas'],
        ['Docentes',modulos.docentes[1],'docentes','docentes'],
        ['Salas',modulos.salas[1],'salas','salas'],
        ['Primer bloque',modulos.planificacion[1],'planificacion','planificacion'],
        ['Revisar el horario',modulos.vistaHorarios[1],'vistaHorarios','vistaHorarios']
    ];
    const ejemplo={temporada:'Primer semestre',ajustes:'Horario semanal base',dashboard:'Taller A · Pendiente de revisar',gestorSecciones:'Nivel 1 → Taller A',secciones:'Diseño · Nivel 1 · Taller A',asignaturas:'Introducción al Diseño',docentes:'Docente Demo · Martes disponible',fichaDocente:'Docente Demo · Taller A',salas:'Sala 101 · Capacidad 30',planificacion:'Taller A · Martes, 09:40',organizarSalas:'Alternativa · Sala 102',vistaHorarios:'Taller A · Martes, 09:40',reportes:'Sala 101 · Revisar posible tope',historial:'Acción · Bloque asignado'};
    function crear(opciones){
        const {identidad, ir, realizado}=opciones;
        const clave=()=>{const id=identidad();return id?'planhor.primerUso.v1:'+encodeURIComponent(id):null;};
        const local=new Map();
        function leer(){const k=clave(), respaldo=local.get(k)||{paso:0,visto:false,marcas:{}};try{return estado(k?JSON.parse(localStorage.getItem(k)):null)??respaldo;}catch{return respaldo;}}
        function estado(x){
            if(!x||!Number.isInteger(x.paso)||x.paso<0||x.paso>pasos.length)return null;
            const marcas={}; for(const [i,m] of Object.entries(x.marcas||{}))if(pasos[i]&&['hecho','omitido','guardado'].includes(m))marcas[i]=m;
            return {paso:x.paso,visto:x.visto===true,marcas};
        }
        function guardar(paso,marcas=leer().marcas){const k=clave(), actual={paso,visto:true,marcas};local.set(k,actual);try{if(k)localStorage.setItem(k,JSON.stringify(actual));}catch{   }}
        let destinoGuia=null, seguimiento=null;
        function seguirGuardado(accion,guardado){
            const s=leer();
            if(!destinoGuia||destinoGuia.clave!==clave()||destinoGuia.paso!==s.paso||pasos[s.paso]?.[2]!==accion)return null;
            const registro=seguimiento={...destinoGuia,estado:'pendiente'};
            destinoGuia=null;
            const terminar=ok=>{
                registro.estado=ok===true?'confirmado':'sin-confirmar';
                const actual=leer();
                if(ok===true&&seguimiento===registro&&registro.clave===clave()&&actual.paso===registro.paso)
                    guardar(actual.paso,{...actual.marcas,[actual.paso]:'guardado'});
            };
            registro.fin=Promise.resolve(guardado).then(terminar,()=>terminar(false));
            return registro;
        }
        const acciones=['Configurar temporada','Revisar y guardar ajustes','Abrir Secciones','Abrir Asignaturas','Abrir Docentes','Abrir Salas','Abrir Planificación','Ver el horario'];
        function imagen(tipo,etiqueta){
            return `<figure class="primer-uso-ejemplo" aria-label="Ejemplo ficticio">
                <figcaption>Ejemplo ficticio · no se guarda en tu planificación</figcaption>
                <div class="primer-uso-pizarra" data-ejemplo="${tipo}"><span class="primer-uso-marca">${ejemplo[tipo]||ejemplo.planificacion}</span>
                <span class="primer-uso-nota"><span aria-hidden="true">↖ </span>${etiqueta}</span></div>${['planificacion','vistaHorarios','fichaDocente'].includes(tipo)?'<table class="primer-uso-mini-grilla" aria-label="Extracto del horario ficticio"><thead><tr><th scope="col">Hora</th><th scope="col">Lunes</th><th scope="col">Martes</th></tr></thead><tbody><tr><th scope="row">09:40</th><td>Libre</td><td>Taller A · Sala 101</td></tr></tbody></table>':''}</figure>`;
        }
        function montar(root,{modo='manual',tab='dashboard',cerrar,cargarManual}){
            const cuerpo=root.querySelector('#ayuda-primer-uso');
            const manual=root.querySelector('.help-content');
            const cambiarManual=()=>{cargarManual();for(const s of manual.children) s.hidden=s===cuerpo; manual.scrollTop=0; const h=root.querySelector('#ayuda-flujo h4');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}};
            const mostrar=()=>{for(const s of manual.children)s.hidden=s!==cuerpo; manual.scrollTop=0;};
            const pintar=(m,t=tab,{foco=true}={})=>{
                const info=modulos[t]||modulos.dashboard, s=leer(), p=s.paso;
                mostrar();
                const barra=`<div class="primer-uso-acciones"><button class="btn" data-guia="indice">Primeros pasos</button><button class="btn" data-guia="modulo">Ayuda de esta app</button><button class="btn" data-guia="manual">Manual de Planhor</button></div>`;
                let detalle='';
                if(m==='modulo') detalle=`<h4>${info[0]}</h4><p>${info[1]}</p>${imagen(t,info[2])}`;
                else if(m==='practica'){
                    detalle=`<h4>Práctica: tu primer horario</h4><p>Trabaja con Taller A en este ejemplo. Tus datos no cambian.</p><div class="primer-uso-acciones"><button class="btn btn-primary" data-guia="demo-seccion">1. Crear sección de ejemplo</button><button class="btn" data-guia="demo-bloque" disabled>2. Asignar el bloque</button><button class="btn" data-guia="demo-ver" disabled>3. Ver horario</button></div><div data-practica role="status">Empieza por crear Taller A.</div>`;
                }else if(m==='paso'&&p<pasos.length){
                    const [titulo,descripcion,accion,tipo]=pasos[p];
                    const registro=seguimiento?.clave===clave()&&seguimiento?.paso===p?seguimiento:null;
                    const pendiente=registro?.estado==='pendiente';
                    const sinConfirmar=registro?.estado==='sin-confirmar';
                    const estadoPaso=p<2?(!pendiente&&!sinConfirmar&&(s.marcas[p]==='guardado'||s.marcas[p]==='hecho')?(p===0?'Temporada guardada.':'Ajustes guardados.'):''):realizado?.(accion)||'';
                    detalle=`<p class="primer-uso-progreso">Paso ${p+1} de ${pasos.length}</p><h4>${titulo}</h4><p>${descripcion}</p>${imagen(tipo,p===1?'Revisa también Temas y Motor.':'Busca este resultado antes de seguir.')}
                    <p role="status" ${pendiente?'data-guia-espera':''}>${pendiente?'Guardando…':sinConfirmar?'No se pudo confirmar el guardado. Revisa el estado de sincronización o vuelve a intentarlo.':estadoPaso?'✓ '+estadoPaso:''}</p>
                    <div class="primer-uso-acciones">${pendiente?'':estadoPaso?`<button data-guia="avanzar" class="btn btn-primary">${p===pasos.length-1?'Terminar recorrido':'Continuar'}</button>`:`<button data-guia="ir" class="btn btn-primary">${acciones[p]}</button><button data-guia="saltar" class="btn">Saltar por ahora</button>`}${p&&!pendiente?'<button data-guia="atras" class="btn">Atrás</button>':''}</div>`;
                }else{
                    const pendientes=pasos.map((_,i)=>i).filter(i=>s.marcas[i]!=='hecho');
                    detalle=`<h4>Configura Planhor y crea tu primer horario</h4><p>Empieza con el horario semanal base. Configura la temporada, revisa tus ajustes y aprende a llevar una clase desde Secciones hasta Vista Horarios.</p><div class="primer-uso-acciones">${p<pasos.length?`<button class="btn btn-primary" data-guia="continuar">${p?'Continuar guía':'Comenzar guía'}</button>`:pendientes.length?`<button class="btn btn-primary" data-guia="pendientes">Revisar pendientes (${pendientes.length})</button>`:'<span>Guía completada.</span>'}<button class="btn" data-guia="repetir">Repetir recorrido</button><button class="btn" data-guia="practicar">Practicar con un ejemplo</button></div>${imagen('planificacion','Prueba sin tocar tus datos.')}`;
                }
                cuerpo.innerHTML=barra+detalle;
                const titulo=cuerpo.querySelector('h4');titulo.tabIndex=-1;if(foco)titulo.focus({preventScroll:true});
                const espera=cuerpo.querySelector('[data-guia-espera]');
                if(espera)seguimiento.fin.then(()=>{if(espera.isConnected&&!cuerpo.hidden&&!root.classList.contains('closing'))pintar('paso',t,{foco:cuerpo.contains(document.activeElement)});});
                cuerpo.onclick=async e=>{
                    const a=e.target.closest('[data-guia]')?.dataset.guia;
                    if(a==='manual') return cambiarManual();
                    if(a==='indice'||a==='modulo') return pintar(a,t);
                    if(a==='continuar'){guardar(leer().paso);return pintar('paso',t);}
                    if(a==='repetir'){destinoGuia=null;seguimiento=null;guardar(0,{});return pintar('paso',t);}
                    if(a==='pendientes'){const i=pasos.findIndex((_,i)=>s.marcas[i]!=='hecho');if(i>=0){guardar(i);return pintar('paso',t);}}
                    if(a==='practicar') return pintar('practica',t);
                    if(a==='atras'||a==='avanzar'||a==='saltar'){
                        destinoGuia=null;
                        guardar(p+(a==='atras'?-1:1),a==='atras'?s.marcas:{...s.marcas,[p]:a==='saltar'?'omitido':'hecho'});return pintar('paso',t);
                    }
                    if(a==='ir'&&pasos[p]){guardar(p);destinoGuia={clave:clave(),paso:p};await cerrar({devolverFoco:false});ir(pasos[p][2]);return;}
                    const salida=cuerpo.querySelector('[data-practica]');
                    if(!salida)return;
                    if(a==='demo-seccion'){salida.innerHTML=imagen('secciones','Sección ficticia lista. Ahora asigna el bloque.');cuerpo.querySelector('[data-guia="demo-bloque"]').disabled=false;}
                    if(a==='demo-bloque'){salida.innerHTML=imagen('planificacion','Taller A quedó asignado a Sala 101.');cuerpo.querySelector('[data-guia="demo-ver"]').disabled=false;}
                    if(a==='demo-ver')salida.innerHTML=imagen('vistaHorarios','Comprueba la clase en el horario de la sección.');
                };
            };
            root.querySelector('[data-abrir-primer-uso]').addEventListener('click',e=>{e.preventDefault();pintar('indice');});
            root.querySelectorAll('.help-nav a:not([data-abrir-primer-uso])').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();cambiarManual();const destino=root.querySelector(a.getAttribute('href'));if(destino)manual.scrollTop+=destino.getBoundingClientRect().top-manual.getBoundingClientRect().top;}));
            if(modo!=='manual') pintar(modo); else cambiarManual();
        }
        return { montar, leer, guardar, seguirGuardado, etiqueta:tab=>(modulos[tab]||modulos.dashboard)[0] };
    }
    window.PlanhorPrimerUso={crear};
})();
