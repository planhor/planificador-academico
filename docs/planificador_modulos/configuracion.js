(function(){
    function createConfiguracion(ctx){
        const getData = ctx.getData;
        const AUTOR_PROYECTO='Equipo de Planhor';
        const SITIO_PROYECTO='https://planhor.github.io/planificador-academico/';

        function resumenMemoriaPlanificacion(){
            const data=getData();
            const senales=Array.isArray(data.configuracion?.memoriaPlanificacion?.senales)?data.configuracion.memoriaPlanificacion.senales:[];
            const labelTipo={
                bloque_auto_fijado:'Bloques fijados',
                bloque_auto_movido:'Bloques movidos',
                docente_corregido:'Docentes corregidos',
                sala_corregida:'Salas corregidas',
                solver_optimizacion_aplicada:'Optimizaciones aplicadas',
                auto_general_omitida:'Omisiones Auto-general',
                auto_general_estrategia_aceptada:'Estrategias aceptadas'
            };
            const grupos=new Map();
            senales.forEach(s=>{
                const key=s.asignaturaId||(s.tipo==='solver_optimizacion_aplicada'?'solver_optimizacion':'sin_asignatura');
                if(!grupos.has(key)){
                    const asig=data.asignaturas.find(a=>a.id===s.asignaturaId);
                    grupos.set(key,{
                        asignaturaId:s.asignaturaId||'',
                        asignatura:asig?[asig.codigo,asig.nombre].filter(Boolean).join(' · '):(s.tipo==='solver_optimizacion_aplicada'?'Solver de optimización':(s.asignaturaId||'Sin asignatura')),
                        total:0,
                        tipos:{},
                        ultima:s.ts||''
                    });
                }
                const g=grupos.get(key);
                g.total++;
                g.tipos[s.tipo]=(g.tipos[s.tipo]||0)+1;
                if((s.ts||'')>g.ultima) g.ultima=s.ts||g.ultima;
            });
            const filas=[...grupos.values()].sort((a,b)=>b.total-a.total||a.asignatura.localeCompare(b.asignatura));
            return {senales,filas,labelTipo};
        }

        function abrirAyudaApp(opciones={}){
            const existente=document.getElementById('helpOverlay');
            if(existente) existente.remove();
            const origen=document.activeElement;
            const cont=document.createElement('div');
            cont.id='helpOverlay';
            cont.className='modal-overlay help-overlay'+(opciones.retornoGuardado?' ayuda-retorno-guardado':'');
            cont.innerHTML=`
                <div class="modal modal-wide help-modal" role="dialog" aria-modal="true" aria-labelledby="planhorAyudaTitulo">
                    <div class="modal-header help-header">
                        <div>
                            <h3 id="planhorAyudaTitulo">Ayuda de Planificador Académico</h3>
                            <p>Guía práctica para cargar datos, planificar, optimizar, revisar y respaldar tu trabajo.</p>
                        </div>
                        <button class="floating-close" id="btnCerrarAyuda" data-window-close type="button" aria-label="Cerrar ventana" title="Cerrar ventana"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
                    </div>
                    <div class="help-layout">
                        <nav class="help-nav">
                            <a href="#ayuda-primer-uso" data-abrir-primer-uso>Primeros pasos</a>
                            <a href="#ayuda-flujo">Flujo recomendado</a>
                            <a href="#ayuda-configuracion">Configuración</a>
                            <a href="#ayuda-secciones">Secciones</a>
                            <a href="#ayuda-asignaturas">Asignaturas</a>
                            <a href="#ayuda-docentes">Docentes</a>
                            <a href="#ayuda-salas">Salas</a>
                            <a href="#ayuda-gestor">Gestor Secciones</a>
                            <a href="#ayuda-planificador">Planificador</a>
                            <a href="#ayuda-automatico">Auto-planificación</a>
                            <a href="#ayuda-solver">Solver</a>
                            <a href="#ayuda-reportes">Reportes</a>
                            <a href="#ayuda-respaldos">Respaldos</a>
                            <a href="#ayuda-buenas">Buenas prácticas</a>
                        </nav>
                        <div class="help-content">
                            <section id="ayuda-primer-uso" hidden></section>
                            <template id="ayuda-manual-plantilla">
                            <section id="ayuda-flujo">
                                <h4>Flujo recomendado de trabajo</h4>
                                <p>Para evitar inconsistencias, trabaja siempre desde la estructura base hacia la planificación.</p>
                                <ol>
                                    <li>Define temporada, áreas/especialidades y reglas generales en Configuración.</li>
                                    <li>Crea o importa carreras, niveles, jornadas y secciones.</li>
                                    <li>Carga asignaturas y relaciónalas con carrera, nivel y sección cuando corresponda.</li>
                                    <li>Carga docentes, especialidades, asignaturas que pueden dictar y disponibilidad.</li>
                                    <li>Carga salas, capacidad y tipo de espacio.</li>
                                    <li>Revisa Dashboard y Reportes antes de planificar.</li>
                                    <li>Planifica manualmente los casos delicados y usa auto-planificación para acelerar el resto.</li>
                                    <li>Optimiza, revisa escenarios y aplica solo cuando la propuesta sea coherente.</li>
                                    <li>Exporta reportes o respaldo JSON al terminar una versión importante.</li>
                                </ol>
                            </section>

                            <section id="ayuda-configuracion">
                                <h4>Configuración</h4>
                                <p>Aquí defines reglas globales que afectan el comportamiento de la app.</p>
                                <h5>Crear especialidades</h5>
                                <p>Revisa las especialidades antes de registrar carreras y docentes. Para agregarlas manualmente:</p>
                                <ol>
                                    <li>Abre <strong>Configuración</strong> y busca la sección <strong>Especialidades</strong>.</li>
                                    <li>Revisa los nombres existentes. Pulsa <strong>+ Agregar especialidad</strong>, escribe el nombre y elige <strong>Agregar a la lista</strong>. Si ya existe, Planhor te avisa. Repite el proceso para las demás.</li>
                                    <li>Pulsa <strong>Guardar cambios</strong> en Configuración para aplicar la lista. Después puedes seleccionar una especialidad al registrar carreras o docentes.</li>
                                </ol>
                                <p>En una carrera, <strong>Área</strong> y <strong>Especialidad</strong> son campos distintos: el área agrupa carreras en Secciones y Planificación; la especialidad se elige por separado. Una nueva área escrita al guardar una carrera puede incorporarse a la lista; algunas áreas también pueden agregarse desde el Gestor. Revisa la lista antes de añadirlas manualmente.</p>
                                <ul>
                                    <li><strong>Bloques diarios máximos:</strong> carga total máxima diaria del docente. Incluye bloques presenciales y virtuales.</li>
                                    <li><strong>Bloques máximos por temporada:</strong> tope de carga docente para la temporada activa.</li>
                                    <li><strong>Horas de descanso:</strong> mínimo entre el último bloque de un día y el primero del siguiente para un docente.</li>
                                    <li><strong>Sábado hasta bloque:</strong> límite general para planificación de sábado, salvo reglas específicas ya modeladas.</li>
                                    <li><strong>Criterios del solver:</strong> permite decidir qué pesa más al optimizar: topes, compactación, ventanas, recursos, virtuales, etc.</li>
                                    <li><strong>Memoria:</strong> registra señales de correcciones y optimizaciones aplicadas para orientar futuras propuestas.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> si quieres proteger más a los estudiantes, sube Ventanas estudiantes y Compactación asignatura. Si estás cerrando una planificación, sube Topes duros y Salas definitivas.</p>
                            </section>

                            <section id="ayuda-secciones">
                                <h4>Secciones, carreras, niveles y jornadas</h4>
                                <p>La pestaña Secciones construye la base sobre la que se asignan asignaturas y horarios.</p>
                                <ul>
                                    <li><strong>Carrera:</strong> conserva el plan completo cuando exista, por ejemplo IEL-IEL-2 o IEL-IEL-1.</li>
                                    <li><strong>Nivel:</strong> representa la temporada académica, por ejemplo N1, N2, N7.</li>
                                    <li><strong>Jornada:</strong> Día o Noche. Esto ayuda a filtrar y evita mezclar secciones diurnas y vespertinas.</li>
                                    <li><strong>Sección regular:</strong> se planifica directamente.</li>
                                    <li><strong>Sección fusionada/heredada:</strong> puede consumir asignaturas dictadas desde una sección madre.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> D-IEL-N1-P2-C27 puede dictar una asignatura que D-IEL-N1-P2-C28(F) ve como heredada.</p>
                            </section>

                            <section id="ayuda-asignaturas">
                                <h4>Asignaturas</h4>
                                <p>Las asignaturas concentran horas, modalidad, tipo, área y criterios de planificación.</p>
                                <ul>
                                    <li><strong>Horas presenciales:</strong> bloques que requieren sala/docente en horario presencial.</li>
                                    <li><strong>Horas virtuales:</strong> bloques de autoaprendizaje. No son asignaturas online; son bloques virtuales de una asignatura.</li>
                                    <li><strong>Online TEAMS:</strong> asignatura remota, normalmente sábado en la mañana.</li>
                                    <li><strong>Electivas:</strong> se reconocen desde el programa/código ELEC del gestor, no por azar.</li>
                                    <li><strong>Crítica con ayudantía:</strong> debe entenderse como subperfil de una asignatura crítica.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> una asignatura práctica puede tener horas presenciales y virtuales; eso no la convierte automáticamente en semipresencial.</p>
                            </section>

                            <section id="ayuda-docentes">
                                <h4>Docentes</h4>
                                <p>Los docentes se usan para disponibilidad, carga, reportes, ficha docente y auto-planificación.</p>
                                <ul>
                                    <li>Registra nombre, apellido, especialidad, contrato y asignaturas que puede dictar.</li>
                                    <li>Completa disponibilidad antes de usar auto-planificación.</li>
                                    <li>Usa perfiles de idoneidad: preferente, apto o apoyo.</li>
                                    <li>Docente NN sirve para bosquejar horarios cuando aún no conoces el docente definitivo.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> si un docente de referencia puede dictar EEA401 y EEA402, esas asignaturas deben estar asociadas para que el sistema lo proponga correctamente.</p>
                            </section>

                            <section id="ayuda-salas">
                                <h4>Salas y espacios</h4>
                                <p>Las salas ayudan a validar capacidad, disponibilidad y tipo de espacio.</p>
                                <ul>
                                    <li><strong>Sala de Clases:</strong> espacio lectivo general.</li>
                                    <li><strong>Laboratorio de Computación:</strong> espacio con computadores.</li>
                                    <li><strong>Laboratorio de Especialidad:</strong> espacio técnico especializado.</li>
                                    <li><strong>Taller de Especialidad:</strong> espacio práctico/taller.</li>
                                    <li><strong>Sin Asignar (S/A):</strong> indica que el bloque aún no tiene una sala definitiva. Sirve para avanzar, pero debe revisarse antes del cierre.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> si el gestor recomienda 315-COMPUTACIÓN, conviene registrar número 315, nombre Computación y tipo Laboratorio de Computación.</p>
                            </section>

                            <section id="ayuda-gestor">
                                <h4>Gestor Secciones</h4>
                                <p>La pestaña Gestor sirve para importar, revisar y relacionar información institucional.</p>
                                <ul>
                                    <li>La ID de sección es clave para entender relaciones y fusiones.</li>
                                    <li>Las filas con sección “Fusionada” indican asignaturas que se heredan desde una sección madre.</li>
                                    <li>Si la ID no tiene relación visible, aparecerá como pendiente para revisión.</li>
                                    <li>Las relaciones manuales permiten enlazar casos que el gestor no puede resolver solo.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> si Formación Ciudadana aparece planificada en C27 y otra fila como Fusionada, debes revisar qué sección del mismo nivel no tiene esa asignatura y enlazarla como heredada.</p>
                            </section>

                            <section id="ayuda-planificador">
                                <h4>Planificador</h4>
                                <p>Es la vista principal para asignar bloques manualmente y revisar la grilla por carrera, nivel, jornada y sección.</p>
                                <p>En Ajustes de la app → Semana ideal → Jornada y bloques puedes agregar, quitar o editar bloques de la temporada activa sin mover las clases. Para quitar un bloque ocupado, reasigna primero sus clases o cargas externas.</p>
                                <ul>
                                    <li>Activa modo planificación antes de crear o eliminar bloques.</li>
                                    <li>Selecciona asignatura, docente, sala y tipo antes de asignar.</li>
                                    <li>Los bloques heredados se visualizan, pero deben modificarse desde la sección madre.</li>
                                    <li>Los candados fijan bloques para que el solver no los mueva.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> si una asignatura heredada aparece en una sección fusionada, usa el acceso a la sección madre para modificar horario, docente o sala.</p>
                            </section>

                            <section id="ayuda-automatico">
                                <h4>Auto-planificación</h4>
                                <p>La auto-planificación acelera la carga, pero siempre debe revisarse.</p>
                                <ul>
                                    <li><strong>Auto-asignatura:</strong> planifica la asignatura seleccionada.</li>
                                    <li><strong>Auto-sección:</strong> intenta completar una sección.</li>
                                    <li><strong>Auto-general:</strong> trabaja sobre un conjunto mayor, por eso está dentro del modo planificación.</li>
                                    <li>Revisa siempre pendientes, Docente NN, S/A y bloques virtuales.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> para secciones vespertinas, el sistema prioriza comenzar desde los bloques de tarde/noche y evitar ventanas innecesarias.</p>
                            </section>

                            <section id="ayuda-solver">
                                <h4>Solver y optimización</h4>
                                <p>El optimizador mejora horarios ya cargados mediante tres motores seleccionables. No reemplaza el criterio académico: compara propuestas y solicita confirmación antes de aplicarlas.</p>
                                <ul>
                                    <li><strong>Heurístico:</strong> aplica la búsqueda local explicable de Planhor. Es rápido y se mantiene como opción estable.</li>
                                    <li><strong>Matemático (GLPK):</strong> selecciona mediante programación lineal entera la mejor combinación entre movimientos factibles. Se ejecuta localmente en el navegador mediante WebAssembly.</li>
                                    <li><strong>Híbrido:</strong> usa primero la heurística y después GLPK para refinar la propuesta. Si el motor matemático no está disponible, conserva el resultado heurístico.</li>
                                    <li><strong>Restricciones duras:</strong> no deberían romperse: docente ocupado, sala ocupada, jornada, descanso, disponibilidad, sección ocupada.</li>
                                    <li><strong>Restricciones blandas:</strong> penalizan: ventanas, fragmentación, S/A, Docente NN, virtuales fuera de preferencia.</li>
                                    <li><strong>Costo total:</strong> costo duro + costo blando. Mientras más bajo, mejor.</li>
                                    <li><strong>Escenarios:</strong> permite comparar balanceado, estudiantes, docentes, conflictos o recursos.</li>
                                    <li><strong>Diagnóstico:</strong> informa motor utilizado, tiempo, puntuación, variables, restricciones y mejoras detectadas.</li>
                                </ul>
                                <p><strong>Alcance actual:</strong> GLPK interviene en <em>Optimizar</em>; Auto-asignatura, Auto-sección y Auto-general conservan el motor heurístico. El modelo matemático optimiza movimientos candidatos, no reconstruye todavía todo el horario desde cero.</p>
                            </section>

                            <section id="ayuda-reportes">
                                <h4>Dashboard, reportes y vista horario</h4>
                                <p>Estas vistas son para revisar, comunicar y exportar.</p>
                                <ul>
                                    <li><strong>Dashboard:</strong> muestra progreso, alertas, Docente NN, S/A, calidad y secciones incompletas.</li>
                                    <li><strong>Reportes:</strong> permite revisar asignaturas por sección, docente, sala, fusiones y pendientes.</li>
                                    <li><strong>Vista horario:</strong> sirve para exportar horarios visuales en PDF/JPG/Excel.</li>
                                    <li><strong>Ficha docente:</strong> revisa carga y distribución por docente.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> antes de enviar un horario, revisa reportes de Docente NN, S/A, conflictos y asignaturas incompletas.</p>
                            </section>

                            <section id="ayuda-respaldos">
                                <h4>Respaldos, importación y exportación</h4>
                                <p>La app tiene dos tipos de archivos: respaldo completo y archivos de catálogo.</p>
                                <ul>
                                    <li><strong>JSON:</strong> respaldo completo de toda la app. Úsalo para guardar una versión exacta.</li>
                                    <li><strong>Exportar Archivo:</strong> exporta docentes, salas, secciones o asignaturas como archivo reutilizable.</li>
                                    <li><strong>Crear archivo de importación:</strong> genera plantilla con columnas y ayuda.</li>
                                    <li><strong>Alertas de importación:</strong> quedan disponibles en la pestaña correspondiente aunque cierres la ventana inicial.</li>
                                </ul>
                                <p><strong>Ejemplo:</strong> si quieres reutilizar docentes de la temporada anterior, exporta solo el archivo docente e impórtalo en la nueva temporada.</p>
                            </section>

                            <section id="ayuda-buenas">
                                <h4>Buenas prácticas</h4>
                                <ul>
                                    <li>Planifica primero lo más restrictivo: vespertinos, laboratorios críticos, docentes con poca disponibilidad y asignaturas fusionadas.</li>
                                    <li>Usa Docente NN y S/A como apoyo temporal, no como cierre final.</li>
                                    <li>Fija con candado los bloques que ya estén negociados o confirmados.</li>
                                    <li>Después de cada carga masiva, revisa Dashboard y Reportes antes de auto-planificar.</li>
                                    <li>Antes de cambios grandes, exporta JSON. Es la forma más completa de respaldo.</li>
                                    <li>Usa el solver como segunda mirada: si la propuesta no tiene sentido académico, ajusta pesos o aplica solo lo que aporte.</li>
                                </ul>
                                <div class="dev-facts">
                                    <div><strong>Proyecto</strong><span>Planhor · Planificador Académico</span></div>
                                    <div><strong>Equipo responsable</strong><span>${ctx.escapeHTML(AUTOR_PROYECTO)}</span></div>
                                    <div><strong>Sitio web</strong><span><a href="${ctx.escapeAttr(SITIO_PROYECTO)}" target="_blank" rel="noopener noreferrer">${ctx.escapeHTML(SITIO_PROYECTO)}</a></span></div>
                                </div>
                            </section>
                            </template>
                        </div>
                    </div>
                </div>`;
            const cargarManual=()=>{
                const plantilla=cont.querySelector('#ayuda-manual-plantilla');
                if(plantilla) plantilla.replaceWith(plantilla.content);
            };
            document.getElementById('modalContainer').appendChild(cont);
            const cerrar=async({devolverFoco=true}={})=>{
                await ctx.cerrarFlotante(cont);
                if(devolverFoco){
                    if(origen?.isConnected&&origen!==document.body&&origen.getClientRects().length&&getComputedStyle(origen).visibility==='visible') origen.focus();
                    else document.getElementById('btnAyudaContextual')?.focus();
                }
            };
            cont.addEventListener('click',(e)=>{if(e.target===cont) cerrar();});
            cont.querySelector('#btnCerrarAyuda')?.addEventListener('click',()=>cerrar());
            cont.addEventListener('keydown',e=>{
                if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cerrar();return;}
                if(e.key!=='Tab')return;
                const controles=[...cont.querySelectorAll('button:not(:disabled), a[href]')].filter(el=>el.getClientRects().length);
                const primero=controles[0], ultimo=controles.at(-1);
                if(e.shiftKey&&document.activeElement===primero){e.preventDefault();ultimo?.focus();}
                else if(!e.shiftKey&&document.activeElement===ultimo){e.preventDefault();primero?.focus();}
            });
            if(opciones.guia) opciones.guia.montar(cont,{...opciones,cerrar,cargarManual});
            else {cargarManual();cont.querySelector('#btnCerrarAyuda')?.focus();}
            cont.querySelectorAll('.help-nav a').forEach(a=>a.addEventListener('click',()=>{
                cont.querySelectorAll('.help-nav a').forEach(x=>x.classList.remove('active'));
                a.classList.add('active');
            }));
        }

        function abrirDesarrolloApp(){
            const existente=document.getElementById('devOverlay');
            if(existente) existente.remove();
            const cont=document.createElement('div');
            cont.id='devOverlay';
            cont.className='modal-overlay help-overlay';
            cont.innerHTML=`
                <div class="modal modal-wide help-modal dev-modal">
                    <div class="modal-header help-header">
                        <div>
                            <h3>Desarrollo de Planificador Académico</h3>
                            <p>Información técnica y funcional del proyecto Planhor.</p>
                        </div>
                        <button class="floating-close" id="btnCerrarDesarrollo" data-window-close type="button" aria-label="Cerrar ventana" title="Cerrar ventana"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
                    </div>
                    <div class="help-layout">
                        <nav class="help-nav">
                            <a href="#dev-resumen">Resumen ejecutivo</a>
                            <a href="#dev-origen">Origen del proyecto</a>

                            <a href="#dev-diseno">Diseño de producto</a>
                            <a href="#dev-arquitectura">Arquitectura</a>
                            <a href="#dev-datos">Modelo de datos</a>
                            <a href="#dev-gestor">Gestor Secciones</a>
                            <a href="#dev-planificacion">Planificación</a>
                            <a href="#dev-solver">Solver</a>
                            <a href="#dev-reportes">Reportes y exportación</a>
                            <a href="#dev-seguridad">Respaldo y sincronización</a>
                            <a href="#dev-codigo">Descripción del código</a>

                            <a href="#dev-creditos">Créditos</a>
                        </nav>
                        <div class="help-content">
                            <section id="dev-resumen">
                                <h4>Resumen ejecutivo</h4>
                                <p><strong>Planificador Académico</strong> es una aplicación especializada para crear, revisar, optimizar y exportar planificación horaria académica. Fue construida como una herramienta real de coordinación, no como una maqueta: incorpora carreras, niveles, jornadas, secciones, asignaturas, docentes, salas, gestor institucional, reportes, respaldo, sincronización y solver de optimización.</p>
                                <p>El proyecto evoluciona mediante mejoras continuas basadas en necesidades de planificación: fusiones, secciones madre, asignaturas heredadas, Docente NN, S/A, bloques virtuales, jornada diurna/vespertina, cargas docentes, transversales, electivas y criterios humanos de planificación.</p>
                                <div class="dev-facts">
                                    <div><strong>Nombre</strong><span>Planificador Académico</span></div>
                                    <div><strong>Equipo responsable</strong><span>${ctx.escapeHTML(AUTOR_PROYECTO)}</span></div>
                                    <div><strong>Sitio web</strong><span><a href="${ctx.escapeAttr(SITIO_PROYECTO)}" target="_blank" rel="noopener noreferrer">${ctx.escapeHTML(SITIO_PROYECTO)}</a></span></div>

                                    <div><strong>Estado</strong><span>Aplicación web modular con sincronización y optimización heurística, matemática e híbrida</span></div>
                                </div>
                            </section>

                            <section id="dev-origen">
                                <h4>Origen del proyecto</h4>
                                <p>Planhor nació para apoyar la planificación horaria y evolucionó para responder a necesidades académicas como datos institucionales incompletos, fusiones, relaciones entre secciones, docentes desconocidos, salas provisionales y exportaciones útiles.</p>
                                <p>La evolución posterior transformó esa base en una app modular y especializada. Se mejoraron la estructura visual, la persistencia de datos, la seguridad de respaldo, las importaciones, la exportación, la lógica de planificación automática, la validación, los reportes y el solver.</p>
                                <p><strong>Qué se debió mejorar desde la base inicial:</strong> modularización del código, separación de responsabilidades, compatibilidad con Excel, control de errores, modelos de jornada y sección, integración con Firebase, reportes profesionales, dashboard interactivo, manejo de Gestor Secciones, relaciones heredadas/fusionadas y un solver explicable.</p>
                            </section>


                            <section id="dev-diseno">
                                <h4>Diseño de producto</h4>
                                <p>La interfaz busca ser sobria, profesional y práctica. No se diseñó como landing page, sino como herramienta de trabajo. El objetivo es que una persona coordinadora pueda revisar grandes volúmenes de información sin perder contexto.</p>
                                <ul>
                                    <li><strong>Dashboard:</strong> muestra estado general, pendientes y calidad.</li>
                                    <li><strong>Planificador:</strong> grilla de trabajo con filtros por carrera, nivel, jornada y sección.</li>
                                    <li><strong>Reportes:</strong> lectura tabular y exportable para auditoría operativa.</li>
                                    <li><strong>Gestor Secciones:</strong> pestaña especializada para cargar y analizar datos institucionales.</li>
                                    <li><strong>Configuración:</strong> concentra reglas, pesos, memoria, perfil, tipografía y ayuda.</li>
                                </ul>
                                <p>Una decisión importante fue mantener la app usable en pantallas pequeñas mediante desplazamiento, sin comprimir la estructura al punto de perder coherencia visual.</p>
                            </section>

                            <section id="dev-arquitectura">
                                <h4>Arquitectura general</h4>
                                <p>La app se mantiene como una aplicación web local modular. El archivo principal carga módulos separados para facilitar mantenimiento y evitar que toda la lógica viva en un único bloque inmanejable.</p>
                                <ul>
                                    <li><strong>planificador.html:</strong> estructura base, carga de scripts, encabezado y contenedores principales.</li>
                                    <li><strong>app.js:</strong> estado global, configuración base, sincronización, inicialización y conexión de módulos.</li>
                                    <li><strong>planificacion.js:</strong> grilla, asignación manual, auto-planificación, optimización y solver.</li>
                                    <li><strong>entidades.js:</strong> gestión de carreras, niveles, secciones, asignaturas, docentes y salas.</li>
                                    <li><strong>reportes.js:</strong> dashboard, reportes, validaciones y métricas de calidad.</li>
                                    <li><strong>configuracion.js:</strong> preferencias, memoria, perfiles, ayuda y documentación interna.</li>
                                    <li><strong>exportaciones.js / vista-horario.js:</strong> exportación, vista horario y formatos de salida.</li>
                                    <li><strong>estilos.css:</strong> sistema visual, grillas, modales, reportes y componentes.</li>
                                </ul>
                            </section>

                            <section id="dev-datos">
                                <h4>Modelo de datos</h4>
                                <p>La app trabaja con un modelo orientado a planificación académica real. Las entidades principales son:</p>
                                <ul>
                                    <li><strong>Carreras:</strong> incluyen área/especialidad y plan de estudio.</li>
                                    <li><strong>Niveles:</strong> representan la temporada académica y configuración de online.</li>
                                    <li><strong>Secciones:</strong> contienen jornada, tipo y relaciones de planificación.</li>
                                    <li><strong>Asignaturas:</strong> incluyen horas presenciales, virtuales, modalidad, condición, área y sala sugerida.</li>
                                    <li><strong>Docentes:</strong> disponibilidad, especialidad, contrato, asignaturas que puede dictar e idoneidad.</li>
                                    <li><strong>Salas:</strong> capacidad, número, nombre y tipo de espacio.</li>
                                    <li><strong>Planificaciones:</strong> bloques asignados a sección, asignatura, docente, sala, día, bloque y tipo.</li>
                                    <li><strong>Grupos de dictación:</strong> representan secciones madre, compartidas y heredadas.</li>
                                </ul>
                            </section>

                            <section id="dev-gestor">
                                <h4>Gestor Secciones</h4>
                                <p>El Gestor Secciones fue uno de los módulos más delicados. La app no solo importa filas: interpreta IDs, secciones planificadas, filas Fusionada, equivalencias, planes de estudio y relaciones entre secciones.</p>
                                <p>La idea central es que la ID permite rastrear dónde se dicta realmente una asignatura y qué sección debe verla como heredada. Cuando el gestor no trae toda la información, la app permite revisar IDs no relacionadas y enlazarlas manualmente.</p>
                                <p><strong>Decisión funcional clave:</strong> las relaciones no se gestionan desde la asignatura como si todo se compartiera globalmente; se gestionan desde la lógica de secciones y grupos de dictación para reflejar mejor el modelo institucional.</p>
                            </section>

                            <section id="dev-planificacion">
                                <h4>Lógica de planificación</h4>
                                <p>La planificación combina criterios manuales y automáticos. La app reconoce que no todo debe automatizarse: hay decisiones humanas sobre transversales, docentes, transporte, jornadas, ayudantías, reprobación y carga académica.</p>
                                <ul>
                                    <li>Las secciones vespertinas suelen planificarse primero para compactar horarios.</li>
                                    <li>Las diurnas se construyen evitando cargar innecesariamente los primeros bloques.</li>
                                    <li>Los bloques virtuales se tratan como autoaprendizaje, pero suman a la carga diaria docente.</li>
                                    <li>Online y virtual no son lo mismo: Online TEAMS es remoto; virtual es bloque simbólico de autoaprendizaje.</li>
                                    <li>Docente NN permite bosquejar horarios ideales sin conocer aún el docente definitivo.</li>
                                </ul>
                            </section>

                            <section id="dev-solver">
                                <h4>Solver y optimización</h4>
                                <p>El solver evolucionó desde una auto-planificación básica hacia tres motores complementarios: heurístico, matemático GLPK e híbrido. Todos funcionan localmente en el navegador, sin servidor de optimización ni costos de infraestructura.</p>
                                <ul>
                                    <li><strong>Heurístico:</strong> explora movimientos y vecindarios con las reglas académicas existentes.</li>
                                    <li><strong>Matemático:</strong> GLPK 5 ejecutado mediante WebAssembly resuelve un modelo entero sobre candidatos factibles.</li>
                                    <li><strong>Híbrido:</strong> construye una base heurística y usa GLPK para seleccionar una combinación mejor.</li>
                                    <li><strong>Ejecución aislada:</strong> el cálculo matemático usa Web Worker cuando está disponible y cuenta con fallback controlado.</li>
                                    <li><strong>Pesos configurables:</strong> permiten ajustar prioridades sin modificar código.</li>
                                    <li><strong>Restricciones duras:</strong> bloquean movimientos inviables.</li>
                                    <li><strong>Restricciones blandas:</strong> generan costo, pero no bloquean.</li>
                                    <li><strong>Función objetivo:</strong> costo total = costo duro + costo blando.</li>
                                    <li><strong>Escenarios:</strong> balanceado, estudiantes, docentes, conflictos y recursos.</li>
                                    <li><strong>Vecindarios:</strong> movimientos simples, grupos, asignatura completa, cadena de día, recurso crítico e intercambios.</li>
                                    <li><strong>Búsqueda local:</strong> conserva rutas fuertes y exploratorias para evitar quedar atrapado en mejoras pequeñas.</li>
                                    <li><strong>Solver por etapas:</strong> factibilidad, compactación, docentes y recursos.</li>
                                    <li><strong>Explicabilidad:</strong> cada propuesta muestra qué mejora, qué queda pendiente y por qué se propone.</li>
                                </ul>
                                <p>El modelo GLPK vigente optimiza movimientos candidatos del horario cargado; no afirma garantizar todavía el óptimo global de una planificación institucional completa. La decisión final permanece siempre en manos de la persona coordinadora.</p>
                            </section>

                            <section id="dev-reportes">
                                <h4>Reportes, exportación y revisión</h4>
                                <p>Los reportes se pulieron para que la información no aparezca bloque por bloque de manera confusa. Se agrupan bloques por asignatura, sección, docente, sala y día cuando corresponde.</p>
                                <p>La exportación se trabajó en varios formatos: Excel avanzado con SheetJS cuando está disponible, Excel compatible, PDF y JPG. También se cuidó que el tamaño visual de exportación no dependa de una ventana comprimida.</p>
                            </section>

                            <section id="dev-seguridad">
                                <h4>Respaldo, sincronización y auditoría</h4>
                                <p>La app integra respaldo local/JSON y sincronización con Firebase. Además incluye estado de conexión, confirmación visual de guardado, advertencia al cerrar con cambios pendientes y auditoría de acciones.</p>
                                <p>La auditoría registra quién hizo cambios, qué tipo de acción fue ejecutada y detalles relevantes. Para múltiples usuarios, cada correo puede asociarse a un nombre visible.</p>
                            </section>

                            <section id="dev-codigo">
                                <h4>Descripción del código</h4>
                                <p>El código está organizado en módulos autocontenidos que exponen funciones mediante objetos en <strong>window.Planificador...</strong>. Esto permite que el archivo principal inicialice cada módulo y comparta contexto sin un framework externo.</p>
                                <ul>
                                    <li><strong>Estado:</strong> se conserva en un objeto central <code>data</code>, con carreras, niveles, secciones, asignaturas, docentes, salas y planificaciones.</li>
                                    <li><strong>Normalización:</strong> al cargar datos se completan campos faltantes y se aseguran estructuras compatibles.</li>
                                    <li><strong>Renderizado:</strong> cada módulo actualiza su propia vista según el estado actual.</li>
                                    <li><strong>Eventos:</strong> botones y selectores se conectan después de renderizar cada modal o vista.</li>
                                    <li><strong>Persistencia:</strong> los cambios pasan por guardar, reconstruir índices y refrescar vistas.</li>
                                    <li><strong>Solver:</strong> trabaja sobre copias simuladas de planificaciones antes de aplicar cambios reales.</li>
                                </ul>
                            </section>


                            <section id="dev-creditos">
                                <h4>Créditos y dirección del proyecto</h4>
                                <p>Planhor es un proyecto del <strong>${ctx.escapeHTML(AUTOR_PROYECTO)}</strong>, desarrollado a partir de necesidades de planificación académica y mejorado mediante ciclos de prueba y corrección.</p>
                                <p><strong>Sitio web:</strong> <a href="${ctx.escapeAttr(SITIO_PROYECTO)}" target="_blank" rel="noopener noreferrer">${ctx.escapeHTML(SITIO_PROYECTO)}</a></p>
                                <p>Su evolución incorpora criterios de planificación, arquitectura modular, validaciones, exportaciones, gestor institucional, dashboard, reportes, memoria, auditoría y optimización local.</p>
                                <p>El valor principal del proyecto está en convertir conocimiento experto de coordinación académica en reglas, interfaces y automatizaciones utilizables por otras personas.</p>
                            </section>
                        </div>
                    </div>
                </div>`;
            document.getElementById('modalContainer').appendChild(cont);
            const cerrar=()=>ctx.cerrarFlotante(cont);
            cont.addEventListener('click',(e)=>{if(e.target===cont) cerrar();});
            cont.querySelector('#btnCerrarDesarrollo')?.addEventListener('click',cerrar);
            cont.querySelectorAll('.help-nav a').forEach(a=>a.addEventListener('click',()=>{
                cont.querySelectorAll('.help-nav a').forEach(x=>x.classList.remove('active'));
                a.classList.add('active');
            }));
        }

        const claveEspecialidad=nombre=>String(nombre).trim().replace(/\s+/g,' ').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('es');
        function editorEspecialidadesHTML(){return `
            <div id="cfgEspecialidades" class="chip-list"></div>
            <button class="btn btn-sm" id="cfgAgregarEspecialidad" type="button" aria-expanded="false" aria-controls="cfgEditorEspecialidad">+ Agregar especialidad</button>
            <div id="cfgEditorEspecialidad" hidden>
                <label class="form-label" for="cfgNombreEspecialidad">Nombre de la especialidad</label>
                <input class="form-input" id="cfgNombreEspecialidad" placeholder="Ej. Electricidad">
                <button class="btn btn-sm btn-primary" id="cfgConfirmarEspecialidad" type="button">Agregar a la lista</button>
                <button class="btn btn-sm" id="cfgCancelarEspecialidad" type="button">Cancelar agregado</button>
                <p id="cfgAvisoEspecialidad" role="status"></p>
            </div>`;}
        function montarEditorEspecialidades(raiz,lista,alCambiar){
            const cont=raiz.querySelector('#cfgEspecialidades'), agregar=raiz.querySelector('#cfgAgregarEspecialidad');
            const editor=raiz.querySelector('#cfgEditorEspecialidad'), nombre=raiz.querySelector('#cfgNombreEspecialidad'), aviso=raiz.querySelector('#cfgAvisoEspecialidad');
            function pintar(){
                cont.dataset.listaEspecialidades=JSON.stringify(lista);
                cont.innerHTML=lista.map((e,i)=>`<span class="item-chip">${ctx.escapeHTML(e)} <button type="button" class="btn btn-xs btn-eliminar-esp" data-idx="${i}" aria-label="Quitar ${ctx.escapeAttr(e)}">×</button></span>`).join('')||'<p>No hay especialidades registradas.</p>';
                cont.querySelectorAll('.btn-eliminar-esp').forEach(btn=>btn.onclick=()=>{lista.splice(Number(btn.dataset.idx),1);pintar();agregar.focus();alCambiar?.();});
            }
            function abrir(abierto){
                editor.hidden=!abierto;agregar.setAttribute('aria-expanded',String(abierto));
                nombre.value='';aviso.textContent='';(abierto?nombre:agregar).focus();
            }
            function agregarNombre(){
                const valor=nombre.value.trim().replace(/\s+/g,' ');
                if(!valor){aviso.textContent='Escribe un nombre.';nombre.focus();return;}
                if(lista.some(e=>claveEspecialidad(e)===claveEspecialidad(valor))){aviso.textContent='Ese nombre ya está en la lista.';nombre.focus();return;}
                lista.push(valor);pintar();abrir(false);alCambiar?.();
            }
            agregar.onclick=()=>abrir(editor.hidden);
            raiz.querySelector('#cfgCancelarEspecialidad').onclick=()=>abrir(false);
            raiz.querySelector('#cfgConfirmarEspecialidad').onclick=agregarNombre;
            nombre.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();agregarNombre();}});
            pintar();
            return { confirmarEntradaTerminada(){
                if(editor.hidden||!nombre.value.trim())return true;
                aviso.textContent='Agrega este nombre a la lista o cancela el agregado antes de guardar.';nombre.focus();return false;
            }};
        }
        function abrirEspecialidadesGuiadas(){
            const data=getData(), anteriores=Array.isArray(data.configuracion?.especialidades)?[...data.configuracion.especialidades]:[];
            const lista=anteriores.slice();
            const cont=document.getElementById('modalContainer');
            cont.innerHTML=`<div class="modal-overlay" id="modalOverlay"><div class="modal especialidades-guiadas" role="dialog" aria-labelledby="especialidadesGuiadasTitulo">
                <h3 id="especialidadesGuiadasTitulo">Especialidades</h3>
                <p>Revisa la lista que se utiliza al registrar carreras y docentes.</p>
                ${editorEspecialidadesHTML()}
                <p id="cfgEstadoEspecialidades" role="status"></p>
                <div class="modal-actions"><button class="btn" id="btnCancelarConfig" type="button">Cancelar</button><button class="btn btn-primary" id="btnGuardarConfig" type="button">Guardar cambios</button></div>
            </div></div>`;
            const modal=cont.querySelector('#modalOverlay');
            const aviso=modal.querySelector('#cfgEstadoEspecialidades');
            const editor=montarEditorEspecialidades(modal,lista,()=>ctx.alAgregarEspecialidadDesdeGuia?.());
            modal.querySelector('#btnCancelarConfig').onclick=ctx.cerrarModal;
            modal.querySelector('#btnGuardarConfig').onclick=()=>{
                if(!editor.confirmarEntradaTerminada())return;
                if(data!==getData()||JSON.stringify(data.configuracion?.especialidades||[])!==JSON.stringify(anteriores)){
                    aviso.textContent='La lista cambió mientras editabas. Reabre Especialidades antes de guardar.';return;
                }
                const especialidadesEditadas=JSON.stringify(lista)!==JSON.stringify(anteriores);
                if(especialidadesEditadas)data.configuracion={...data.configuracion,especialidades:lista.slice()};
                const guardado=ctx.guardar();
                if(!ctx.alGuardarDesdeGuia?.('ajustes',guardado,{especialidadesEditadas}))ctx.cerrarModal();
                ctx.refrescarTodo?.();
            };
        }

        function abrirJornada(){
            const data=getData();
            const id=data.sel?.temporadaId;
            const temporada=data.temporadas?.find(t=>t.id===id);
            if(!temporada) return ctx.toast('Selecciona o crea una temporada antes de editar la jornada.','info');
            const jornada=window.PlanificadorJornada;
            const etiqueta=t=>`${window.PlanificadorUtils.etiquetaTemporada(t,data)} ${t.anio}`;
            const originales=jornada.paraTemporada(data,id);
            const registroVigente=()=>jornada.registro(jornada.paraTemporada(data,id),data.jornadasPorTemporada?.[id]?.siguienteId);
            const original=registroVigente(), base=JSON.stringify(original);
            let siguiente=original.siguienteId;
            const cuenta=window._fb?.auth?.currentUser?.uid;
            const sigueVigente=()=>getData()===data&&data.sel?.temporadaId===id&&cuenta===window._fb?.auth?.currentUser?.uid&&JSON.stringify(registroVigente())===base;
            const dialog=document.createElement('dialog');
            dialog.className='jornada-dialog';
            dialog.id='jornadaDialog';
            dialog.setAttribute('aria-labelledby','jornadaTitulo');
            dialog.innerHTML=`<form class="jornada-panel">
                <header class="modal-header modal-header-close"><button class="floating-close" data-window-close type="button" aria-label="Cerrar jornada" title="Cerrar jornada"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><h3 id="jornadaTitulo">Jornada y bloques</h3>
                    <p>Semana ideal · ${ctx.escapeHTML(etiqueta(temporada))}</p>
                    <p>Agrega, quita o edita bloques sin renumerar los demás. Los bloques nuevos heredan la franja del bloque anterior y empiezan sin disponibilidad docente. Deja el nombre vacío para que se numere según su posición. Para crear una pausa, deja tiempo libre entre dos bloques.</p>
                </header>
                <div class="jornada-opciones">
                    <label>Insertar después de<select class="form-select" data-jornada-posicion></select></label>
                    <button class="btn btn-primary btn-sm" type="button" data-jornada-agregar>+ Agregar bloque</button>
                    <details><summary>Copiar o restaurar horario</summary><div class="jornada-opciones">
                        <label>Copiar desde otra temporada<select class="form-select" data-jornada-origen>
                            <option value="">Seleccionar temporada</option>${data.temporadas.filter(t=>t.id!==id).map(t=>ctx.optionHTML(t.id,etiqueta(t))).join('')}
                        </select></label>
                        <button class="btn btn-sm" type="button" data-jornada-copiar disabled>Cargar al borrador</button>
                        <button class="btn btn-sm" type="button" data-jornada-base>Restaurar horario inicial</button>
                    </div></details>
                </div>
                <div class="jornada-tabla"><table><thead><tr><th scope="col">Orden</th><th scope="col">Nombre</th><th scope="col">Inicio</th><th scope="col">Término</th><th scope="col">Minutos</th><th scope="col">Acción</th></tr></thead><tbody></tbody></table></div>
                <footer class="jornada-pie">
                    <p data-jornada-estado role="status"></p>
                    <label data-jornada-aviso hidden><input type="checkbox" data-jornada-confirmar> Entiendo que cambiará la hora de asignaciones existentes.</label>
                    <div class="config-help-actions"><button class="btn" type="button" data-jornada-cancelar>Cancelar</button><button class="btn btn-primary" type="submit">Guardar jornada</button></div>
                </footer></form>`;
            document.body.append(dialog);
            const form=dialog.querySelector('form');
            const buscar=nombre=>form.querySelector(`[data-jornada-${nombre}]`);
            const estado=buscar('estado'), aviso=buscar('aviso'), confirmar=buscar('confirmar'), posicion=buscar('posicion');
            const origen=buscar('origen'), copiar=buscar('copiar'), agregar=buscar('agregar');
            const tabla=form.querySelector('tbody'), guardar=form.querySelector('[type="submit"]');
            let filas=[], guardando=false, proteccion=null;
            const ordenDe=(bloques,n)=>bloques.findIndex(b=>b.n===Number(n));
            const tituloBloque=(b,i)=>`Bloque ${i+1}${jornada.esNombreAutomatico(b)?'':` · ${b.nombre}`}`;
            const referenciaVisible=n=>{
                const i=ordenDe(originales,n);
                return i<0?'Bloque fuera de la jornada':tituloBloque(originales[i],i);
            };
            const leer=()=>filas.map(({n,referencia,campos})=>({n,referencia,nombre:campos.nombre.value.trim()||`B${n}`,inicio:campos.inicio.value,fin:campos.fin.value}));
            function describirOcupacion(planes){
                const dias=['lunes','martes','miércoles','jueves','viernes','sábado'];
                return planes.slice(0,3).map(p=>`${dias[p.dia]||'Día sin identificar'} · ${referenciaVisible(p.bloque)} · ${p.externa?(p.nombre||'Carga externa'):(data.asignaturas?.find(a=>a.id===p.asignaturaId)?.nombre||'Clase asignada')}`).join('; ')+(planes.length>3?'…':'');
            }
            function avisoOcupado(planes){
                return `No se puede quitar: hay ${planes.length} asignación(es). Reasigna primero: ${describirOcupacion(planes)}.`;
            }
            function revisar(){
                const resultado=jornada.validar(leer());
                const vigente=sigueVigente();
                const impacto=resultado.bloques&&vigente?jornada.impacto(data,originales,resultado.bloques):{afectados:0,descansos:0};
                const ocupadas=resultado.bloques?jornada.fueraDeJornada(data,resultado.bloques):[];
                const cambio=resultado.bloques&&JSON.stringify(jornada.serializar(resultado.bloques))!==JSON.stringify(original.bloques);
                aviso.hidden=!impacto.afectados||!!impacto.descansos||!!ocupadas.length;
                const error=resultado.mensaje?.replace(/\bB([0-9]+)\b/g,(texto,n)=>{
                    const orden=ordenDe(filas,n);
                    return orden<0?texto:`Bloque ${orden+1}`;
                });
                estado.textContent=proteccion===null?'Comprobando la compatibilidad de escritura…':!proteccion?'Solo lectura: el servidor todavía no confirma el bloqueo de versiones anteriores.':!vigente?'La jornada o la temporada cambió. Cierra y vuelve a abrir el editor.':error||(ocupadas.length?avisoOcupado(ocupadas):impacto.descansos?`No se puede guardar: el cambio reduce el descanso por debajo del mínimo configurado en ${impacto.descansos} caso(s).`:impacto.afectados?`Cambiará el horario de ${impacto.afectados} asignación(es), sin moverlas de bloque.`:cambio?'Cambios sin guardar.':'Sin cambios.');
                guardar.disabled=guardando||!proteccion||!vigente||!cambio||!!ocupadas.length||!!impacto.descansos||(!aviso.hidden&&!confirmar.checked);
                return resultado.bloques;
            }
            function cargar(bloques,seleccion){
                tabla.innerHTML=bloques.map((b,i)=>`<tr data-jornada-fila="${b.n}"><th scope="row" title="Identificador interno: B${b.n}">${i+1}</th>
                    <td><input class="form-input" aria-label="Nombre del bloque ${i+1}" placeholder="Bloque ${i+1}" data-campo="nombre" maxlength="32"></td>
                    <td><input class="form-input" aria-label="Inicio del bloque ${i+1}" data-campo="inicio" type="time" required></td>
                    <td><input class="form-input" aria-label="Término del bloque ${i+1}" data-campo="fin" type="time" required></td>
                    <td><input class="form-input" aria-label="Duración del bloque ${i+1} en minutos" data-campo="duracion" type="number" min="1" max="1439" required></td>
                    <td><button class="btn btn-sm" type="button" data-jornada-quitar="${b.n}" aria-label="Quitar bloque ${i+1}">Quitar</button></td>
                </tr>`).join('');
                filas=[...tabla.rows].map((tr,i)=>{
                    const b=bloques[i];
                    const campos=Object.fromEntries([...tr.querySelectorAll('[data-campo]')].map(input=>[input.dataset.campo,input]));
                    for(const clave of ['inicio','fin']) campos[clave].value=b[clave];
                    campos.nombre.value=jornada.esNombreAutomatico(b)?'':b.nombre;
                    const minutos=jornada.aMinutos(b.fin)-jornada.aMinutos(b.inicio);
                    campos.duracion.value=minutos>0?minutos:'';
                    return {n:b.n,referencia:b.referencia,campos};
                });
                posicion.innerHTML=ctx.optionHTML('inicio','Al inicio')+bloques.map((b,i)=>ctx.optionHTML(b.n,tituloBloque(b,i))).join('');
                posicion.value=String(seleccion??bloques.at(-1)?.n??'inicio');
                agregar.disabled=!proteccion||bloques.length>=jornada.MAX_BLOQUES||siguiente>jornada.MAX_ID;
                posicion.disabled=!proteccion;
                origen.disabled=!proteccion;
                copiar.disabled=!proteccion||!origen.value;
                buscar('base').disabled=!proteccion;
                tabla.querySelectorAll('input,button').forEach(el=>{el.disabled=!proteccion;});
                confirmar.checked=false;
                revisar();
            }
            tabla.addEventListener('input',e=>{
                const clave=e.target.dataset.campo;
                const campos=filas.find(f=>f.n===Number(e.target.closest('tr')?.dataset.jornadaFila))?.campos;
                if(!clave||!campos) return;
                const inicio=jornada.aMinutos(campos.inicio.value);
                if(clave==='duracion') campos.fin.value=campos.duracion.valueAsNumber>0?jornada.aHora(inicio+campos.duracion.valueAsNumber):'';
                if(clave==='inicio'||clave==='fin'){
                    const minutos=jornada.aMinutos(campos.fin.value)-inicio;
                    campos.duracion.value=minutos>0?minutos:'';
                }
                if(clave==='nombre'){
                    const actuales=leer();
                    const i=ordenDe(actuales,Number(e.target.closest('tr').dataset.jornadaFila));
                    const opcion=[...posicion.options].find(o=>o.value===String(actuales[i]?.n));
                    if(opcion) opcion.textContent=tituloBloque(actuales[i],i);
                }
                confirmar.checked=false;
                revisar();
            });
            tabla.addEventListener('click',e=>{
                const boton=e.target.closest('[data-jornada-quitar]');
                if(!boton) return;
                const n=Number(boton.dataset.jornadaQuitar), bloques=leer();
                if(bloques.length===1){estado.textContent='Conserva al menos un bloque en la jornada.'; return;}
                const ocupadas=jornada.planesConBloque(data).filter(p=>Number(p.bloque)===n);
                if(ocupadas.length){estado.textContent=avisoOcupado(ocupadas); return;}
                const restantes=bloques.filter(b=>b.n!==n);
                cargar(restantes,Number(posicion.value)===n?undefined:posicion.value);
                agregar.focus();
            });
            agregar.onclick=()=>{
                const bloques=leer(), despues=bloques.findIndex(b=>String(b.n)===posicion.value);
                if(siguiente>jornada.MAX_ID||bloques.length>=jornada.MAX_BLOQUES) return;
                const nuevo=jornada.sugerir(bloques,despues,siguiente++);
                bloques.splice(despues+1,0,nuevo);
                cargar(bloques,nuevo.n);
                filas.find(f=>f.n===nuevo.n)?.campos.nombre.focus();
                if(!nuevo.fin) estado.textContent='No hay espacio libre en esa posición. Ajusta las horas de los bloques vecinos antes de guardar.';
            };
            function reemplazarBorrador(fuente){
                const legados=new Set(leer().filter(b=>b.n<=18).map(b=>b.n));
                const faltantes=fuente.filter(b=>b.n>18||(!legados.has(b.n)&&!originales.some(x=>x.n===b.n))).length;
                if(faltantes&&siguiente+faltantes-1>jornada.MAX_ID){estado.textContent='No hay suficientes identificadores nuevos en esta temporada.';return;}
                const copia=fuente.map(b=>b.n<=18&&(legados.has(b.n)||originales.some(x=>x.n===b.n))?b:{...b,n:siguiente++,referencia:b.referencia??b.n});
                const ocupadas=jornada.fueraDeJornada(data,copia);
                if(ocupadas.length){estado.textContent=avisoOcupado(ocupadas);return;}
                cargar(copia);
            }
            origen.onchange=()=>{copiar.disabled=!proteccion||!origen.value;};
            copiar.onclick=()=>{if(origen.value) reemplazarBorrador(jornada.paraTemporada(data,origen.value));};
            buscar('base').onclick=()=>reemplazarBorrador(jornada.paraTemporada());
            confirmar.onchange=revisar;
            dialog.addEventListener('cancel',e=>{if(guardando)e.preventDefault();});
            const cerrar=()=>{dialog.close(); dialog.remove();};
            dialog.addEventListener('close',()=>dialog.remove(),{once:true});
            const cancelar=()=>{if(!guardando)cerrar();};
            buscar('cancelar').onclick=cancelar;
            form.querySelector('[data-window-close]').onclick=cancelar;
            form.onsubmit=async e=>{
                e.preventDefault();
                const bloques=revisar();
                if(guardar.disabled||!bloques) return;
                const estructura=JSON.stringify(bloques.map(b=>b.n))!==JSON.stringify(originales.map(b=>b.n));
                const impactoInicial=jornada.impacto(data,originales,bloques);
                guardando=true;
                guardar.disabled=true;
                form.inert=true;
                estado.textContent='Verificando compatibilidad antes de guardar…';
                proteccion=await ctx.comprobarProteccionJornada();
                if(!proteccion||!sigueVigente()||jornada.fueraDeJornada(data,bloques).length){
                    guardando=false;
                    form.inert=false;
                    cargar(bloques,posicion.value);
                    return;
                }
                estado.textContent='Guardando jornada…';
                if(estructura||impactoInicial.afectados){
                    let respaldo=false;
                    try{respaldo=await ctx.crearPuntoRecuperacion('antes_de_editar_jornada');}catch(_){respaldo=false;}
                    const impactoActual=jornada.impacto(data,originales,bloques);
                    if(!respaldo||!sigueVigente()||jornada.fueraDeJornada(data,bloques).length||impactoActual.descansos||impactoActual.afectados!==impactoInicial.afectados){
                        guardando=false;
                        form.inert=false;
                        confirmar.checked=false;
                        revisar();
                        if(!respaldo) estado.textContent='No se pudo crear un punto de recuperación. No se aplicaron los cambios.';
                        return;
                    }
                }
                data.jornadasPorTemporada={...(data.jornadasPorTemporada||{}),[id]:jornada.registro(bloques,siguiente)};
                ctx.actualizarJornadaActiva();
                ctx.refrescarTodo();
                let ok=false;
                try{ok=await ctx.guardar({motivo:'editar_jornada'});}catch(_){ok=false;}
                cerrar();
                ctx.toast(ok?'Jornada guardada.':'Jornada aplicada en esta sesión; no se confirmó la sincronización. Revisa el estado de guardado.',ok?'success':'error');
            };
            cargar(originales);
            dialog.showModal();
            ctx.comprobarProteccionJornada().then(ok=>{
                if(!dialog.isConnected) return;
                proteccion=ok;
                cargar(originales);
            });
        }

        function abrirConfiguracion(pasoGuiado){
            const titulosGuiados={perfil:'Perfil y país',limites:'Límites de planificación',auto:'Auto-planificación',motor:'Motor de planificación'};
            const paso=Object.hasOwn(titulosGuiados,pasoGuiado)?pasoGuiado:null;
            const data = getData();
            const {preferenciasCalendario}=window.PlanificadorUtils;
            const cfgInicial=JSON.stringify(data.configuracion||{});
            const calendarioInicial=JSON.stringify(preferenciasCalendario(data));
            const cambiosExternos=()=>cfgInicial!==JSON.stringify(data.configuracion||{})||calendarioInicial!==JSON.stringify(preferenciasCalendario(data));
            const avisarCambiosExternos=()=>ctx.toast('La configuración cambió mientras editabas. Vuelve a abrirla antes de guardar.','error');
            const cfg=JSON.parse(cfgInicial);
            const preferencias=JSON.parse(calendarioInicial);
            const codigosPaises='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
            let nombresPaises;
            try { nombresPaises=new Intl.DisplayNames(['es'],{type:'region'}); } catch (_) { nombresPaises=null; }
            const paises=codigosPaises.map(c=>({codigo:c,nombre:nombresPaises?.of(c)||c})).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
            const paisGuardado=String(preferencias.pais||'');
            const paisSeleccionado=paises.find(p=>p.codigo===paisGuardado||p.nombre.toLocaleLowerCase('es')===paisGuardado.toLocaleLowerCase('es'))?.codigo||paisGuardado;
            const emailActual=window._fb?.auth?.currentUser?.email || window._usuarioActual || '';
            cfg.perfilesUsuarios=cfg.perfilesUsuarios||{};
            cfg.especialidades=Array.isArray(cfg.especialidades)?cfg.especialidades:[];
            cfg.memoriaPlanificacion=Object.assign({activa:true,usarEnAuto:false,fuerza:'baja',senales:[],maxSenales:500},cfg.memoriaPlanificacion||{});
            const normalizarNivelSolver=(valor, fallback='media')=>{
                const mapaLegacy={'desactivado':'ignorar','bajo':'baja','medio':'media','alto':'alta','muy-alto':'obligatorio'};
                const v=mapaLegacy[valor]||valor;
                return ['ignorar','baja','media','alta','obligatorio'].includes(v)?v:fallback;
            };
            const solverDefault={
                topesDuros:'obligatorio',
                bloquesFaltantes:'obligatorio',
                disponibilidadDocente:'obligatorio',
                topesSala:'obligatorio',
                topesSeccion:'obligatorio',
                ventanasEstudiantes:'alta',
                ventanasDocentes:'media',
                compactacionAsignatura:'alta',
                compactacionLarga:'alta',
                distribucionSemanal:'media',
                distribuirAsignaturas:'media',
                salasCorrectas:'media',
                docentePreferente:'alta',
                excesoDiarioDocente:'alta',
                respetoJornada:'obligatorio',
                descansoDocente:'obligatorio',
                virtuales:'media',
                virtualesSabado:'alta',
                onlineTeams:'obligatorio',
                sabadoPresencial:'alta',
                evitarTemprano:'media',
                primerSemestre:'media',
                criticas:'alta',
                ayudantias:'media',
                recreo:'baja',
                docenteNN:'alta',
                tro2:'media',
                transversalesHeredadas:'media',
                continuidadJornada:'media',
                vespertinoBase:'media',
                memoriaManual:'baja'
            };
            cfg.solverPesos=Object.assign({},solverDefault,cfg.solverPesos||{});
            Object.keys(solverDefault).forEach(k=>cfg.solverPesos[k]=normalizarNivelSolver(cfg.solverPesos[k],solverDefault[k]));
            const solverLabels={
                topesDuros:'Evitar topes docente/sala/sección',
                bloquesFaltantes:'Completar horas requeridas',
                disponibilidadDocente:'Respetar disponibilidad docente',
                topesSala:'Evitar topes de sala',
                topesSeccion:'Evitar topes de sección',
                ventanasEstudiantes:'Evitar ventanas de estudiantes',
                ventanasDocentes:'Evitar ventanas docentes',
                compactacionAsignatura:'Compactar bloques de asignatura',
                compactacionLarga:'Compactar asignaturas de 54/72 horas',
                distribucionSemanal:'Distribuir carga semanal',
                distribuirAsignaturas:'Separar asignaturas distintas por día',
                salasCorrectas:'Preferir salas definitivas/sugeridas',
                docentePreferente:'Preferir docente apto/preferente',
                excesoDiarioDocente:'Controlar máximo diario docente',
                respetoJornada:'Respetar jornada de la sección',
                descansoDocente:'Respetar descanso docente',
                virtuales:'Ubicar bloques virtuales con criterio',
                virtualesSabado:'Priorizar virtuales sábado',
                onlineTeams:'Respetar Online TEAMS',
                sabadoPresencial:'Evitar sábado presencial',
                evitarTemprano:'Evitar bloques tempranos',
                primerSemestre:'Cuidar primera temporada/N1',
                criticas:'Cuidar asignaturas críticas',
                ayudantias:'Reservar margen para ayudantías',
                recreo:'Tratar recreo como recomendación',
                docenteNN:'Penalizar Docente NN',
                tro2:'Penalizar bloques sin sala asignada',
                transversalesHeredadas:'Cuidar herencias y transversales',
                continuidadJornada:'Preferir continuidad por jornada',
                vespertinoBase:'Construir vespertino desde la base',
                memoriaManual:'Considerar memoria de correcciones'
            };
            const solverDetalles={
                topesDuros:'Agrupa los topes principales. Mantener obligatorio refuerza que no se generen choques básicos.',
                bloquesFaltantes:'Prioriza completar las horas presenciales y virtuales que exige cada asignatura.',
                disponibilidadDocente:'Evita ubicar clases donde el docente no declaró disponibilidad.',
                topesSala:'Evita que dos asignaturas usen la misma sala en el mismo bloque.',
                topesSeccion:'Evita que una sección tenga dos clases en el mismo bloque.',
                ventanasEstudiantes:'Reduce espacios vacíos dentro del día de una sección.',
                ventanasDocentes:'Reduce espacios vacíos dentro del día de un docente.',
                compactacionAsignatura:'Favorece bloques consecutivos de la misma asignatura.',
                compactacionLarga:'Refuerza compactación en asignaturas de 54/72 horas, donde conviene trabajar corrido.',
                distribucionSemanal:'Evita concentrar demasiada carga en pocos días.',
                distribuirAsignaturas:'Intenta que asignaturas distintas no caigan todas el mismo día.',
                salasCorrectas:'Prefiere sala sugerida, sala definitiva o tipo de espacio adecuado.',
                docentePreferente:'Premia docentes marcados como preferente/apto para la asignatura.',
                excesoDiarioDocente:'Controla que presencial + virtual no supere el máximo diario.',
                respetoJornada:'Evita sacar diurno/vespertino de sus bloques naturales.',
                descansoDocente:'Cuida el descanso mínimo entre jornadas de un docente.',
                virtuales:'Ubica virtuales sin generar ventanas innecesarias.',
                virtualesSabado:'Prioriza sábado para virtuales cuando corresponde al nivel/sección.',
                onlineTeams:'Protege reglas propias de asignaturas Online TEAMS.',
                sabadoPresencial:'Penaliza clases presenciales en sábado salvo autorización.',
                evitarTemprano:'Reduce uso de B1/B2 cuando no es necesario.',
                primerSemestre:'Refuerza el cuidado especial de estudiantes nuevos.',
                criticas:'Prioriza horarios más razonables para asignaturas críticas.',
                ayudantias:'Deja margen para planificar ayudantías cuando corresponde.',
                recreo:'Evita cortes incómodos alrededor de recreo, sin bloquearlos totalmente.',
                docenteNN:'Penaliza dejar clases con Docente NN cuando existe alternativa.',
                tro2:'Penaliza dejar un bloque sin sala asignada cuando hay una alternativa.',
                transversalesHeredadas:'Cuida asignaturas heredadas, fusionadas y de coordinación externa.',
                continuidadJornada:'Favorece continuidad lógica dentro de la jornada.',
                vespertinoBase:'Prioriza compactar vespertinos desde los bloques base.',
                memoriaManual:'Permite que correcciones manuales previas influyan en nuevas propuestas.'
            };
            const solverGrupos=[
                {titulo:'Restricciones duras',detalle:'Criterios que protegen factibilidad básica.',keys:['topesDuros','disponibilidadDocente','topesSala','topesSeccion','respetoJornada','descansoDocente','bloquesFaltantes']},
                {titulo:'Calidad del horario',detalle:'Criterios que hacen más cómodo el horario para estudiantes y docentes.',keys:['ventanasEstudiantes','ventanasDocentes','compactacionAsignatura','compactacionLarga','distribucionSemanal','distribuirAsignaturas','continuidadJornada','recreo']},
                {titulo:'Recursos académicos',detalle:'Criterios asociados a docentes, salas y placeholders.',keys:['docentePreferente','salasCorrectas','excesoDiarioDocente','docenteNN','tro2']},
                {titulo:'Modalidades y casos especiales',detalle:'Criterios propios de virtuales, Online, transversales y criterios académicos.',keys:['virtuales','virtualesSabado','onlineTeams','sabadoPresencial','evitarTemprano','primerSemestre','criticas','ayudantias','transversalesHeredadas','vespertinoBase','memoriaManual']}
            ];
            const solverOpciones=[
                ['obligatorio','Obligatorio'],
                ['alta','Alta'],
                ['media','Media'],
                ['baja','Baja'],
                ['ignorar','Ignorar']
            ];
            const selectorPesoSolver=(key,pesos)=>`
                <div class="motor-criterion">
                    <div>
                        <label class="form-label" for="cfgSolver_${key}">${solverLabels[key]||key}</label>
                        <small>${solverDetalles[key]||''}</small>
                    </div>
                    <select class="form-select cfg-solver-peso" id="cfgSolver_${key}" data-solver-key="${key}">
                        ${solverOpciones.map(([v,l])=>`<option value="${v}" ${pesos[key]===v?'selected':''}>${l}</option>`).join('')}
                    </select>
                </div>`;
            const perfilActual=cfg.perfilesUsuarios[emailActual]||{};
            const memoria=resumenMemoriaPlanificacion();
            const dashboardLabels={
                totalBloques:'Bloques planificados',
                totalAsignaturas:'Asignaturas',
                totalDocentes:'Docentes',
                presencialVirtual:'Presencial / virtual',
                incompletas:'Asignaturas incompletas',
                docenteNN:'Asignaturas con Docente NN',
                tro2:'Asignaturas sin sala asignada',
                criticas:'Asignaturas críticas',
                transversales:'Transversales / externas',
                criteriosAsignatura:'Resumen por criterios',
                docentesEsp:'Docentes por especialidad',
                conflictos:'Conflictos',
                seccionesATiempo:'Progreso por sección',
                calidadHorario:'Calidad de horario'
            };
            const configDefault=JSON.parse(JSON.stringify(ctx.CONFIG_DEFAULT||{}));
            const aplicarConfiguracionInicialABorrador=()=>{
                const preservados={
                    temporadaActualId:cfg.temporadaActualId
                };
                Object.keys(cfg).forEach(k=>delete cfg[k]);
                Object.assign(cfg,JSON.parse(JSON.stringify(configDefault)),preservados);
                cfg.solverPesos=Object.assign({},solverDefault,configDefault.solverPesos||{});
                cfg.dashboard=Object.assign({},configDefault.dashboard||{});
            };
            const cambiosCriticosConfiguracion=(prev,next)=>{
                const cambios=[];
                if(Number(prev.bloquesDiariosMax)!==Number(next.bloquesDiariosMax)) cambios.push(`Bloques diarios máximos: ${prev.bloquesDiariosMax} → ${next.bloquesDiariosMax}`);
                if(Number(prev.bloquesSemestralesMax)!==Number(next.bloquesSemestralesMax)) cambios.push(`Bloques máximos por temporada: ${prev.bloquesSemestralesMax} → ${next.bloquesSemestralesMax}`);
                if(Number(prev.horasDescanso)!==Number(next.horasDescanso)) cambios.push(`Horas mínimas de descanso: ${prev.horasDescanso} → ${next.horasDescanso}`);
                if(Number(prev.sabadoHastaBloque)!==Number(next.sabadoHastaBloque)) cambios.push(`Sábado hasta bloque: B${prev.sabadoHastaBloque} → B${next.sabadoHastaBloque}`);
                const clavesDuras=['topesDuros','bloquesFaltantes','disponibilidadDocente','topesSala','topesSeccion','respetoJornada','descansoDocente','onlineTeams'];
                clavesDuras.forEach(k=>{
                    const antes=normalizarNivelSolver(prev.solverPesos?.[k],solverDefault[k]);
                    const despues=normalizarNivelSolver(next.solverPesos?.[k],solverDefault[k]);
                    if(antes!==despues) cambios.push(`${solverLabels[k]||k}: ${antes} → ${despues}`);
                });
                return cambios;
            };
            const TEMAS_VISUALES=ctx.TEMAS_VISUALES||{};
            const temaLabels={planhor:'Planhor',institucional:'Institucional',sobrio:'Sobrio',usuario:'Usuario'};
            const colorCssLabels=[
                ['bg','Fondo general'],['surface','Superficie / tarjetas'],['surface-alt','Superficie secundaria'],['border','Bordes principales'],['border-light','Bordes suaves'],
                ['text','Texto principal'],['text-secondary','Texto secundario'],['accent','Acento principal'],['accent-light','Acento secundario'],['danger','Error / crítico'],['warning','Advertencia'],['success','Éxito / conectado']
            ];
            const colorExtraLabels=[
                ['planhor-subject-neutral','Asignatura neutral'],['planhor-subject-border','Borde asignatura'],['planhor-available-bg','Disponible fondo'],['planhor-available-border','Disponible borde'],
                ['planhor-unavailable-bg','No disponible fondo'],['planhor-unavailable-text','No disponible texto'],['planhor-teacher-busy-bg','Docente ocupado fondo'],['planhor-teacher-busy-border','Docente ocupado borde'],
                ['planhor-teacher-busy-text','Docente ocupado texto'],['planhor-room-busy-bg','Sala ocupada fondo'],['planhor-room-busy-border','Sala ocupada borde'],['planhor-room-busy-text','Sala ocupada texto']
            ];
            const temporadasTema=['Otoño','Invierno','Primavera','Verano'];
            const esHexColor=v=>/^#[0-9a-fA-F]{6}$/.test(String(v||'').trim());
            const normalizarHex=v=>{
                const s=String(v||'').trim();
                if(/^#[0-9a-fA-F]{3}$/.test(s)) return '#'+s.slice(1).split('').map(ch=>ch+ch).join('');
                return esHexColor(s)?s.toLowerCase():null;
            };
            const temaUsuarioSeguro=(basadoEn='planhor')=>{
                const base=ctx.clonarTemaVisualBase?ctx.clonarTemaVisualBase(basadoEn):(JSON.parse(JSON.stringify((TEMAS_VISUALES[basadoEn]||TEMAS_VISUALES.planhor||{}))));
                cfg.temaUsuario=Object.assign(base,cfg.temaUsuario||{});
                cfg.temaUsuario.temporadas=Object.assign({},base.temporadas||{},cfg.temaUsuario.temporadas||{});
                cfg.temaUsuario.extras=Object.assign({},base.extras||{},cfg.temaUsuario.extras||{});
                cfg.temaUsuario.colores=Array.isArray(cfg.temaUsuario.colores)&&cfg.temaUsuario.colores.length?cfg.temaUsuario.colores:(base.colores||[]);
                cfg.temaUsuario.espColor=Object.assign({},base.espColor||{},cfg.temaUsuario.espColor||{});
                return cfg.temaUsuario;
            };
            const obtenerTemaVisual=(id)=>{
                if(id==='usuario') return temaUsuarioSeguro(cfg.temaUsuario?.basadoEn||'planhor');
                return TEMAS_VISUALES[id]||TEMAS_VISUALES.planhor;
            };
            const abrirEditorTemas=()=>{
                let temporadaIdEdit=data.sel?.temporadaId||cfg.temporadaActualId||data.temporadas[0]?.id;
                let temporadaEdit=data.temporadas.find(t=>t.id===temporadaIdEdit)?.temporada||'Otoño';
                if(!temporadasTema.includes(temporadaEdit)) temporadaEdit='Otoño';
                const valoresSeleccionados=(temaId,temp)=>{
                    const tema=obtenerTemaVisual(temaId);
                    const individual=temaId==='usuario'&&temporadaIdEdit?preferencias.temas[temporadaIdEdit]:null;
                    return {css:Object.assign({},tema?.temporadas?.[temp]?.css||{},individual?.css||{}),extras:Object.assign({},tema?.extras||{},individual?.extras||{}),colores:(individual?.colores||tema?.colores||[]).slice(),espColor:Object.assign({},tema?.espColor||{},individual?.espColor||{})};
                };
                const renderColorRow=({scope,key,label,value,index})=>{
                    const color=normalizarHex(value)||'#102840';
                    const inputColor=scope==='overlay'?'':`<input type="color" class="theme-color-picker" data-scope="${scope}" data-key="${ctx.escapeAttr(key)}" ${index!==undefined?`data-index="${index}"`:''} value="${color}">`;
                    return `<label class="theme-color-row">
                        <span>${ctx.escapeHTML(label)}</span>
                        <button class="theme-swatch" type="button" style="background:${ctx.escapeAttr(color)}" data-scope="${scope}" data-key="${ctx.escapeAttr(key)}" ${index!==undefined?`data-index="${index}"`:''} aria-label="Editar ${ctx.escapeAttr(label)}"></button>
                        ${inputColor}
                        <input class="form-input theme-hex-input" data-scope="${scope}" data-key="${ctx.escapeAttr(key)}" ${index!==undefined?`data-index="${index}"`:''} value="${ctx.escapeAttr(value||'')}">
                    </label>`;
                };
                const previewHTML=(temaId,temp)=>{
                    const seleccionado=valoresSeleccionados(temaId,temp);
                    const css=seleccionado.css;
                    const extras=seleccionado.extras;
                    const colors=seleccionado.colores.slice(0,6);
                    const styleVars=Object.entries(Object.assign({},css,extras)).map(([k,v])=>`--${k}:${v}`).join(';');
                    return `<div class="theme-preview" style="${ctx.escapeAttr(styleVars)}">
                        <div class="theme-preview-header">
                            <strong>Planhor</strong>
                            <span>${ctx.escapeHTML(temp)}</span>
                        </div>
                        <div class="theme-preview-card">
                            <div>
                                <strong>Vista previa</strong>
                                <span>Tarjetas, botones, grilla y estados.</span>
                            </div>
                            <button class="btn btn-primary" type="button">Primario</button>
                        </div>
                        <div class="theme-preview-grid">
                            <div class="theme-preview-time">B1<br>08:00</div>
                            ${colors.map((c,i)=>`<div class="theme-preview-cell planned" style="background:${ctx.escapeAttr(c)}"><b>ASG${i+1}</b><span>Docente</span></div>`).join('')}
                            <div class="theme-preview-cell available">Disponible</div>
                            <div class="theme-preview-cell teacher">Docente ocupado</div>
                            <div class="theme-preview-cell room">Sala ocupada</div>
                            <div class="theme-preview-cell blocked">No disponible</div>
                        </div>
                    </div>`;
                };
                const render=()=>{
                    const temaId=cfg.temaVisualActivo||'planhor';
                    const tema=obtenerTemaVisual(temaId);
                    const seleccionado=valoresSeleccionados(temaId,temporadaEdit);
                    const css=seleccionado.css;
                    const extras=seleccionado.extras;
                    const colores=seleccionado.colores;
                    const existente=document.getElementById('themeOverlay');
                    if(existente) existente.remove();
                    document.body.insertAdjacentHTML('beforeend',`
                        <div class="modal-overlay theme-overlay" id="themeOverlay">
                            <div class="modal theme-modal">
                                <div class="modal-header">
                                    <h3>Temas visuales</h3>
                                    <p>Selecciona un tema o crea un tema Usuario tomando como guía los colores actuales.</p>
                                </div>
                                <div class="theme-layout">
                                    <div class="theme-sidebar">
                                        <div class="form-group">
                                            <label class="form-label">Tema activo</label>
                                            <select class="form-select" id="themeActiveSelect">
                                                ${['planhor','institucional','sobrio','usuario'].map(id=>ctx.optionHTML(id,temaLabels[id],temaId===id)).join('')}
                                            </select>
                                        </div>
                                        <p class="theme-note">${ctx.escapeHTML((TEMAS_VISUALES[temaId]||{}).descripcion||(temaId==='usuario'?'Tema editable creado por el usuario.':'Tema predefinido.'))}</p>
                                        <button class="btn btn-primary btn-sm" id="btnPersonalizarTema" type="button">Personalizar tema actual</button>
                                        <button class="btn btn-sm" id="btnRestaurarTemaUsuario" type="button" ${temaId==='usuario'?'':'disabled'}>Restaurar Usuario</button>
                                        <div class="form-group">
                                            <label class="form-label">Temporada a editar</label>
                                            <select class="form-select" id="themeSeasonSelect">
                                                ${data.temporadas.map(t=>ctx.optionHTML(`id:${t.id}`,`${window.PlanificadorUtils.etiquetaTemporada(t,data)} ${t.anio} · ${t.temporada}`,t.id===temporadaIdEdit)).join('')}${temporadasTema.map(t=>ctx.optionHTML(`base:${t}`,`Paleta base: ${t}`,!temporadaIdEdit&&t===temporadaEdit)).join('')}
                                            </select>
                                        </div>
                                        ${previewHTML(temaId,temporadaEdit)}
                                    </div>
                                    <div class="theme-editor">
                                        ${temaId!=='usuario'?`
                                            <div class="theme-locked">
                                                <h4>${ctx.escapeHTML(temaLabels[temaId]||temaId)}</h4>
                                                <p>Este tema es predefinido. Para modificar colores, presiona <strong>Personalizar tema actual</strong>. La app copiará estos colores al tema Usuario como punto de partida.</p>
                                            </div>`:`
                                            <div class="theme-editor-head">
                                                <div><strong>Tema Usuario</strong><span>Basado en: ${ctx.escapeHTML(temaLabels[cfg.temaUsuario?.basadoEn]||cfg.temaUsuario?.basadoEn||'Planhor')}</span></div>
                                                <small>Editando ${ctx.escapeHTML(temporadaEdit)}. Los cambios quedan en borrador hasta Guardar cambios.</small>
                                            </div>
                                            <details open class="theme-group"><summary>Base, texto y estados de ${ctx.escapeHTML(temporadaEdit)}</summary>
                                                <div class="theme-color-grid">${colorCssLabels.map(([k,l])=>renderColorRow({scope:'css',key:k,label:l,value:css[k]||''})).join('')}</div>
                                            </details>
                                            <details class="theme-group"><summary>Grilla, disponibilidad, docente y sala</summary>
                                                <div class="theme-color-grid">${colorExtraLabels.map(([k,l])=>renderColorRow({scope:'extras',key:k,label:l,value:extras[k]||''})).join('')}</div>
                                            </details>
                                            <details class="theme-group"><summary>Paleta de asignaturas</summary>
                                                <div class="theme-color-grid">${colores.map((c,i)=>renderColorRow({scope:'colores',key:'color',label:`Asignatura ${i+1}`,value:c,index:i})).join('')}</div>
                                            </details>
                                            <details class="theme-group"><summary>Especialidades / áreas</summary>
                                                <div class="theme-color-grid">${Object.entries(seleccionado.espColor||{}).map(([k,v])=>renderColorRow({scope:'espColor',key:k,label:k,value:v})).join('')}</div>
                                            </details>`}
                                    </div>
                                </div>
                                <div class="modal-actions split-actions">
                                    <button class="btn" id="btnCerrarTemas" type="button">Cerrar</button>
                                    <div class="action-right">
                                        <button class="btn btn-primary" id="btnUsarTema" type="button">Usar este tema</button>
                                    </div>
                                </div>
                            </div>
                        </div>`);
                    const overlay=document.getElementById('themeOverlay');
                    const cerrar=()=>ctx.cerrarFlotante(overlay);
                    overlay.addEventListener('click',e=>{if(e.target===overlay) cerrar();});
                    document.getElementById('btnCerrarTemas')?.addEventListener('click',cerrar);
                    document.getElementById('themeSeasonSelect')?.addEventListener('change',e=>{const v=e.target.value; temporadaIdEdit=v.startsWith('id:')?v.slice(3):null; const elegida=data.temporadas.find(t=>t.id===temporadaIdEdit); const paleta=temporadaIdEdit?elegida?.temporada:v.slice(5); temporadaEdit=temporadasTema.includes(paleta)?paleta:'Otoño'; render();});
                    document.getElementById('themeActiveSelect')?.addEventListener('change',e=>{cfg.temaVisualActivo=e.target.value; if(cfg.temaVisualActivo==='usuario') temaUsuarioSeguro(cfg.temaUsuario?.basadoEn||'planhor'); render();});
                    document.getElementById('btnPersonalizarTema')?.addEventListener('click',()=>{
                        const base=cfg.temaVisualActivo==='usuario'?(cfg.temaUsuario?.basadoEn||'planhor'):cfg.temaVisualActivo||'planhor';
                        cfg.temaUsuario=ctx.clonarTemaVisualBase?ctx.clonarTemaVisualBase(base):temaUsuarioSeguro(base);
                        cfg.temaUsuario.basadoEn=base;
                        cfg.temaVisualActivo='usuario';
                        render();
                    });
                    document.getElementById('btnRestaurarTemaUsuario')?.addEventListener('click',async()=>{
                        const base=cfg.temaUsuario?.basadoEn||'planhor';
                        const ok=ctx.confirmarAccionCritica?await ctx.confirmarAccionCritica({
                            titulo:'Restaurar tema Usuario',
                            mensaje:'El tema Usuario volverá a copiar los colores del tema base.',
                            queHara:`Restablecerá los colores generales y de cada temporada a los de ${temaLabels[base]||base}.`,
                            afectara:'Solo el borrador visual del tema Usuario.',
                            noTocara:'No cambiará planificación, datos, docentes, salas ni reportes.',
                            confirmarTexto:'Restaurar tema',
                            peligro:false
                        }):confirm('¿Restaurar tema Usuario?');
                        if(!ok) return;
                        preferencias.temas={};
                        cfg.temaUsuario=ctx.clonarTemaVisualBase?ctx.clonarTemaVisualBase(base):temaUsuarioSeguro(base);
                        delete cfg.temaUsuario.porTemporada;
                        cfg.temaUsuario.basadoEn=base;
                        render();
                    });
                    document.getElementById('btnUsarTema')?.addEventListener('click',()=>{
                        cfg.temaVisualActivo=document.getElementById('themeActiveSelect')?.value||cfg.temaVisualActivo||'planhor';
                        if(cfg.temaVisualActivo==='usuario') temaUsuarioSeguro(cfg.temaUsuario?.basadoEn||'planhor');
                        cerrar();
                        ctx.toast('Tema actualizado en borrador. Presiona Guardar cambios para aplicar.','info');
                    });
                    const actualizarValor=(el)=>{
                        const scope=el.dataset.scope;
                        const key=el.dataset.key;
                        const idx=el.dataset.index!==undefined?parseInt(el.dataset.index):null;
                        const val=el.value;
                        const actual=temporadaIdEdit?valoresSeleccionados('usuario',temporadaEdit):null;
                        const tema=temaUsuarioSeguro(cfg.temaUsuario?.basadoEn||'planhor');
                        if(temporadaIdEdit){
                            const individual=preferencias.temas[temporadaIdEdit]||(preferencias.temas[temporadaIdEdit]=actual);
                            if(scope==='css') individual.css[key]=val;
                            if(scope==='extras') individual.extras[key]=val;
                            if(scope==='colores'&&Number.isInteger(idx)) individual.colores[idx]=val;
                            if(scope==='espColor') individual.espColor[key]=val;
                        }else{
                            if(scope==='css') tema.temporadas[temporadaEdit].css[key]=val;
                            if(scope==='extras') tema.extras[key]=val;
                            if(scope==='colores'&&Number.isInteger(idx)) tema.colores[idx]=val;
                            if(scope==='espColor') tema.espColor[key]=val;
                        }
                        const row=el.closest('.theme-color-row');
                        const hex=row?.querySelector('.theme-hex-input');
                        const picker=row?.querySelector('.theme-color-picker');
                        const swatch=row?.querySelector('.theme-swatch');
                        const normalized=normalizarHex(val);
                        if(normalized){
                            if(hex&&hex!==el) hex.value=normalized;
                            if(picker&&picker!==el) picker.value=normalized;
                            if(swatch) swatch.style.background=normalized;
                        }
                        const prev=overlay.querySelector('.theme-sidebar .theme-preview');
                        if(prev) prev.outerHTML=previewHTML('usuario',temporadaEdit);
                    };
                    overlay.querySelectorAll('.theme-color-picker').forEach(inp=>inp.addEventListener('input',()=>actualizarValor(inp)));
                    overlay.querySelectorAll('.theme-hex-input').forEach(inp=>inp.addEventListener('change',()=>actualizarValor(inp)));
                    overlay.querySelectorAll('.theme-swatch').forEach(btn=>btn.addEventListener('click',()=>{
                        const picker=btn.closest('.theme-color-row')?.querySelector('.theme-color-picker');
                        picker?.click();
                    }));
                };
                render();
            };
            document.getElementById('modalContainer').innerHTML=`
            <div class="modal-overlay" id="modalOverlay"><div class="modal">
                <div class="modal-header">
                    <h3>${paso?titulosGuiados[paso]:'Configuración'}</h3>
                    ${paso?'':'<p>Ajustes generales del planificador.</p>'}
                </div>
                <div class="config-section config-help-entry">
                    <div>
                        <h4>Ayuda y desarrollo</h4>
                        <p>Abre guías completas de uso y documentación del proceso de creación de la app.</p>
                    </div>
                    <div class="config-help-actions">

                        <button class="btn btn-primary btn-sm" id="btnAbrirAyudaApp" type="button">Ayuda</button>
                        <button class="btn btn-sm" id="btnAbrirDesarrolloApp" type="button">Desarrollo</button>
                    </div>
                </div>
                <div class="config-section">
                    <h4>Planificación</h4>
                    <div class="form-row">
                        <div class="form-group"><label class="form-label" for="cfgBloquesDiarios">Bloques diarios máximos</label><input class="form-input" type="number" id="cfgBloquesDiarios" value="${cfg.bloquesDiariosMax}" min="1"><small>Tope diario por docente.</small></div>
                        <div class="form-group"><label class="form-label" for="cfgBloquesSemestral">Bloques máximos por temporada</label><input class="form-input" type="number" id="cfgBloquesSemestral" value="${cfg.bloquesSemestralesMax}" min="1"><small>Tope de carga docente para la temporada.</small></div>
                    </div>
                    <div class="form-row">
                        <div class="form-group"><label class="form-label" for="cfgHorasDescanso">Horas mínimas de descanso (0 desactiva)</label><input class="form-input" type="number" id="cfgHorasDescanso" value="${cfg.horasDescanso}" min="0"><small>Entre el último bloque de un día y el primero del siguiente.</small></div>
                        <div class="form-group"><label class="form-label" for="cfgSabadoBloque">Sábado hasta bloque</label><input class="form-input" type="number" id="cfgSabadoBloque" value="${cfg.sabadoHastaBloque}" max="18" min="1"><small>Límite según la franja del horario base. Los bloques nuevos siguen la franja anterior. El uso presencial en auto-planificación se activa por separado.</small></div>
                    </div>
                    <label class="check-line"><input type="checkbox" id="cfgConfirmarElim" ${cfg.confirmarEliminacion?'checked':''}> Confirmar antes de eliminar datos</label>
                </div>
                <div class="config-section">
                    <h4>Auto-planificación</h4>
                    <div class="form-group">
                        <label class="form-label">Estrategia predeterminada</label>
                        <select class="form-select" id="cfgAutoEstrategia">
                            <option value="balanceada" ${((cfg.autoPlanificacion||{}).estrategiaPredeterminada||'balanceada')==='balanceada'?'selected':''}>Balanceada</option>
                            <option value="compacta" ${(cfg.autoPlanificacion||{}).estrategiaPredeterminada==='compacta'?'selected':''}>Compacta</option>
                            <option value="docente" ${(cfg.autoPlanificacion||{}).estrategiaPredeterminada==='docente'?'selected':''}>Docente preferente</option>
                        </select>
                        ${paso==='auto'?'<small>Empieza con Balanceada si no tienes una prioridad definida. Usa Compacta para agrupar bloques o Docente preferente para priorizar esa asignación.</small>':''}
                    </div>
                    <div class="checkbox-grid">
                        <label><input type="checkbox" id="cfgAutoPrioridad" ${(cfg.autoPlanificacion||{}).usarPrioridadDocente!==false?'checked':''}> Usar prioridad docente</label>
                        <label><input type="checkbox" id="cfgAutoBalance" ${(cfg.autoPlanificacion||{}).balancearDias!==false?'checked':''}> Balancear días</label>
                        <label><input type="checkbox" id="cfgAutoSabado" ${(cfg.autoPlanificacion||{}).permitirSabadoPresencial?'checked':''}> Permitir sábado presencial</label>
                        <label><input type="checkbox" id="cfgAutoNN" ${(cfg.autoPlanificacion||{}).permitirDocenteNN!==false?'checked':''}> Permitir Docente NN</label>
                        <label><input type="checkbox" id="cfgAutoTransversales" ${(cfg.autoPlanificacion||{}).incluirTransversales!==false?'checked':''}> Incluir transversales/externas</label>
                        <label><input type="checkbox" id="cfgAutoVirtuales" ${(cfg.autoPlanificacion||{}).incluirVirtuales!==false?'checked':''}> Incluir bloques virtuales</label>
                        <label><input type="checkbox" id="cfgAutoVirtualSabado" ${(cfg.autoPlanificacion||{}).priorizarVirtualSabado!==false?'checked':''}> Priorizar virtuales sábado</label>
                        <label><input type="checkbox" id="cfgAutoN1" ${(cfg.autoPlanificacion||{}).evitarTempranoN1!==false?'checked':''}> Evitar B1-B2 en N1</label>
                        <label><input type="checkbox" id="cfgAutoCriticas" ${(cfg.autoPlanificacion||{}).cuidarCriticas!==false?'checked':''}> Cuidar asignaturas críticas</label>
                        <label><input type="checkbox" id="cfgAutoAyudantias" ${(cfg.autoPlanificacion||{}).cuidarAyudantias!==false?'checked':''}> Reservar margen para ayudantías</label>
                    </div>
                </div>
                <div class="config-section">
                    <h4>Motor de planificación</h4>
                    <div class="config-help-entry">
                        <div>
                            <p>Configura las prioridades que influyen en auto-planificación y optimización sin sobrecargar este menú.</p>
                            <small style="color:var(--text-secondary);font-size:0.72rem;">${Object.keys(solverDefault).length} criterios disponibles · cambios con Guardar/Cancelar propio.</small>
                        </div>
                        <div class="config-help-actions">
                            <button class="btn btn-primary btn-sm" id="btnAbrirMotorPlanificacion" type="button">Configurar motor</button>
                        </div>
                    </div>
                </div>
                <div class="config-section">
                    <h4>App y sincronización</h4>
                    <div class="config-subsection">
                        <h5>Preferencias generales</h5>
                        <div class="form-group"><label class="form-label" for="cfgPaisCalendario">País para el calendario</label><select class="form-select" id="cfgPaisCalendario"><option value="">Seleccionar país</option>${paisSeleccionado&&!paises.some(p=>p.codigo===paisSeleccionado)?ctx.optionHTML(paisSeleccionado,`${paisSeleccionado} (valor anterior)`,true):''}${paises.map(p=>ctx.optionHTML(p.codigo,p.nombre,p.codigo===paisSeleccionado)).join('')}</select><small>Referencia para futuras funciones de calendario. No agrega feriados ni modifica horarios.</small></div>
                        <div class="form-row config-two-cols">
                            <div class="form-group"><label class="form-label">Excel predeterminado</label><select class="form-select" id="cfgExportacionExcel">
                                <option value="xlsx" ${(cfg.exportacionExcel||'xlsx')==='xlsx'?'selected':''}>Avanzado (.xlsx)</option>
                                <option value="html" ${cfg.exportacionExcel==='html'?'selected':''}>Compatible (.xls)</option>
                            </select></div>
                            <div class="form-group"><label class="form-label">Tipografía</label><select class="form-select" id="cfgFuenteApp">
                                ${Object.entries(ctx.FUENTES_APP||{}).map(([id,fuente])=>ctx.optionHTML(id,fuente.nombre,(cfg.fuenteApp||'segoe')===id)).join('')}
                            </select></div>
                        </div>
                    </div>
                    <div class="config-subsection">
                        <h5>Texto en bloques</h5>
                        <p class="modal-help compact">Define de forma independiente cómo se leen las asignaturas en cada grilla.</p>
                        <div class="form-row config-three-cols">
                            <div class="form-group"><label class="form-label">Planificación</label><select class="form-select" id="cfgFormatoTextoBloque">
                                <option value="codigo" ${(cfg.formatoTextoBloque||'codigo_nombre_resumido')==='codigo'?'selected':''}>Solo código</option>
                                <option value="nombre" ${cfg.formatoTextoBloque==='nombre'?'selected':''}>Nombre</option>
                                <option value="codigo_nombre" ${cfg.formatoTextoBloque==='codigo_nombre'?'selected':''}>Código y nombre</option>
                                <option value="codigo_nombre_resumido" ${(!cfg.formatoTextoBloque||cfg.formatoTextoBloque==='codigo_nombre_resumido')?'selected':''}>Código y nombre resumido</option>
                            </select></div>
                            <div class="form-group"><label class="form-label">Vista Horarios</label><select class="form-select" id="cfgFormatoTextoBloqueVista">
                                <option value="codigo" ${(cfg.formatoTextoBloqueVistaHorario||'codigo')==='codigo'?'selected':''}>Solo código</option>
                                <option value="nombre" ${cfg.formatoTextoBloqueVistaHorario==='nombre'?'selected':''}>Nombre</option>
                                <option value="codigo_nombre" ${cfg.formatoTextoBloqueVistaHorario==='codigo_nombre'?'selected':''}>Código y nombre</option>
                                <option value="codigo_nombre_resumido" ${cfg.formatoTextoBloqueVistaHorario==='codigo_nombre_resumido'?'selected':''}>Código y nombre resumido</option>
                            </select></div>
                            <div class="form-group"><label class="form-label">Ficha Docente</label><select class="form-select" id="cfgFormatoTextoBloqueFicha">
                                <option value="codigo" ${(cfg.formatoTextoBloqueFichaDocente||'codigo')==='codigo'?'selected':''}>Solo código</option>
                                <option value="nombre" ${cfg.formatoTextoBloqueFichaDocente==='nombre'?'selected':''}>Nombre</option>
                                <option value="codigo_nombre" ${cfg.formatoTextoBloqueFichaDocente==='codigo_nombre'?'selected':''}>Código y nombre</option>
                                <option value="codigo_nombre_resumido" ${cfg.formatoTextoBloqueFichaDocente==='codigo_nombre_resumido'?'selected':''}>Código y nombre resumido</option>
                            </select></div>
                        </div>
                    </div>
                    <div class="config-subsection subtle">
                        <h5>Sincronización</h5>
                        <p class="modal-help compact">Firebase guarda solo cuando realizas una modificación. No existe respaldo periódico automático, para evitar pisar cambios de otra cuenta.</p>
                    </div>
                </div>
                <div class="config-section">
                    <h4>Semana ideal</h4>
                    <div class="config-help-entry">
                        <p>Personaliza los nombres, horarios y duración de los bloques de la temporada activa.</p>
                        <div class="config-help-actions"><button class="btn btn-primary btn-sm" id="btnAbrirJornada" type="button">Jornada y bloques</button></div>
                    </div>
                </div>
                <div class="config-section">
                    <h4>Temas</h4>
                    <div class="config-help-entry">
                        <div>
                            <p>Escoge un tema predefinido o crea un tema Usuario editable con selector cromático, colores por temporada, grilla, estados y asignaturas.</p>
                            <small style="color:var(--text-secondary);font-size:0.72rem;">Tema actual: ${ctx.escapeHTML(temaLabels[cfg.temaVisualActivo||'planhor']||'Planhor')}</small>
                        </div>
                        <div class="config-help-actions">
                            <button class="btn btn-primary btn-sm" id="btnAbrirEditorTemas" type="button">Temas visuales</button>
                        </div>
                    </div>
                </div>
                <div class="config-section">
                    <h4>Perfil de usuario</h4>
                    <div class="form-row">
                        <div class="form-group"><label class="form-label">Correo</label><input class="form-input" id="cfgPerfilEmail" value="${ctx.escapeAttr(emailActual)}" disabled></div>
                        <div class="form-group"><label class="form-label" for="cfgPerfilNombre">Nombre visible</label><input class="form-input" id="cfgPerfilNombre" value="${ctx.escapeAttr(perfilActual.nombre||'')}" placeholder="Ej. Coordinador Académico"></div>
                    </div>
                    <p style="font-size:0.78rem;color:var(--text-secondary);margin:0;">Este nombre aparecerá en el historial de acciones junto al correo.</p>
                </div>
                <div class="config-section">
                    <h4>Memoria de planificación</h4>
                    <div class="memory-toolbar">
                        <label class="check-line"><input type="checkbox" id="cfgMemoriaActiva" ${cfg.memoriaPlanificacion.activa!==false?'checked':''}> Registrar señales aprendibles</label>
                        <div class="form-group memory-limit"><label class="form-label">Máximo</label><input class="form-input" type="number" id="cfgMemoriaMax" value="${Number(cfg.memoriaPlanificacion.maxSenales)||500}" min="50" max="2000"></div>
                    </div>
                    <div class="form-row">
                        <label class="check-line"><input type="checkbox" id="cfgMemoriaUsarAuto" ${cfg.memoriaPlanificacion.usarEnAuto?'checked':''}> Usar memoria en auto-planificación</label>
                        <div class="form-group"><label class="form-label">Fuerza</label><select class="form-select" id="cfgMemoriaFuerza">
                            <option value="baja" ${(cfg.memoriaPlanificacion.fuerza||'baja')==='baja'?'selected':''}>Baja</option>
                            <option value="media" ${cfg.memoriaPlanificacion.fuerza==='media'?'selected':''}>Media</option>
                            <option value="alta" ${cfg.memoriaPlanificacion.fuerza==='alta'?'selected':''}>Alta</option>
                        </select></div>
                    </div>
                    <div class="memory-summary">
                        <div><strong>${memoria.senales.length}</strong><span>señales guardadas</span></div>
                        <div><strong>${memoria.filas.length}</strong><span>asignaturas observadas</span></div>
                    </div>
                    <div id="cfgMemoriaLista" class="memory-list">
                        ${memoria.filas.length?memoria.filas.slice(0,8).map(g=>`
                            <div class="memory-row">
                                <div>
                                    <strong>${ctx.escapeHTML(g.asignatura)}</strong>
                                    <small>${Object.entries(g.tipos).map(([tipo,c])=>`${ctx.escapeHTML(memoria.labelTipo[tipo]||tipo)}: ${c}`).join(' · ')}</small>
                                </div>
                                <div class="memory-row-actions">
                                    <span>${g.total}</span>
                                    <button class="btn btn-xs btn-limpiar-memoria-asig" data-asignatura="${ctx.escapeAttr(g.asignaturaId)}" type="button">Limpiar</button>
                                </div>
                            </div>
                        `).join(''):'<p class="memory-empty">Aún no hay memoria registrada. Se irá llenando cuando corrijas bloques automáticos.</p>'}
                        ${memoria.filas.length>8?`<p class="memory-empty">Se muestran 8 de ${memoria.filas.length} asignaturas con señales.</p>`:''}
                    </div>
                    <div class="memory-actions">
                        <button class="btn btn-xs" id="cfgLimpiarMemoria">Limpiar toda la memoria</button>
                    </div>
                </div>
                <div class="config-section">
                    <h4>Especialidades</h4>
                    ${editorEspecialidadesHTML()}
                </div>
                <div class="config-section">
                    <h4>Dashboard</h4>
                    <div class="checkbox-grid">${Object.entries(dashboardLabels).map(([k,label])=>`<label><input type="checkbox" id="cfgDash_${k}" ${(cfg.dashboard||{})[k]!==false?'checked':''}> ${label}</label>`).join('')}</div>
                </div>
                <div class="modal-actions split-actions">
                    <button class="btn" id="btnRestaurarConfig" type="button">Restaurar</button>
                    <div class="action-right">
                        <button class="btn" id="btnCancelarConfig">Cancelar</button>
                        <button class="btn btn-primary" id="btnGuardarConfig">Guardar cambios</button>
                    </div>
                </div>
            </div></div>`;
            document.getElementById('modalOverlay').addEventListener('click',(e)=>{if(e.target===e.currentTarget)ctx.cerrarModal();});
            document.getElementById('btnCancelarConfig').addEventListener('click',ctx.cerrarModal);
            if(paso){
                const modal=document.querySelector('#modalOverlay > .modal');
                const obtener=id=>modal.querySelector('#'+id);
                const seccion=id=>obtener(id).closest('.config-section');
                const visible={perfil:seccion('cfgPerfilNombre'),limites:seccion('cfgBloquesDiarios'),auto:seccion('cfgAutoEstrategia'),motor:seccion('btnAbrirMotorPlanificacion')}[paso];
                if(paso==='perfil')visible.append(obtener('cfgPaisCalendario').closest('.form-group'));
                if(paso==='limites')obtener('cfgConfirmarElim').closest('label').hidden=true;
                modal.querySelectorAll(':scope > .config-section').forEach(s=>s.hidden=s!==visible);
                obtener('btnRestaurarConfig').hidden=true;
                obtener('btnGuardarConfig').hidden=paso==='motor';
                modal.classList.add('configuracion-guiada');
            }
            document.getElementById('btnAbrirAyudaApp')?.addEventListener('click',()=>ctx.abrirCentroAyuda?.('manual')||abrirAyudaApp());
            document.getElementById('btnAbrirDesarrolloApp')?.addEventListener('click',abrirDesarrolloApp);
            document.getElementById('btnAbrirEditorTemas')?.addEventListener('click',abrirEditorTemas);
            document.getElementById('btnAbrirJornada')?.addEventListener('click',abrirJornada);
            function abrirMotorPlanificacion(){
                const firmaMotor=()=>JSON.stringify([data.configuracion?.motorSolver,data.configuracion?.solverPesos]);
                const motorInicial=firmaMotor();
                let draft=Object.assign({},solverDefault,cfg.solverPesos||{});
                let motorDraft=['heuristico','matematico','hibrido'].includes(cfg.motorSolver)?cfg.motorSolver:'heuristico';
                Object.keys(solverDefault).forEach(k=>draft[k]=normalizarNivelSolver(draft[k],solverDefault[k]));
                const renderMotor=()=>{
                    const html=solverGrupos.map(grupo=>`
                        <section class="motor-group">
                            <div class="motor-group-header">
                                <h4>${ctx.escapeHTML(grupo.titulo)}</h4>
                                <p>${ctx.escapeHTML(grupo.detalle)}</p>
                            </div>
                            <div class="motor-criteria-grid">
                                ${grupo.keys.map(key=>selectorPesoSolver(key,draft)).join('')}
                            </div>
                        </section>`).join('');
                    const existente=document.getElementById('motorOverlay');
                    if(existente) existente.remove();
                    document.body.insertAdjacentHTML('beforeend',`
                        <div class="modal-overlay motor-overlay" id="motorOverlay">
                            <div class="modal motor-modal">
                                <div class="modal-header">
                                    <h3>Motor de planificación</h3>
                                    <p>Elige el motor predeterminado para optimizar y revisa las prioridades. Cambiarlo no modifica horarios ya planificados.</p>
                                </div>
                                <div class="motor-engine-selector">
                                    <div>
                                        <label class="form-label" for="cfgMotorSolver">Motor predeterminado</label>
                                        <small>Si estás empezando, conserva Heurístico y revisa la propuesta antes de aplicar.</small>
                                    </div>
                                    <select class="form-select" id="cfgMotorSolver">
                                        ${ctx.optionHTML('heuristico','Heurístico',motorDraft==='heuristico')}
                                        ${ctx.optionHTML('matematico','Matemático (GLPK)',motorDraft==='matematico')}
                                        ${ctx.optionHTML('hibrido','Híbrido',motorDraft==='hibrido')}
                                    </select>
                                </div>
                                <ul class="motor-guia-eleccion">
                                    <li><strong>Heurístico:</strong> genera una propuesta con reglas y prioridades. Empieza aquí si quieres iterar rápido.</li>
                                    <li><strong>Matemático (GLPK):</strong> busca una solución con un modelo de restricciones y objetivos. Pruébalo para comparar alternativas si puedes esperar más.</li>
                                    <li><strong>Híbrido:</strong> combina la propuesta heurística y la búsqueda matemática. Pruébalo si quieres aprovechar ambos enfoques.</li>
                                </ul>
                                <div class="motor-scale">
                                    <span><b>Obligatorio</b> criterio estructural</span>
                                    <span><b>Alta</b> prioridad fuerte</span>
                                    <span><b>Media</b> equilibrio</span>
                                    <span><b>Baja</b> sugerencia leve</span>
                                    <span><b>Ignorar</b> no participa</span>
                                </div>
                                <div class="motor-groups">${html}</div>
                                <div class="modal-actions motor-actions split-actions">
                                    <button class="btn" id="btnRestaurarMotor" type="button">Restaurar</button>
                                    <div class="action-right">
                                        <button class="btn" id="btnCancelarMotor" type="button">Cancelar</button>
                                        <button class="btn btn-primary" id="btnGuardarMotor" type="button">Guardar</button>
                                    </div>
                                </div>
                            </div>
                        </div>`);
                    const overlay=document.getElementById('motorOverlay');
                    const cerrar=()=>ctx.cerrarFlotante(overlay);
                    overlay.addEventListener('click',e=>{ if(e.target===overlay) cerrar(); });
                    overlay.querySelectorAll('.cfg-solver-peso').forEach(sel=>sel.addEventListener('change',()=>{
                        const key=sel.dataset.solverKey;
                        draft[key]=normalizarNivelSolver(sel.value,solverDefault[key]||'media');
                    }));
                    document.getElementById('cfgMotorSolver')?.addEventListener('change',e=>{
                        motorDraft=['heuristico','matematico','hibrido'].includes(e.target.value)?e.target.value:'heuristico';
                    });
                    document.getElementById('btnCancelarMotor')?.addEventListener('click',cerrar);
                    document.getElementById('btnRestaurarMotor')?.addEventListener('click',async()=>{
                        const ok=ctx.confirmarAccionCritica
                            ? await ctx.confirmarAccionCritica({
                                titulo:'Restaurar motor de planificación',
                                mensaje:'El borrador del motor volverá al seteo inicial.',
                                detalles:['No se aplicará definitivamente hasta presionar Guardar.', 'Puede cambiar la forma en que auto-planificación y optimizador priorizan los bloques.'],
                                confirmarTexto:'Restaurar motor',
                                peligro:false
                            })
                            : confirm('¿Restaurar los criterios iniciales del motor? Podrás confirmar con Guardar.');
                        if(!ok) return;
                        draft=Object.assign({},solverDefault);
                        motorDraft='heuristico';
                        renderMotor();
                    });
                    document.getElementById('btnGuardarMotor')?.addEventListener('click',()=>{
                        if(data!==getData()||firmaMotor()!==motorInicial){ctx.toast('El motor cambió mientras editabas. Vuelve a abrirlo antes de guardar.','error');return;}
                        const limpio={};
                        Object.keys(solverDefault).forEach(k=>limpio[k]=normalizarNivelSolver(draft[k],solverDefault[k]));
                        cfg.solverPesos=limpio;
                        cfg.motorSolver=motorDraft;
                        data.configuracion=data.configuracion||{};
                        data.configuracion.solverPesos=Object.assign({},limpio);
                        data.configuracion.motorSolver=motorDraft;
                        const guardado=ctx.guardar();
                        ctx.renderDashboard();
                        ctx.detectarConflictos();
                        cerrar();
                        if(paso!=='motor'||!ctx.alGuardarDesdeGuia?.('motor',guardado))ctx.toast('Motor de planificación actualizado','success');
                    });
                };
                renderMotor();
            }
            document.getElementById('btnAbrirMotorPlanificacion')?.addEventListener('click',abrirMotorPlanificacion);
            document.getElementById('btnRestaurarConfig')?.addEventListener('click',async()=>{
                const ok=ctx.confirmarAccionCritica
                    ? await ctx.confirmarAccionCritica({
                        titulo:'Restaurar configuración',
                        mensaje:'La configuración volverá al seteo inicial de la app.',
                        detalles:['Se conservará solo la temporada activa para no dejar la app sin contexto.', 'No se aplicará definitivamente hasta presionar Guardar cambios.'],
                        confirmarTexto:'Restaurar configuración',
                        peligro:false
                    })
                    : confirm('¿Restaurar la configuración inicial? Podrás confirmar con Guardar.');
                if(!ok) return;
                aplicarConfiguracionInicialABorrador();
                ctx.cerrarModal();
                abrirConfiguracion();
                ctx.toast('Configuración restaurada en borrador. Presiona Guardar cambios para aplicar.','info');
            });
            const editorEspecialidades=montarEditorEspecialidades(document.getElementById('modalOverlay'),cfg.especialidades);

            document.querySelectorAll('.btn-limpiar-memoria-asig').forEach(btn=>btn.addEventListener('click',()=>{
                const asigId=btn.dataset.asignatura;
                if(!confirm('¿Limpiar la memoria de esta asignatura?')) return;
                cfg.memoriaPlanificacion.senales=(cfg.memoriaPlanificacion.senales||[]).filter(s=>(s.asignaturaId||'')!==asigId);
                btn.closest('.memory-row')?.remove();
            }));
            document.getElementById('cfgLimpiarMemoria')?.addEventListener('click',()=>{
                if(!confirm('¿Limpiar toda la memoria de planificación?')) return;
                cfg.memoriaPlanificacion.senales=[];
                const lista=document.getElementById('cfgMemoriaLista');
                if(lista) lista.innerHTML='<p class="memory-empty">La memoria quedará vacía cuando guardes los cambios.</p>';
            });
            document.getElementById('btnGuardarConfig').addEventListener('click',async()=>{
                if(!editorEspecialidades.confirmarEntradaTerminada())return;
                if(paso==='limites')for(const id of ['cfgBloquesDiarios','cfgBloquesSemestral','cfgHorasDescanso','cfgSabadoBloque']){
                    const campo=document.getElementById(id);campo.required=true;
                    if(!campo.reportValidity())return;
                }
                if(cambiosExternos()) return avisarCambiosExternos();
                const configAnterior=JSON.parse(JSON.stringify(data.configuracion||{}));
                cfg.bloquesDiariosMax=parseInt(document.getElementById('cfgBloquesDiarios').value)||13;
                cfg.bloquesSemestralesMax=parseInt(document.getElementById('cfgBloquesSemestral').value)||47;
                const horasDescanso=parseInt(document.getElementById('cfgHorasDescanso').value,10);
                cfg.horasDescanso=Number.isFinite(horasDescanso)&&horasDescanso>=0?horasDescanso:12;
                cfg.sabadoHastaBloque=parseInt(document.getElementById('cfgSabadoBloque').value)||16;
                preferencias.pais=(document.getElementById('cfgPaisCalendario')?.value||'').trim().slice(0,100);
                cfg.exportacionExcel=document.getElementById('cfgExportacionExcel').value;
                cfg.formatoTextoBloque=document.getElementById('cfgFormatoTextoBloque')?.value||'codigo_nombre_resumido';
                cfg.formatoTextoBloqueVistaHorario=document.getElementById('cfgFormatoTextoBloqueVista')?.value||'codigo';
                cfg.formatoTextoBloqueFichaDocente=document.getElementById('cfgFormatoTextoBloqueFicha')?.value||'codigo';
                cfg.fuenteApp=document.getElementById('cfgFuenteApp').value;
                const perfilEmail=document.getElementById('cfgPerfilEmail')?.value||emailActual;
                const perfilNombre=(document.getElementById('cfgPerfilNombre')?.value||'').trim();
                cfg.perfilesUsuarios=cfg.perfilesUsuarios||{};
                if(perfilEmail) cfg.perfilesUsuarios[perfilEmail]={nombre:perfilNombre||perfilEmail};
                cfg.memoriaPlanificacion=cfg.memoriaPlanificacion||{senales:[]};
                cfg.memoriaPlanificacion.activa=document.getElementById('cfgMemoriaActiva')?.checked!==false;
                cfg.memoriaPlanificacion.usarEnAuto=!!document.getElementById('cfgMemoriaUsarAuto')?.checked;
                cfg.memoriaPlanificacion.fuerza=document.getElementById('cfgMemoriaFuerza')?.value||'baja';
                cfg.memoriaPlanificacion.maxSenales=Math.max(50,Math.min(2000,parseInt(document.getElementById('cfgMemoriaMax')?.value)||500));
                cfg.memoriaPlanificacion.senales=(cfg.memoriaPlanificacion.senales||[]).slice(-cfg.memoriaPlanificacion.maxSenales);
                cfg.confirmarEliminacion=document.getElementById('cfgConfirmarElim').checked;
                cfg.autoPlanificacion={
                    ...(paso==='auto'?cfg.autoPlanificacion:{}),
                    usarPrioridadDocente:document.getElementById('cfgAutoPrioridad').checked,
                    balancearDias:document.getElementById('cfgAutoBalance').checked,
                    permitirSabadoPresencial:document.getElementById('cfgAutoSabado').checked,
                    estrategiaPredeterminada:document.getElementById('cfgAutoEstrategia').value,
                    permitirDocenteNN:document.getElementById('cfgAutoNN').checked,
                    incluirTransversales:document.getElementById('cfgAutoTransversales').checked,
                    incluirVirtuales:document.getElementById('cfgAutoVirtuales').checked,
                    priorizarVirtualSabado:document.getElementById('cfgAutoVirtualSabado').checked,
                    evitarTempranoN1:document.getElementById('cfgAutoN1').checked,
                    cuidarCriticas:document.getElementById('cfgAutoCriticas').checked,
                    cuidarAyudantias:document.getElementById('cfgAutoAyudantias').checked
                };
                cfg.solverPesos=Object.assign({},solverDefault,cfg.solverPesos||data.configuracion?.solverPesos||{});
                Object.keys(solverDefault).forEach(k=>cfg.solverPesos[k]=normalizarNivelSolver(cfg.solverPesos[k],solverDefault[k]));
                cfg.temaVisualActivo=['planhor','institucional','sobrio','usuario'].includes(cfg.temaVisualActivo)?cfg.temaVisualActivo:'planhor';
                if(cfg.temaVisualActivo==='usuario') cfg.temaUsuario=temaUsuarioSeguro(cfg.temaUsuario?.basadoEn||'planhor');
                const dash=cfg.dashboard=cfg.dashboard||{};
                ['totalBloques','totalAsignaturas','totalDocentes','presencialVirtual','incompletas','docenteNN','tro2','criticas','transversales','criteriosAsignatura','docentesEsp','conflictos','seccionesATiempo','calidadHorario'].forEach(k=>dash[k]=document.getElementById('cfgDash_'+k).checked);
                const clavesPorPaso={perfil:['perfilesUsuarios'],limites:['bloquesDiariosMax','bloquesSemestralesMax','horasDescanso','sabadoHastaBloque'],auto:['autoPlanificacion']};
                const configNueva=paso?{...configAnterior,...Object.fromEntries((clavesPorPaso[paso]||[]).map(k=>[k,cfg[k]]))}:cfg;
                const criticos=cambiosCriticosConfiguracion(configAnterior,configNueva);
                if(criticos.length){
                    const ok=ctx.confirmarAccionCritica
                        ? await ctx.confirmarAccionCritica({
                            titulo:'Confirmar reglas críticas',
                            mensaje:'Estás modificando reglas que influyen directamente en factibilidad, auto-planificación u optimización.',
                            detalles:criticos.slice(0,8).concat(criticos.length>8?`${criticos.length-8} cambio(s) adicional(es).`:[]),
                            confirmarTexto:'Guardar reglas',
                            peligro:false
                        })
                        : confirm('Estás modificando reglas críticas. ¿Guardar cambios?');
                    if(!ok) return;
                }
                if(cambiosExternos()) return avisarCambiosExternos();
                data.configuracion=configNueva;
                if(!paso||paso==='perfil')data.preferenciasCalendario=preferencias;
                ctx.aplicarFuente();
                ctx.aplicarPaleta();
                const guardado=ctx.guardar();
                const especialidadesEditadas=JSON.stringify(cfg.especialidades)!==JSON.stringify(configAnterior.especialidades||[]);
                const guardadoGuiado=ctx.alGuardarDesdeGuia?.(paso||'ajustes',guardado,{especialidadesEditadas});
                if(!guardadoGuiado) ctx.cerrarModal();
                ctx.refrescarTodo?.();
                ctx.renderDashboard();
                ctx.detectarConflictos();
                if(!guardadoGuiado) ctx.toast('Configuración actualizada','success');
            });
        }

        function actualizarSelectorTemporada() {
            const data = getData();
            const sel=document.getElementById('selectorTemporada');
            if(!sel) return;
            ctx.ordenarTemporadas?.();
            sel.innerHTML=data.temporadas.map(t=>ctx.optionHTML(t.id, `${window.PlanificadorUtils.etiquetaTemporada(t,data)} ${t.anio}`, t.id===data.sel.temporadaId)).join('');
            sel.onchange=()=>{
                ctx.switchTemporada(sel.value);
                ctx.aplicarPaleta();
                actualizarIndicadorPaleta();
                ctx.reconstruirIndices();
                ctx.guardar({forzar:true});
                ctx.refrescarTodo();
            };
        }

        function actualizarIndicadorPaleta() {
            const data = getData();
            const el=document.getElementById('indicadorPaleta');
            if(!el) return;
            const id=data.sel.temporadaId||data.configuracion.temporadaActualId||data.temporadas[0]?.id;
            const t=data.temporadas.find(tmp=>tmp.id===id);
            const iconos={Otoño:'🍂',Invierno:'❄️',Primavera:'🌿',Verano:'☀️'};
            el.textContent=t?`${iconos[t.temporada]||''} ${window.PlanificadorUtils.etiquetaTemporada(t,data)} ${t.anio}`:'';
        }

        function abrirGestionTemporadas(){
            const data = getData();
            ctx.ordenarTemporadas?.();
            const {preferenciasCalendario}=window.PlanificadorUtils;
            const calendarioActual=()=>JSON.stringify([data.temporadas,preferenciasCalendario(data).temporadas]);
            const calendarioInicial=calendarioActual();
            const detalles=preferenciasCalendario(data).temporadas;
            let html='<div class="modal-overlay" id="modalOverlay"><div class="modal"><h3>📅 Gestionar Temporadas</h3><p class="modal-help">El nombre personalizado es opcional; si está vacío se usa el nombre automático. Las fechas no crean semanas ni modifican horarios.</p><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;"><tr><th>Nombre automático / apariencia</th><th>Nombre personalizado</th><th>Año</th><th>Inicio</th><th>Término</th><th></th></tr>';
            data.temporadas.forEach((t,i)=>{const detalle=detalles[t.id]||{};html+=`<tr><td style="padding:4px;"><select class="form-select" data-idx="${i}" id="tempSel_${i}">${ctx.TEMPORADAS.map(tt=>ctx.optionHTML(tt,tt,tt===t.temporada)).join('')}</select></td><td style="padding:4px;"><input class="form-input" aria-label="Nombre personalizado" maxlength="100" id="tempNombre_${i}" value="${ctx.escapeAttr(detalle.nombre||'')}" placeholder="Automático"></td><td style="padding:4px;"><input class="form-input" type="number" id="tempAnio_${i}" value="${Number(t.anio)||''}" style="width:80px;"></td><td><input class="form-input" type="date" aria-label="Fecha de inicio" id="tempInicio_${i}" value="${ctx.escapeAttr(detalle.inicio||'')}"></td><td><input class="form-input" type="date" aria-label="Fecha de término" id="tempFin_${i}" value="${ctx.escapeAttr(detalle.fin||'')}"></td><td style="padding:4px;"><button class="btn btn-xs btn-eliminar-temp" data-idx="${i}">🗑️</button></td></tr>`;});
            html+=`</table></div><button class="btn btn-sm" id="btnAgregarTemp">+ Agregar temporada</button><button class="btn btn-primary btn-sm" id="btnGuardarTemps" style="margin-left:8px;">Guardar</button></div></div>`;
            document.getElementById('modalContainer').innerHTML=html;
            document.getElementById('btnAgregarTemp').onclick=()=>{
                const temp=prompt('Temporada (Otoño/Invierno/Primavera/Verano):','Otoño');
                if(!temp||!ctx.TEMPORADAS.includes(temp)) return ctx.toast('Temporada inválida','error');
                const anio=parseInt(prompt('Año:',String(new Date().getFullYear())));
                if(!anio) return;
                const id=ctx.genId();
                const nuevaTemp={id, temporada:temp, anio};
                const homologo = data.temporadas.find(t => t.temporada === temp && t.anio === anio - 1);
                let origen = homologo && data.temporadaData[homologo.id] ? homologo : null;
                if (!origen) origen = data.temporadas.find(t => t.id === data.sel.temporadaId);
                let copiar = false;
                if (origen && data.temporadaData[origen.id]) copiar = confirm('¿Copiar datos desde ' + origen.temporada + ' ' + origen.anio + '?');
                if (copiar) {
                    const src = data.temporadaData[origen.id];
                    data.temporadaData[id] = {
                        carreras:JSON.parse(JSON.stringify(src.carreras||[])),
                        niveles:JSON.parse(JSON.stringify(src.niveles||[])),
                        secciones:JSON.parse(JSON.stringify(src.secciones||[])),
                        asignaturas:JSON.parse(JSON.stringify(src.asignaturas||[])),
                        docentes:JSON.parse(JSON.stringify(src.docentes||[])),
                        salas:JSON.parse(JSON.stringify(src.salas||[])),
                        asignaturaCarreraNivel:JSON.parse(JSON.stringify(src.asignaturaCarreraNivel||[])),
                        asignaturaSeccion:JSON.parse(JSON.stringify(src.asignaturaSeccion||[])),
                        planificaciones:[],
                        gruposDictacion:JSON.parse(JSON.stringify(src.gruposDictacion||[])),
                        vinculosElectivos:JSON.parse(JSON.stringify(src.vinculosElectivos||[])),
                        gestorSecciones:{cargas:[],ids:[],filas:[],enlacesManuales:[],ultimaCargaId:null,tablaLimite:250}
                    };
                    ctx.toast('Datos copiados desde ' + origen.temporada + ' ' + origen.anio,'success');
                } else {
                    data.temporadaData[id] = { carreras:[], niveles:[], secciones:[], asignaturas:[], docentes:[], salas:[], asignaturaCarreraNivel:[], asignaturaSeccion:[], planificaciones:[], gruposDictacion:[], vinculosElectivos:[], gestorSecciones:{cargas:[],ids:[],filas:[],enlacesManuales:[],ultimaCargaId:null,tablaLimite:250} };
                    ctx.toast('Nueva temporada vacía','info');
                }
                data.temporadas.push(nuevaTemp);
                ctx.ordenarTemporadas?.();
                actualizarSelectorTemporada();
                abrirGestionTemporadas();
            };
            document.getElementById('modalOverlay').onclick=(e)=>{if(e.target===e.currentTarget)ctx.cerrarModal();};
            document.querySelectorAll('.btn-eliminar-temp').forEach(b=>b.onclick=()=>{
                if((data.temporadas||[]).length<=1) return ctx.toast('No puedes eliminar la única temporada disponible','warning');
                if(confirm('Eliminar temporada? Se borrarán todos sus datos.')){
                    const idx=parseInt(b.dataset.idx);
                    const idElim=data.temporadas[idx]?.id;
                    const eraActiva=idElim && idElim===data.sel.temporadaId;
                    if(idElim) delete data.temporadaData[idElim];
                    data.temporadas.splice(idx,1);
                    ctx.ordenarTemporadas?.();
                    if(eraActiva){
                        const nuevaId=data.temporadas[0]?.id||null;
                        if(nuevaId) ctx.cargarTemporadaSinPersistirActual?.(nuevaId);
                    }
                    ctx.aplicarPaleta();
                    actualizarIndicadorPaleta();
                    ctx.reconstruirIndices();
                    actualizarSelectorTemporada();
                    ctx.guardar({forzar:true});
                    ctx.refrescarTodo();
                    abrirGestionTemporadas();
                }
            });
            document.getElementById('btnGuardarTemps').onclick=()=>{
                if(calendarioActual()!==calendarioInicial) return ctx.toast('Las temporadas cambiaron mientras editabas. Vuelve a abrirlas antes de guardar.','error');
                const cambios=data.temporadas.map((t,i)=>({id:t.id,temporada:document.getElementById(`tempSel_${i}`)?.value,anio:Number(document.getElementById(`tempAnio_${i}`)?.value),nombre:(document.getElementById(`tempNombre_${i}`)?.value||'').trim().slice(0,100),inicio:document.getElementById(`tempInicio_${i}`)?.value||'',fin:document.getElementById(`tempFin_${i}`)?.value||''}));
                if(cambios.some(x=>!Number.isInteger(x.anio)||x.anio<1||x.anio>9999)) return ctx.toast('Indica un año válido para cada temporada','error');
                if(cambios.some(x=>(!!x.inicio!==!!x.fin)||(x.inicio&&x.fin<x.inicio))) return ctx.toast('Indica ambas fechas y un término igual o posterior al inicio','error');
                const activaAntes=data.sel.temporadaId;
                const preferencias=preferenciasCalendario(data);
                const detalles={...preferencias.temporadas};
                data.temporadas.forEach((t,i)=>{
                    const cambio=cambios[i];
                    t.temporada=cambio.temporada;
                    t.anio=cambio.anio;
                    const previo=detalles[t.id]||{};
                    if(cambio.nombre||cambio.inicio||cambio.fin||Object.keys(previo).length) detalles[t.id]={...previo,nombre:cambio.nombre,inicio:cambio.inicio,fin:cambio.fin};
                });
                data.preferenciasCalendario={...preferencias,temporadas:detalles};
                ctx.ordenarTemporadas?.();
                if(activaAntes) data.configuracion.temporadaActualId=activaAntes;
                const guardado=ctx.guardar();
                actualizarSelectorTemporada();
                ctx.aplicarPaleta();
                actualizarIndicadorPaleta();
                if(!ctx.alGuardarDesdeGuia?.('temporadas',guardado)) ctx.cerrarModal();
                ctx.reconstruirIndices();
                ctx.refrescarTodo();
            };
        }

        function init(){
            const btn=document.getElementById('btnGestionarTemps');
            if(btn) btn.onclick=abrirGestionTemporadas;
        }

        return { abrirConfiguracion, abrirEspecialidadesGuiadas, abrirAyudaApp, abrirGestionTemporadas, actualizarSelectorTemporada, actualizarIndicadorPaleta, init };
    }

    window.PlanificadorConfiguracion = { create: createConfiguracion };
})();
