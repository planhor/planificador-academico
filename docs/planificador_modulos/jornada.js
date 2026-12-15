(function(){
    const horasIniciales=[
        ['08:00','08:45'],['08:45','09:30'],['09:40','10:25'],['10:25','11:10'],
        ['11:20','12:05'],['12:05','12:50'],['13:15','14:00'],['14:00','14:45'],
        ['14:55','15:40'],['15:40','16:25'],['16:35','17:20'],['17:20','18:05'],
        ['18:30','19:10'],['19:10','19:50'],['19:50','20:30'],['20:30','21:10'],
        ['21:10','21:50'],['21:50','22:30']
    ];
    const MAX_BLOQUES=36, MAX_ID=512;
    const aMinutos=hora=>typeof hora==='string'&&/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(hora)?Number(hora.slice(0,2))*60+Number(hora.slice(3)):NaN;
    const aHora=minutos=>Number.isInteger(minutos)&&minutos>=0&&minutos<1440?`${String(Math.floor(minutos/60)).padStart(2,'0')}:${String(minutos%60).padStart(2,'0')}`:'';
    const inicial=()=>horasIniciales.map(([inicio,fin],i)=>({n:i+1,nombre:`B${i+1}`,inicio,fin}));
    const esNombreAutomatico=b=>!b.nombre||b.nombre===`B${b.n}`;
    const etiqueta=(b,indice)=>esNombreAutomatico(b)?`Bloque ${indice+1}`:b.nombre;
    function validar(filas){
        if(!Array.isArray(filas)||!filas.length||filas.length>MAX_BLOQUES) return {mensaje:`La jornada debe tener entre 1 y ${MAX_BLOQUES} bloques.`};
        const bloques=[], ids=new Set();
        for(let i=0;i<filas.length;i++){
            const fila=filas[i], n=fila?.n;
            if(!Number.isInteger(n)||n<1||n>MAX_ID||ids.has(n)) return {mensaje:'Hay un identificador de bloque inválido o repetido.',n};
            ids.add(n);
            const referencia=n<=18?n:fila.referencia;
            if(!Number.isInteger(referencia)||referencia<0||referencia>18||(i&&referencia<bloques[i-1].referencia)) return {mensaje:`B${n} no respeta el orden de la jornada.`,n};
            const {inicio,fin}=fila;
            const nombre=typeof fila.nombre==='string'?fila.nombre.replace(/[\u0000-\u001f\u007f]/g,'').trim():'';
            const hIni=aMinutos(inicio), hFin=aMinutos(fin);
            if(!nombre||nombre.length>32) return {mensaje:`Escribe un nombre de 1 a 32 caracteres para B${n}.`,n,campo:'nombre'};
            if(!Number.isFinite(hIni)||!Number.isFinite(hFin)||hFin<=hIni) return {mensaje:`El término de B${n} debe ser posterior a su inicio, el mismo día.`,n,campo:'inicio'};
            if(i&&hIni<bloques[i-1].hFin) return {mensaje:`B${n} se superpone con B${bloques[i-1].n} o queda antes de él.`,n,campo:'inicio'};
            bloques.push({n,nombre,inicio,fin,hIni,hFin,referencia,etiqueta:etiqueta({n,nombre},i)});
        }
        return {bloques};
    }
    const serializar=bloques=>bloques.map(({n,nombre,inicio,fin,referencia})=>({n,nombre,inicio,fin,...(n>18?{referencia}:{})}));
    function registro(bloques,siguienteId){
        return {bloques:serializar(bloques),siguienteId:Math.max(19,...bloques.map(b=>b.n+1),Number.isInteger(siguienteId)&&siguienteId<=MAX_ID+1?siguienteId:19)};
    }
    function leerRegistro(valor){
        const {bloques}=validar(Array.isArray(valor)?valor:valor?.bloques);
        return bloques?registro(bloques,valor.siguienteId):null;
    }
    function paraTemporada(data,id){
        const mapa=data?.jornadasPorTemporada;
        const entrada=id&&mapa&&Object.hasOwn(mapa,id)?mapa[id]:null;
        return validar(Array.isArray(entrada)?entrada:entrada?.bloques).bloques||validar(inicial()).bloques;
    }
    function normalizarMapa(data){
        const mapa=data.jornadasPorTemporada;
        if(!mapa||typeof mapa!=='object'||Array.isArray(mapa)) return {};
        return Object.fromEntries(Object.entries(mapa).flatMap(([id,valor])=>{
            if(['__proto__','constructor','prototype'].includes(id)) return [];
            const limpio=leerRegistro(valor);
            return limpio?[[id,limpio]]:[];
        }));
    }
    function planesConBloque(data){
        const externas=(data.cargasExternasDocente||[]).flatMap(c=>(c.bloques||[]).map(b=>({...b,docenteId:c.docenteId,externa:true,nombre:c.nombre})));
        return [...(data.planificaciones||[]),...externas];
    }
    function fueraDeJornada(data,bloques){
        const ids=new Set(bloques.map(b=>b.n));
        return planesConBloque(data).filter(p=>!ids.has(Number(p.bloque)));
    }
    function inconsistencias(data){
        return Object.keys(data?.jornadasPorTemporada||{}).flatMap(id=>{
            const temporada=data.temporadaData?.[id];
            return temporada?fueraDeJornada(temporada,paraTemporada(data,id)).map(p=>({temporadaId:id,bloque:p.bloque})):[];
        });
    }
    function colisionesNuevosBloques(base,local,remoto){
        const conflictos=[];
        for(const id of Object.keys(local?.jornadasPorTemporada||{})){
            if(!Object.hasOwn(remoto?.jornadasPorTemporada||{},id)) continue;
            const previos=new Set(paraTemporada(base,id).map(b=>b.n));
            const remotos=new Map(paraTemporada(remoto,id).map(b=>[b.n,b]));
            const ocupados=new Set([local,remoto].flatMap(estado=>planesConBloque(estado.temporadaData?.[id]||{})).map(p=>Number(p.bloque)));
            paraTemporada(local,id).forEach(b=>{
                const r=remotos.get(b.n);
                if(!previos.has(b.n)&&r&&ocupados.has(b.n)&&(b.inicio!==r.inicio||b.fin!==r.fin||b.nombre!==r.nombre||b.referencia!==r.referencia)) conflictos.push({temporadaId:id,bloque:b.n});
            });
        }
        return conflictos;
    }
    function sugerir(datos,despues,n){
        const anterior=datos[despues], posterior=datos[despues+1];
        const inicio=anterior?aMinutos(anterior.fin):0;
        const fin=posterior?aMinutos(posterior.inicio):1439;
        const espacio=fin-inicio;
        return {n,nombre:`B${n}`,referencia:anterior?.referencia??anterior?.n??0,inicio:Number.isFinite(inicio)?aHora(inicio):'',fin:espacio>0?aHora(inicio+Math.min(45,espacio)):''};
    }
    function impacto(data,anteriores,nuevos){
        const previo=new Map(anteriores.map(b=>[b.n,b])), posterior=new Map(nuevos.map(b=>[b.n,b]));
        const tiemposEditados=new Set(nuevos.filter(b=>previo.has(b.n)&&(b.inicio!==previo.get(b.n).inicio||b.fin!==previo.get(b.n).fin)).map(b=>b.n));
        const planes=planesConBloque(data);
        const afectados=planes.filter(p=>tiemposEditados.has(Number(p.bloque))).length;
        const minimo=(Number(data.configuracion?.horasDescanso)||0)*60;
        if(!afectados||minimo<=0) return {afectados,descansos:0};
        const porDocente=new Map();
        planes.forEach(p=>{
            const id=p.docenteId, dia=Number(p.dia), bloque=Number(p.bloque);
            if(!id||id==='__docente_nn__'||!Number.isInteger(dia)||dia<0||dia>5||!previo.has(bloque)||!posterior.has(bloque)) return;
            if(!porDocente.has(id)) porDocente.set(id,Array.from({length:6},()=>[]));
            porDocente.get(id)[dia].push(bloque);
        });
        let descansos=0;
        const descanso=(bloques,hoy,manana)=>1440-Math.max(...hoy.map(id=>bloques.get(id).hFin))+Math.min(...manana.map(id=>bloques.get(id).hIni));
        porDocente.forEach(dias=>{
            for(let d=0;d<dias.length-1;d++){
                if(!dias[d].length||!dias[d+1].length) continue;
                const antes=descanso(previo,dias[d],dias[d+1]), despues=descanso(posterior,dias[d],dias[d+1]);
                if(despues<minimo&&despues<antes) descansos++;
            }
        });
        return {afectados,descansos};
    }
    window.PlanificadorJornada={MAX_BLOQUES,MAX_ID,aMinutos,aHora,inicial,esNombreAutomatico,etiqueta,validar,serializar,registro,leerRegistro,paraTemporada,normalizarMapa,planesConBloque,fueraDeJornada,inconsistencias,colisionesNuevosBloques,sugerir,impacto};
})();
