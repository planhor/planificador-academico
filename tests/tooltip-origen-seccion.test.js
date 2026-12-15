const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../docs/planificador_modulos/planificacion.js'),'utf8');
const code=src.slice(src.indexOf('        let cacheRecomendacionesTooltip='),src.indexOf('        function planesDocenteEn('));
function entorno(){
 const data={asignaturas:[{id:'a',codigo:'TRA01',nombre:'Transversal'}],secciones:[{id:'m',nombre:'D-IMI-N2-P1-C1'},{id:'h',nombre:'D-IEL-N2-P1-C1'},{id:'h2',nombre:'D-OTO-N2-P1-C1'}],docentes:[{id:'d',nombre:'Docente'}],salas:[{id:'s',nombre:'101'}],asignaturaSeccion:[],gruposDictacion:[{asignaturaId:'a',seccionMadreId:'m',seccionesVinculadasIds:['h','h2']}],vinculosElectivos:[],planificaciones:[]};
 const plan={id:'p',seccionId:'m',asignaturaId:'a',docenteId:'d',salaId:'s',dia:0,bloque:1};data.planificaciones.push(plan);
 const tooltip={innerHTML:'',classList:{add(){}}};
 const ctx={DIAS:['Lunes'],getBloque:()=>({inicio:'08:00',fin:'08:45'}),escapeHTML:v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
 const sandbox={getData:()=>data,ctx,window:{},mismoId:(a,b)=>String(a??'')===String(b??''),nombreSeccion:id=>data.secciones.find(s=>s.id===id)?.nombre||'Desconocida',nombreComponentePlan:()=>'',idGestorBloqueVisible:()=>'',docenteNombre:d=>d?.nombre||'',textoExplicacionAuto:()=>'',asegurarTooltipPlan:()=>tooltip,posicionarTooltipPlan:()=>{}};
 vm.runInNewContext(code+';this.mostrar=mostrarDetalleBloque;',sandbox);
 return {data,plan,tooltip,mostrar:sandbox.mostrar};
}
test('se conserva la tarjeta original y se muestra la sección madre',()=>{
 const {data,plan,tooltip,mostrar}=entorno();mostrar(plan,{vinculado:true,grupo:data.gruposDictacion[0],seccionOrigenId:'m'},'h',{});
 assert.match(tooltip.innerHTML,/<span>Sección<\/span><strong>D-IMI-N2-P1-C1<\/strong>/);
 assert.doesNotMatch(tooltip.innerHTML,/tooltip-secciones|Sección observada|Secciones vinculadas/);
});

test('la fusión local prevalece sobre una referencia externa antigua',()=>{
 const {data,plan,tooltip,mostrar}=entorno();
 data.asignaturaSeccion=[{asignaturaId:'a',seccionId:'m',idGestor:'123',origen:'gestor-heredada-externa'}];
 data.gestorSecciones={ultimaCargaId:'ultima',ids:[{cargaId:'ultima',idSeccion:'123',asignaturaCodigo:'TRA01',estado:'pendiente_externa',madreDetectada:'MADRE ANTIGUA'}]};
 mostrar(plan,{vinculado:false},'m',{});assert.match(tooltip.innerHTML,/<span>Sección<\/span><strong>D-IMI-N2-P1-C1/);assert.doesNotMatch(tooltip.innerHTML,/MADRE ANTIGUA|Madre externa pendiente/);
});

test('una referencia desvinculada no se presenta como madre activa',()=>{
 const {data,plan,tooltip,mostrar}=entorno();data.gruposDictacion=[];plan.seccionId='h';
 data.asignaturaSeccion=[{asignaturaId:'a',seccionId:'h',idGestor:'123',origen:'gestor-heredada-externa',fusionDesvinculada:true}];
 data.gestorSecciones={ultimaCargaId:'ultima',ids:[{cargaId:'ultima',idSeccion:'123',asignaturaCodigo:'TRA01',estado:'pendiente_externa',madreDetectada:'MADRE ANTIGUA'}]};
 mostrar(plan,{vinculado:false},'h',{});assert.doesNotMatch(tooltip.innerHTML,/MADRE ANTIGUA|Madre externa/);assert.match(tooltip.innerHTML,/Se dicta aquí/);
});

test('una sección madre conserva el campo sección original',()=>{
 const {data,plan,tooltip,mostrar}=entorno();mostrar(plan,{vinculado:false},'m',{});
 assert.match(tooltip.innerHTML,/<span>Sección<\/span><strong>D-IMI-N2-P1-C1/);assert.doesNotMatch(tooltip.innerHTML,/Secciones vinculadas/);
});

test('las electivas vinculadas se muestran como origen y no como herencia',()=>{
 const {data,plan,tooltip,mostrar}=entorno();data.asignaturas[0].area='electiva';
 mostrar(plan,{vinculado:true,electivaObjetivo:true,seccionOrigenId:'m'},'h',{});
 assert.match(tooltip.innerHTML,/Ventana electiva/);assert.match(tooltip.innerHTML,/<span>Sección<\/span><strong>D-IMI-N2-P1-C1/);assert.doesNotMatch(tooltip.innerHTML,/Sección madre|Secciones vinculadas/);
});

test('duplicados pendientes sin origen explícito no se muestran como dictados aquí',()=>{
 const {data,plan,tooltip,mostrar}=entorno();data.gruposDictacion=[];plan.seccionId='h';
 data.asignaturaSeccion=[{asignaturaId:'a',seccionId:'h',idGestor:'123'}];
 const ref={cargaId:'ultima',idSeccion:'123',asignaturaCodigo:'TRA01',estado:'pendiente_externa',madreDetectada:'D-IMI-N2-P1-C1'};
 data.gestorSecciones={ultimaCargaId:'ultima',ids:[ref,{...ref,madreDetectada:'OTRA'}]};
 mostrar(plan,{vinculado:false},'h',{});assert.match(tooltip.innerHTML,/pendiente/i);assert.doesNotMatch(tooltip.innerHTML,/D-IMI-N2-P1-C1|OTRA|Se dicta aquí/);
});

test('un registro externo sin madre visible sigue figurando como pendiente',()=>{
 const {data,plan,tooltip,mostrar}=entorno();data.gruposDictacion=[];plan.seccionId='h';
 data.asignaturaSeccion=[{asignaturaId:'a',seccionId:'h',idGestor:'123'}];
 data.gestorSecciones={ultimaCargaId:'ultima',ids:[{cargaId:'ultima',idSeccion:'123',asignaturaCodigo:'TRA01',estado:'pendiente_externa',madreDetectada:''}]};
 mostrar(plan,{vinculado:false},'h',{});assert.match(tooltip.innerHTML,/pendiente/i);assert.doesNotMatch(tooltip.innerHTML,/Se dicta aquí/);
});

test('una referencia pendiente con filas contradictorias nunca se presenta como dictada aquí',()=>{
 const {data,plan,tooltip,mostrar}=entorno();data.gruposDictacion=[];plan.seccionId='h';
 data.asignaturaSeccion=[{asignaturaId:'a',seccionId:'h',idGestor:'123'}];
 data.gestorSecciones={ultimaCargaId:'ultima',ids:[{cargaId:'ultima',idSeccion:'123',asignaturaCodigo:'TRA01',estado:'pendiente_externa',madreDetectada:'D-IMI-N2-P1-C1'}],filas:[{cargaId:'ultima',idSeccion:'123',codigoAsignatura:'TRA01',tipo:'Planificada',seccion:'D-OTRA-N2-P1-C1'}]};
 mostrar(plan,{vinculado:false},'h',{});assert.match(tooltip.innerHTML,/pendiente/i);assert.doesNotMatch(tooltip.innerHTML,/D-IMI-N2-P1-C1|D-OTRA-N2-P1-C1|Se dicta aquí/);
});

test('la misma ID con dos secciones planificadas no elige una madre arbitraria',()=>{
 const {data,plan,tooltip,mostrar}=entorno();data.gruposDictacion=[];plan.seccionId='h';
 data.asignaturaSeccion=[{asignaturaId:'a',seccionId:'h',idGestor:'123',origen:'gestor-heredada-externa'}];
 data.gestorSecciones={ultimaCargaId:'ultima',ids:[{cargaId:'ultima',idSeccion:'123',asignaturaCodigo:'TRA01',estado:'pendiente_externa',madreDetectada:'D-IMI-N2-P1-C1'}],filas:[{cargaId:'ultima',idSeccion:'123',codigoAsignatura:'TRA01',tipo:'Planificada',seccion:'D-IMI-N2-P1-C1'},{cargaId:'ultima',idSeccion:'123',codigoAsignatura:'TRA01',tipo:'Planificada',seccion:'D-OTRA-N2-P1-C1'}]};
 mostrar(plan,{vinculado:false},'h',{});assert.match(tooltip.innerHTML,/pendiente/i);assert.doesNotMatch(tooltip.innerHTML,/D-IMI-N2-P1-C1|D-OTRA-N2-P1-C1/);
});

test('si la madre externa es ambigua no inventa origen ni la marca como dictada aquí',()=>{
 const {data,plan,tooltip,mostrar}=entorno();data.gruposDictacion=[];plan.seccionId='h';
 data.asignaturaSeccion=[{asignaturaId:'a',seccionId:'h',idGestor:'123',origen:'gestor-heredada-externa'}];
 const ref={cargaId:'ultima',idSeccion:'123',asignaturaCodigo:'TRA01',estado:'pendiente_externa',madreDetectada:'D-IMI-N2-P1-C1'};
 data.gestorSecciones={ultimaCargaId:'ultima',ids:[ref,{...ref,madreDetectada:'OTRA'}]};
 mostrar(plan,{vinculado:false},'h',{});
 assert.match(tooltip.innerHTML,/pendiente/i);assert.doesNotMatch(tooltip.innerHTML,/D-IMI-N2-P1-C1|OTRA|Se dicta aquí/);
});

test('una madre externa pendiente se identifica como referencia, no como herencia confirmada',()=>{
 const {data,plan,tooltip,mostrar}=entorno();
 data.gruposDictacion=[];plan.seccionId='h';
 data.asignaturaSeccion=[{asignaturaId:'a',seccionId:'h',idGestor:'123',origen:'gestor-heredada-externa'}];
 data.gestorSecciones={ultimaCargaId:'ultima',ids:[{cargaId:'ultima',idSeccion:'123',asignaturaCodigo:'TRA01',estado:'pendiente_externa',madreDetectada:'D-IMI-N2-P1-C1'}]};
 const antes=JSON.stringify(data);mostrar(plan,{vinculado:false},'h',{});
 assert.match(tooltip.innerHTML,/Madre externa/);assert.match(tooltip.innerHTML,/D-IMI-N2-P1-C1/);assert.match(tooltip.innerHTML,/pendiente/i);assert.equal(JSON.stringify(data),antes);
});

test('al observar una clase heredada muestra origen sin cambiar campos de tarjeta',()=>{
 const {data,plan,tooltip,mostrar}=entorno();const antes=JSON.stringify(data);
 mostrar(plan,{vinculado:true,grupo:data.gruposDictacion[0],seccionVistaId:'h',seccionOrigenId:'m'},'h',{});
 assert.match(tooltip.innerHTML,/<span>Sección<\/span><strong>D-IMI-N2-P1-C1<\/strong>/);assert.doesNotMatch(tooltip.innerHTML,/Sección observada|Secciones vinculadas|D-IEL-N2-P1-C1|D-OTO-N2-P1-C1/);
 assert.equal(JSON.stringify(data),antes);
});
