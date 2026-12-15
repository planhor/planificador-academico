const test = require('node:test');
const assert = require('node:assert/strict');

const { crearDatosBase } = require('./fixtures/datos-base');
const { crearPlanificacionPrueba } = require('./helpers/crear-planificacion');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function cambiarDocentePrueba(idDestino) {
    const source = fs.readFileSync(path.join(__dirname, '../docs/planificador_modulos/planificacion.js'), 'utf8');
    const inicio=source.indexOf('        function cambiarDocenteAsignatura(');
    const fin=source.indexOf('        function grupoOrganizarSalas(',inicio);
    assert.ok(inicio>=0&&fin>inicio);
    const code=source.slice(inicio,fin);
    const data = crearDatosBase();
    data.configuracion.bloquesSemestralesMax = 1;
    data.docentes.push({id:'docente-nn', nombre:'Docente NN'});
    const plan = {id:'p', seccionId:'sec-1', asignaturaId:'asi-1', docenteId:'doc-1', salaId:'sala-1', dia:0, bloque:1};
    data.planificaciones.push(plan, {id:'previo', seccionId:'otra', asignaturaId:'otra', docenteId:idDestino, salaId:'otra', dia:1, bloque:2});
    const elements = {modalContainer:{}, nuevoDocenteTodos:{value:idDestino, appendChild(){}}, btnCambiarDocenteTodos:{}, modalOverlay:{}};
    const avisos=[];
    const ctx = {DOCENTE_NN_ID:'docente-nn', DIAS:['Lunes'], getPlanificacionesFiltradas:ids=>data.planificaciones.filter(p=>!ids.includes(p.id)), toast:m=>avisos.push(m), pushUndo(){}, guardar(){}, reconstruirIndices(){}, cerrarModal(){}};
    const document = {getElementById:id=>elements[id], createElement:()=>({})};
    const sandbox = {getData:()=>data,ctx,document,checkDisponibilidadDocente:()=>({ok:true}),registrarMemoriaPlanificacion(){},contextoMemoriaDesdePlan:()=>({}),construirGrilla(){},actualizarSelectoresPlan(){},refrescarDespuesCambioPlanificacion(){}};
    vm.runInNewContext(code+';this.abrir=cambiarDocenteAsignatura',sandbox);
    sandbox.abrir(plan);
    elements.btnCambiarDocenteTodos.onclick();
    return {plan,avisos};
}

test('cambio masivo hacia NN no aplica límite individual semestral', () => {
    const {plan,avisos}=cambiarDocentePrueba('docente-nn');
    assert.equal(plan.docenteId,'docente-nn');
    assert.ok(!avisos.some(a=>a.includes('límite semestral')));
});

test('cambio masivo a docente real conserva límite semestral', () => {
    const {plan,avisos}=cambiarDocentePrueba('doc-1');
    assert.equal(plan.docenteId,'doc-1');
    assert.ok(avisos.some(a=>a.includes('límite de la temporada')));
});

test('NN ignora su propia reserva de sala al revisar un bloque existente', () => {
    const data = crearDatosBase();
    data.docentes.push({id:'docente-nn', nombre:'Docente NN', disponibilidad:[]});
    data.planificaciones.push({id:'p', seccionId:'sec-1', asignaturaId:'asi-1', docenteId:'docente-nn', salaId:'sala-1', dia:2, bloque:4});
    const {api} = crearPlanificacionPrueba(data);
    assert.equal(api.checkDisponibilidad('docente-nn',2,4,'sec-1',{ignorarIds:['p']}).ok,true);
});

test('NN verifica la sala solicitada, no otra sala elegida en la interfaz', () => {
    const data = crearDatosBase();
    data.docentes.push({id:'docente-nn', nombre:'Docente NN', disponibilidad:[]});
    data.planificaciones.push({id:'p', seccionId:'sec-otra', asignaturaId:'otra', docenteId:'otro', salaId:'sala-1', dia:2, bloque:4});
    const {api} = crearPlanificacionPrueba(data);
    assert.equal(api.checkDisponibilidad('docente-nn',2,4,'sec-1',{salaId:'sala-libre',tipo:'presencial'}).ok,true);
});

test('Docente NN no puede usar una sala física ocupada', () => {
    const data = crearDatosBase();
    data.docentes.push({ id: 'docente-nn', nombre: 'Docente NN', disponibilidad: [] });
    data.planificaciones.push({id:'p', seccionId:'sec-otra', asignaturaId:'otra', docenteId:'otro', salaId:'sala-1', dia:2, bloque:4});
    const { api } = crearPlanificacionPrueba(data);
    assert.equal(api.checkDisponibilidad('docente-nn', 2, 4, 'sec-1').ok, false);
});

test('NN permite coincidencia en sala virtual y TRO2', () => {
    for (const tipo of ['virtual','tro2']) {
        const data = crearDatosBase();
        data.docentes.push({id:'docente-nn', nombre:'Docente NN', disponibilidad:[]});
        data.sel.tipo = tipo === 'virtual' ? 'virtual' : 'presencial';
        data.sel.salaId = tipo === 'virtual' ? 'sala-virtual' : 'sala-tro2';
        data.planificaciones.push({id:'p', seccionId:'sec-otra', asignaturaId:'otra', docenteId:'docente-nn', salaId:data.sel.salaId, dia:2, bloque:4});
        const {api} = crearPlanificacionPrueba(data);
        assert.equal(api.checkDisponibilidad('docente-nn',2,4,'sec-1').ok, true, tipo);
    }
});
