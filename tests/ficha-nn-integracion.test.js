const test=require('node:test');
const assert=require('node:assert/strict');
const {cargarModulo}=require('./helpers/cargar-modulo');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

test('exportar una ficha NN informa claramente la limitación',async()=>{
 const src=fs.readFileSync(path.join(__dirname,'../docs/planificador_modulos/ficha-docente.js'),'utf8');
 const code=src.slice(src.indexOf('        async function exportarFichaPDF(){'),src.indexOf('        function docentesFichaExportables(){'));
 const avisos=[];
 const sandbox={getData:()=>({docentes:[]}),document:{getElementById:()=>({value:'__vista_nn_transversal__'})},ctx:{nnVista:{es:()=>true},toast:(msg)=>avisos.push(msg)}};
 vm.runInNewContext(code+';this.pdf=exportarFichaPDF;this.jpg=exportarFichaJPG;',sandbox);
 await sandbox.pdf();await sandbox.jpg();
 assert.equal(avisos.length,2);
 assert.ok(avisos.every(x=>/Vista Horarios/.test(x)));
});

function entorno(){
 const nn='__vista_nn_area__:Energía';
 const data={docentes:[],carreras:[{id:'c',area:'Energía'}],niveles:[{id:'n',carreraId:'c'}],gruposDictacion:[],vinculosElectivos:[],asignaturas:[{id:'a',area:'especialidad',codigo:'A1',nombre:'Motores'},{id:'b',area:'especialidad',codigo:'B2',nombre:'Circuitos'}],secciones:[{id:'s1',nivelId:'n',nombre:'S1'},{id:'s2',nivelId:'n',nombre:'S2'}],salas:[{id:'r1',nombre:'Sala 1'},{id:'r2',nombre:'Sala 2'}],planificaciones:[{id:'p1',docenteId:'nn',asignaturaId:'a',seccionId:'s1',salaId:'r1',dia:0,bloque:1},{id:'p2',docenteId:'nn',asignaturaId:'b',seccionId:'s2',salaId:'r2',dia:0,bloque:1}],configuracion:{}};
 const nodes={fichaDocente:{value:nn,innerHTML:''},fichaEspFiltro:{value:'__todas__',innerHTML:''},fichaContenido:{style:{},innerHTML:''}};
 const document={getElementById:id=>nodes[id]||null};
 const ctx={getData:()=>data,DOCENTE_NN_ID:'nn',DIAS:['Lunes'],BLOQUES:[{n:1,inicio:'08:00',fin:'08:45'}],colorSeguro:(c,f)=>c||f,escapeHTML:v=>String(v??''),escapeAttr:v=>String(v??''),optionHTML:(id,label)=>`<option value="${id}">${label}</option>`};
 ctx.nnVista=cargarModulo('vista-horario.js','PlanificadorVistaHorario',{document}).create(ctx).nnVista;
 const ficha=cargarModulo('ficha-docente.js','PlanificadorFichaDocente',{document}).create(ctx);
 return {ficha,nodes,nn,data};
}
test('selector de ficha incluye NN por área sin crear docentes',()=>{const {ficha,nodes,data}=entorno();ficha.actualizarFichaDocentes();assert.match(nodes.fichaDocente.innerHTML,/NN · Energía/);assert.match(nodes.fichaEspFiltro.innerHTML,/Energía/);assert.equal(data.docentes.length,0);});
test('ficha NN conserva el formato normal y muestra coincidencias y carga',()=>{const {ficha,nodes,nn}=entorno();ficha.renderFichaDocente(nn);const h=nodes.fichaContenido.innerHTML;assert.match(h,/teacher-sheet-summary/);assert.match(h,/Resumen carga académica/);assert.match(h,/table-layout:fixed/);assert.match(h,/A1/);assert.match(h,/B2/);assert.match(h,/S1/);assert.match(h,/S2/);assert.match(h,/36/);assert.doesNotMatch(h,/Capacidad defendible/);assert.match(h,/data-plan-id="p1"/);assert.match(h,/data-plan-id="p2"/);});
