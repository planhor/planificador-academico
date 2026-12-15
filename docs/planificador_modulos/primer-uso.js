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
        ['Perfil y país','Configura tu nombre visible y el país de referencia.','perfil','ajustes'],
        ['Límites de planificación','Define topes docentes, descanso y sábado.','limites','ajustes'],
        ['Auto-planificación','Revisa la estrategia y las condiciones que usará la app.','auto','ajustes'],
        ['Motor de planificación','Compara los motores y elige cuál usar por defecto.','motor','ajustes'],
        ['Especialidades','Revisa la lista antes de registrar carreras y docentes. Agrega las que falten o confirma que la lista actual te sirve.','ajustes','ajustes'],
        ['Niveles y secciones',modulos.secciones[1],'secciones','secciones'],
        ['Asignaturas',modulos.asignaturas[1],'asignaturas','asignaturas'],
        ['Docentes',modulos.docentes[1],'docentes','docentes'],
        ['Salas',modulos.salas[1],'salas','salas'],
        ['Primer bloque',modulos.planificacion[1],'planificacion','planificacion'],
        ['Revisar el horario',modulos.vistaHorarios[1],'vistaHorarios','vistaHorarios']
    ];
    const ejemplo={temporada:'Primera temporada',ajustes:'Horario semanal base',dashboard:'Taller A · Pendiente de revisar',gestorSecciones:'Nivel 1 → Taller A',secciones:'Diseño · Nivel 1 · Taller A',asignaturas:'Introducción al Diseño',docentes:'Docente Demo · Martes disponible',fichaDocente:'Docente Demo · Taller A',salas:'Sala 101 · Capacidad 30',planificacion:'Taller A · Martes, 09:40',organizarSalas:'Alternativa · Sala 102',vistaHorarios:'Taller A · Martes, 09:40',reportes:'Sala 101 · Revisar posible tope',historial:'Acción · Bloque asignado'};
    function crear(opciones){
        const {identidad, ir, realizado}=opciones;
        const barra=document.getElementById('guiaBarra');
        const grupo=barra?.parentElement;
        const app=barra?.closest('#appRoot');
        const cabecera=grupo?.querySelector('.app-header');
        function medirBarra(){
            if(!app||!cabecera)return;
            const tope=parseFloat(getComputedStyle(grupo).top)||0;
            app.style.setProperty('--guia-tope',`${tope+cabecera.offsetHeight}px`);
            app.style.setProperty('--guia-alto',`${barra.offsetHeight}px`);
        }
        if(barra&&cabecera&&typeof ResizeObserver!=='undefined'){
            const observador=new ResizeObserver(medirBarra);observador.observe(barra);observador.observe(cabecera);
            window.addEventListener('resize',medirBarra);
        }
        const pasosConfiguracion=['perfil','limites','auto','motor'];
        const pasosConVentana=['temporadas','ajustes',...pasosConfiguracion];
        const clave=(version='v3')=>{const id=identidad();return id?`planhor.primerUso.${version}:`+encodeURIComponent(id):null;};
        const local=new Map();
        function leer(){
            const k=clave(), respaldo=local.get(k)||{paso:0,visto:false,marcas:{}};
            try{
                const nuevo=estado(k?JSON.parse(localStorage.getItem(k)):null);
                if(nuevo||local.has(k)||!k)return nuevo??respaldo;
                const anterior=estado(JSON.parse(localStorage.getItem(clave('v2'))));
                if(!anterior)return respaldo;
                return {paso:anterior.paso?1:0,visto:anterior.visto,marcas:Object.fromEntries(Object.entries(anterior.marcas).filter(([i])=>Number(i)<8).map(([i,m])=>[Number(i)?Number(i)+pasosConfiguracion.length:0,m]))};
            }catch{return respaldo;}
        }
        function estado(x){
            if(!x||!Number.isInteger(x.paso)||x.paso<0||x.paso>pasos.length)return null;
            const marcas={}; for(const [i,m] of Object.entries(x.marcas||{}))if(pasos[i]&&['hecho','omitido','guardado'].includes(m))marcas[i]=m;
            return {paso:x.paso,visto:x.visto===true,marcas};
        }
        function guardar(paso,marcas=leer().marcas){const k=clave(), actual={paso,visto:true,marcas};local.set(k,actual);try{if(k)localStorage.setItem(k,JSON.stringify(actual));}catch{   }}
        let enPantalla=null, nota=null, ancla=null;
        const instrucciones={
            temporadas:'Revisa el nombre, año y fechas de la temporada. Si cambias algo, guarda antes de continuar.',
            perfil:'Elige el nombre que verá tu equipo y el país de referencia del calendario.',
            limites:'Revisa el máximo diario y por temporada, el descanso mínimo y el último bloque del sábado.',
            auto:'Elige una estrategia y revisa qué recursos y tipos de bloques puede incluir la auto-planificación.',
            motor:'Abre Configurar motor para comparar las opciones y guardar la que prefieras.',
            ajustes:'Agrega las especialidades que falten o confirma que la lista está lista.',
            secciones:'Crea o revisa una carrera, luego su nivel y una sección. Si ya los importaste, comprueba que estén en esta temporada.',
            asignaturas:'Crea o importa una asignatura y vincúlala al nivel o a la sección que vas a planificar.',
            docentes:'Registra o revisa el docente, su especialidad, disponibilidad y las asignaturas que puede dictar.',
            salas:'Registra o revisa la sala física, su capacidad y tipo.',
            planificacion:'Elige una sección, abre Modo Planificación y asigna una clase a un bloque libre.',
            vistaHorarios:'Busca la sección y comprueba en la grilla el día, la hora, el docente y la sala del bloque.'
        };
        function quitarNota(){
            nota?.remove();nota=null;ancla?.classList.remove('guia-objetivo');ancla=null;
            if(barra)barra.hidden=true;
            document.querySelector('#modalOverlay.guia-modal-activo')?.classList.remove('guia-modal-activo');
            medirBarra();
        }
        function pausar(){enPantalla=null;quitarNota();}
        function firmaFormulario(modal){
            return JSON.stringify([
                Array.from(modal.querySelectorAll('input,select,textarea'),el=>[el.id,el.value,el.checked]),
                modal.querySelector('#cfgEspecialidades')?.dataset.listaEspecialidades||''
            ]);
        }
        function cambiosSinGuardar(g){
            return !!(g?.modal?.isConnected&&!g.modal.classList.contains('closing')&&firmaFormulario(g.modal)!==g.firmaInicial);
        }
        function avisarBorrador(){
            if(nota?.isConnected)nota.querySelector('[role="status"]').textContent='Hay cambios sin guardar. Usa Guardar en esta ventana o cancela los cambios explícitamente antes de avanzar.';
        }
        function pintarEnPantalla({enfocar=false,desplazar=false}={}){
            const g=enPantalla;
            if(!g||g.clave!==clave()){pausar();return;}
            if(g.pausado)return;
            const [titulo,,accion]=pasos[g.paso];
            const pendiente=g.estado==='pendiente', fallido=g.estado==='sin-confirmar';
            const destino=opciones.objetivo?.(accion,g.borrador||fallido);
            const modal=destino?.closest('#modalOverlay');
            if(modal&&g.modal!==modal){g.modal=modal;g.firmaInicial=firmaFormulario(modal);}
            if(!barra)return;
            let listo=accion==='ajustes'||pasosConfiguracion.includes(accion)?g.estado==='confirmado':!!realizado?.(accion);
            if(pendiente||fallido)listo=false;
            const mensaje=pendiente?'Guardando…':fallido?'No se confirmó el guardado. Revisa la sincronización y vuelve a intentar.':g.borrador&&!listo?'Borrador listo. Pulsa Guardar cambios para aplicar la lista.':listo?(accion==='ajustes'?'Puedes agregar o quitar especialidades desde el menú de Configuración.':pasosConfiguracion.includes(accion)?'Ajuste guardado. Puedes cambiarlo más adelante en Configuración.':realizado?.(accion)):instrucciones[accion];
            if(!nota||!nota.isConnected){
                quitarNota();nota=document.createElement('aside');nota.className='guia-en-pantalla';nota.setAttribute('aria-label','Recorrido de primer uso');nota.tabIndex=-1;
                barra.append(nota);
            }
            barra.hidden=false;
            document.querySelector('#modalOverlay.guia-modal-activo')?.classList.toggle('guia-modal-activo',!!modal);
            modal?.classList.add('guia-modal-activo');
            if(ancla!==destino){ancla?.classList.remove('guia-objetivo');ancla=destino;ancla?.classList.add('guia-objetivo');}
            nota.innerHTML=`<strong>Paso ${g.paso+1} de ${pasos.length} · ${titulo}</strong><p role="status"></p><div class="primer-uso-acciones">${listo?`<button type="button" class="btn btn-primary" data-directo="siguiente">${g.paso===pasos.length-1?'Terminar recorrido':accion==='ajustes'?'Ir a Secciones':'Continuar'}</button>`:!pendiente&&accion==='ajustes'&&!g.borrador&&!fallido&&destino&&opciones.hayEspecialidades?.()?'<button type="button" class="btn" data-directo="revisada">La lista ya está lista</button>':!pendiente&&!destino&&pasosConVentana.includes(accion)?'<button type="button" class="btn" data-directo="abrir">Volver a abrir</button>':!pendiente&&!pasosConVentana.includes(accion)?'<button type="button" class="btn" data-directo="comprobar">Comprobar este paso</button>':''}${pendiente?'':'<button type="button" class="btn" data-directo="saltar">Saltar por ahora</button>'}<button type="button" class="btn" data-directo="pausar">Pausar guía</button></div>`;
            nota.querySelector('[role="status"]').textContent=mensaje;

            nota.querySelectorAll('.btn').forEach(btn=>btn.classList.add('btn-sm'));
            if(accion==='ajustes'&&g.borrador&&destino){
                const otra=document.createElement('button');otra.type='button';otra.className='btn btn-sm';otra.dataset.directo='otra';otra.textContent='Agregar otra';nota.querySelector('.primer-uso-acciones').prepend(otra);
            }
            nota.onclick=e=>{
                const a=e.target.closest('[data-directo]')?.dataset.directo;
                if(a==='otra'){const agregar=document.getElementById('cfgAgregarEspecialidad');agregar?.scrollIntoView({block:'nearest'});agregar?.click();return;}
                if(a==='pausar'){g.pausado=true;quitarNota();destino?.focus({preventScroll:true});return;}
                if(a==='comprobar')return pintarEnPantalla({enfocar:true});
                if(['siguiente','saltar','revisada','abrir'].includes(a)&&cambiosSinGuardar(g))return avisarBorrador();
                if(a==='abrir'){ir(accion);return pintarEnPantalla({enfocar:true,desplazar:true});}
                if(a==='revisada'&&opciones.hayEspecialidades?.()&&!g.borrador&&!g.estado){g.estado='confirmado';return pintarEnPantalla({enfocar:true});}
                if(a!=='siguiente'&&a!=='saltar')return;
                if(a==='siguiente'&&!listo)return;
                const siguiente=g.paso+1;
                guardar(siguiente,{...leer().marcas,[g.paso]:a==='saltar'?'omitido':'hecho'});
                if(siguiente===pasos.length){pausar();opciones.fin?.();return;}
                opciones.cerrarDestino?.(accion);iniciarEnPantalla(siguiente);
            };
            medirBarra();
            if(enfocar)(desplazar&&destino?destino:nota).focus({preventScroll:true});
        }
        function iniciarEnPantalla(p,reanudar=false){
            if(!pasos[p])return;
            if(reanudar&&enPantalla?.paso===p&&enPantalla.clave===clave()){
                enPantalla.pausado=false;
                if(!opciones.objetivo?.(pasos[p][2],enPantalla.borrador)&&!enPantalla.estado)ir(pasos[p][2]);
            }else{
                pausar();guardar(p);enPantalla={clave:clave(),paso:p};ir(pasos[p][2]);
            }
            pintarEnPantalla({enfocar:true,desplazar:true});
        }
        function especialidadEnBorrador(){
            if(!enPantalla||pasos[enPantalla.paso]?.[2]!=='ajustes'||enPantalla.clave!==clave())return;
            enPantalla.borrador=true;enPantalla.estado=null;pintarEnPantalla({enfocar:true,desplazar:true});
        }
        function alCambiarModal(){
            if(!enPantalla)return;
            if(!document.querySelector('#modalOverlay'))enPantalla.borrador=false;
            pintarEnPantalla();
        }
        function guardadoEnPantalla(accion,guardado,detalle){
            const g=enPantalla;
            if(!g||g.clave!==clave()||pasos[g.paso][2]!==accion)return false;
            if(accion==='ajustes'&&!detalle?.especialidadesEditadas&&g.estado!=='sin-confirmar')return false;
            g.estado='pendiente';g.borrador=false;
            Promise.resolve(guardado).then(ok=>ok===true,()=>false).then(ok=>{
                if(enPantalla!==g||g.clave!==clave())return;
                g.estado=ok?'confirmado':'sin-confirmar';pintarEnPantalla();
            });
            return true;
        }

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
                }else{
                    const pendientes=pasos.map((_,i)=>i).filter(i=>s.marcas[i]!=='hecho');
                    detalle=`<h4>Configura Planhor y crea tu primer horario</h4><p>Empieza con el horario semanal base. Configura la temporada, revisa tus ajustes y aprende a llevar una clase desde Secciones hasta Vista Horarios.</p><div class="primer-uso-acciones">${p<pasos.length?`<button class="btn btn-primary" data-guia="continuar">${p?'Continuar guía':'Comenzar guía'}</button>`:pendientes.length?`<button class="btn btn-primary" data-guia="pendientes">Revisar pendientes (${pendientes.length})</button>`:'<span>Guía completada.</span>'}<button class="btn" data-guia="repetir">Repetir recorrido</button><button class="btn" data-guia="practicar">Practicar con un ejemplo</button></div>${imagen('planificacion','Prueba sin tocar tus datos.')}`;
                }
                cuerpo.innerHTML=barra+detalle;
                const titulo=cuerpo.querySelector('h4');titulo.tabIndex=-1;if(foco)titulo.focus({preventScroll:true});

                cuerpo.onclick=async e=>{
                    const a=e.target.closest('[data-guia]')?.dataset.guia;
                    if(a==='manual') return cambiarManual();
                    if(a==='indice'||a==='modulo') return pintar(a,t);
                    if(a==='continuar'||a==='repetir'||a==='pendientes'){
                        if(cambiosSinGuardar(enPantalla)){
                            await cerrar({devolverFoco:false});
                            if(enPantalla){enPantalla.pausado=false;pintarEnPantalla({enfocar:true,desplazar:true});avisarBorrador();}
                            return;
                        }
                        let i=leer().paso;
                        if(a==='repetir'){guardar(0,{});i=0;}
                        if(a==='pendientes')i=pasos.findIndex((_,j)=>s.marcas[j]!=='hecho');
                        if(i>=0&&pasos[i]){const cuenta=clave();await cerrar({devolverFoco:false});if(cuenta===clave())iniciarEnPantalla(i,a==='continuar');}return;
                    }
                    if(a==='practicar') return pintar('practica',t);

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
        return { montar, leer, guardar, alCambiarModal, guardadoEnPantalla, especialidadEnBorrador, pausar, etiqueta:tab=>(modulos[tab]||modulos.dashboard)[0] };
    }
    window.PlanhorPrimerUso={crear};
})();
