const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../docs/planificador_modulos/planificacion.js'),'utf8');
const code=source.slice(source.indexOf('        function posicionarPopupEnPuntero('),source.indexOf('        function mostrarPopupAlternativasCelda('));

function escenario(rect,viewport={width:756,height:413},altoPanel=150){
 const listeners={};
 const panel={style:{},get offsetWidth(){return Math.min(210,parseFloat(this.style.maxWidth)||210)},get offsetHeight(){return Math.min(altoPanel,parseFloat(this.style.maxHeight)||altoPanel)}};
 const submenu={getBoundingClientRect:()=>rect,querySelector:()=>panel,addEventListener:(tipo,fn)=>{listeners[tipo]=fn}};
 const popup={style:{},offsetWidth:280,offsetHeight:130,querySelectorAll:()=>[submenu]};
 const window={innerWidth:viewport.width,innerHeight:viewport.height,scrollX:0,scrollY:0};
 const document={documentElement:{scrollLeft:0,scrollTop:0}};
 const sandbox={window,document};vm.runInNewContext(code+';this.posicionar=posicionarPopupEnPuntero;',sandbox);
 sandbox.posicionar(popup,{getBoundingClientRect:()=>({left:100,right:200,top:100,bottom:130})},null);
 return {panel,listeners,abrir(tipo){listeners[tipo]?.(); const left=rect.left+(panel.style.left?parseFloat(panel.style.left):rect.width-2);const top=rect.top+(panel.style.top?parseFloat(panel.style.top):0);return {left,top,right:left+panel.offsetWidth,bottom:top+panel.offsetHeight}}};
}

test('submenú en borde derecho se abre completamente dentro de pantalla',()=>{
 const s=escenario({left:383,right:667,top:180,bottom:210,width:284});
 const r=s.abrir('mouseenter');assert.ok(r.left>=8&&r.right<=748,JSON.stringify(r));
});

test('submenú con foco en borde inferior se mantiene visible',()=>{
 const s=escenario({left:100,right:300,top:350,bottom:380,width:200});
 const r=s.abrir('focusin');assert.ok(r.top>=8&&r.bottom<=405,JSON.stringify(r));
});

test('un submenú demasiado alto limita su caja completa y habilita scroll',()=>{
 const s=escenario({left:100,right:300,top:350,bottom:380,width:200},undefined,1000);
 const r=s.abrir('focusin');
 assert.equal(s.panel.style.boxSizing,'border-box');
 assert.equal(s.panel.style.overflowY,'auto');
 assert.ok(parseFloat(s.panel.style.maxHeight)<=397);
 assert.ok(r.top>=8&&r.bottom<=405,JSON.stringify(r));
});

test('un submenú se ajusta al ancho de una ventana muy estrecha',()=>{
 const s=escenario({left:10,right:160,top:30,bottom:60,width:150},{width:180,height:300});
 const r=s.abrir('mouseenter');assert.ok(r.left>=8&&r.right<=172,JSON.stringify(r));
});
