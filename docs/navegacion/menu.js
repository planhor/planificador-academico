'use strict';
(() => {
 const navigation=document.getElementById('navegacionAplicaciones');
 const toggle=document.getElementById('btnPlegarNavegacion');
 const announcement=document.querySelector('.navigation-status');
 if(!navigation||!toggle)return;
 const buttons=[...navigation.querySelectorAll('.tab-btn')];
 const sidebar=navigation.closest('.application-sidebar');
 sidebar.addEventListener('wheel',event=>{
  if(event.ctrlKey||!event.deltaY)return;
  const scroller=event.target.closest('.dropdown-menu')||navigation;
  const unit=event.deltaMode===1?20:event.deltaMode===2?scroller.clientHeight:1;
  scroller.scrollTop+=event.deltaY*unit;
  event.preventDefault();
 },{passive:false});
 const header=document.querySelector('.app-header');
 const normalizeFloatingActions=()=>{
  for(const modal of document.querySelectorAll('#modalContainer .modal')){
   const groups=[];
   for(const child of [...modal.children]){
    if(child.matches('.form-group'))groups.push(child);
    else if(groups.length>=4)break;
    else groups.length=0;
   }
   if(groups.length>=4){const fields=document.createElement('div');fields.className='floating-form-grid';groups[0].before(fields);fields.append(...groups);}
   const actions=[...modal.children].filter(child=>child.matches('button.btn'));
   if(!actions.length)continue;
   const row=document.createElement('div');row.className='modal-actions floating-actions';
   row.append(...actions);modal.append(row);
  }
 };
 new MutationObserver(normalizeFloatingActions).observe(document.getElementById('modalContainer'),{childList:true,subtree:true});normalizeFloatingActions();
 const addFloatingClose=()=>{
  for(const modal of document.querySelectorAll('.modal-overlay .modal, dialog')){
   if(modal.querySelector('[data-window-close]'))continue;
   const close=document.createElement('button');close.type='button';close.className='floating-close';
   close.setAttribute('data-window-close','');
   close.setAttribute('aria-label','Cerrar ventana');close.title='Cerrar ventana';
   close.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
   close.addEventListener('click',()=>{
    const cancel=modal.querySelector('[data-window-dismiss]')||[...modal.querySelectorAll('button')].find(button=>button!==close&&/^(cancelar|cerrar(?: sin modificar)?|volver)$/i.test(button.textContent.trim())&&button.getClientRects().length);
    if(cancel){if(!cancel.disabled&&!cancel.closest('[inert]')) cancel.click();return;}
    if(modal.matches('dialog')){
     if(modal.open&&modal.dispatchEvent(new Event('cancel',{cancelable:true})))modal.close();
     return;
    }
    const overlay=modal.closest('.modal-overlay');
    if(!overlay||overlay.inert)return;
    overlay.dispatchEvent(new MouseEvent('click'));
    if(overlay.isConnected&&!overlay.classList.contains('closing')){
     document.dispatchEvent(new CustomEvent('planhor:cerrar-ventana',{detail:overlay}));
    }
   });
   const header=modal.querySelector(':scope > .modal-header');
   if(header){header.classList.add('modal-header-close');header.prepend(close);}
   else modal.prepend(close);
  }
 };
 new MutationObserver(addFloatingClose).observe(document.body,{childList:true,subtree:true});addFloatingClose();
 const seasonSelect=document.getElementById('selectorTemporada');
 const compactSeason=sidebar.querySelector('.application-season-compact');
 compactSeason.addEventListener('click',()=>{manualOverride=true;setSidebarExpanded(true);seasonSelect.focus();});
 const updateSeasonTitle=()=>{compactSeason.title='Temporada: '+(seasonSelect.selectedOptions[0]?.textContent||'Seleccionar');seasonSelect.title=compactSeason.title;};
 seasonSelect.addEventListener('change',updateSeasonTitle);new MutationObserver(updateSeasonTitle).observe(seasonSelect,{childList:true,subtree:true,characterData:true});updateSeasonTitle();
 const updateProfessionalTheme=()=>{
  const root=document.documentElement;
  root.dataset.professionalTheme=String(root.style.getPropertyValue('--accent').trim().toLowerCase()==='#176b87');
  root.dataset.professionalSeason=['Otoño','Invierno','Primavera','Verano'].find(name=>seasonSelect.selectedOptions[0]?.textContent.includes(name))||'Otoño';
 };
 new MutationObserver(updateProfessionalTheme).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
 seasonSelect.addEventListener('change',updateProfessionalTheme);
 new MutationObserver(updateProfessionalTheme).observe(seasonSelect,{childList:true,subtree:true});updateProfessionalTheme();
 const settingsButton=document.getElementById('btnMenu');
 const settingsMenu=document.getElementById('menuDropdown');
 const exportButton=document.getElementById('btnExportar');
 const exportMenu=document.getElementById('exportDropdown');
 const syncBox=document.getElementById('syncStatus');
 const saveStatus=document.getElementById('saveStatus');
 const updateSyncDescription=()=>{syncBox.title=saveStatus.classList.contains('visible')?saveStatus.textContent:document.getElementById('syncStatusText').textContent;};
 new MutationObserver(updateSyncDescription).observe(syncBox,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
 updateSyncDescription();
 exportMenu.querySelector('.application-export-back').addEventListener('click',()=>settingsButton.click());
 const updateExpanded=()=>{settingsButton.setAttribute('aria-expanded',String(settingsMenu.classList.contains('show')));exportButton.setAttribute('aria-expanded',String(exportMenu.classList.contains('show')));};
 updateExpanded();
 new MutationObserver(updateExpanded).observe(settingsMenu,{attributes:true,attributeFilter:['class']});new MutationObserver(updateExpanded).observe(exportMenu,{attributes:true,attributeFilter:['class']});

 const applicationTooltip=document.createElement('div');applicationTooltip.id='application-navigation-tooltip';applicationTooltip.className='application-navigation-tooltip';applicationTooltip.setAttribute('role','tooltip');applicationTooltip.hidden=true;document.body.append(applicationTooltip);
 function hideApplicationTooltip(){applicationTooltip.hidden=true;buttons.forEach(b=>{if(b.getAttribute('aria-describedby')===applicationTooltip.id)b.removeAttribute('aria-describedby');});}
 function showApplicationTooltip(button){
  if(!document.documentElement.classList.contains('application-menu-collapsed'))return;
  hideApplicationTooltip();applicationTooltip.textContent=button.getAttribute('aria-label')||'';if(!applicationTooltip.textContent)return;
  applicationTooltip.hidden=false;button.setAttribute('aria-describedby',applicationTooltip.id);
  const anchor=button.getBoundingClientRect(),edge=sidebar.getBoundingClientRect(),tip=applicationTooltip.getBoundingClientRect();
  applicationTooltip.style.left=Math.max(4,Math.min(edge.right+8,window.innerWidth-tip.width-4))+'px';
  applicationTooltip.style.top=Math.max(4,Math.min(anchor.top+(anchor.height-tip.height)/2,window.innerHeight-tip.height-4))+'px';
 }
 navigation.addEventListener('pointerover',e=>{const b=e.target.closest('.tab-btn');if(b&&navigation.contains(b))showApplicationTooltip(b);});
 navigation.addEventListener('pointerout',e=>{const b=e.target.closest('.tab-btn');if(b&&!b.contains(e.relatedTarget))hideApplicationTooltip();});
 navigation.addEventListener('focusin',e=>{const b=e.target.closest('.tab-btn');if(b)showApplicationTooltip(b);});
 navigation.addEventListener('focusout',hideApplicationTooltip);
 navigation.addEventListener('scroll',()=>{const b=buttons.find(x=>x===document.activeElement);if(b)showApplicationTooltip(b);else hideApplicationTooltip();},{passive:true});
 const searchBox=sidebar.querySelector('.application-search');
 const searchInput=document.getElementById('buscarAplicacion');
 const searchCount=document.getElementById('resultadoBusquedaAplicaciones');
 const compactSearch=searchBox.querySelector('.application-search-compact');
 compactSearch.addEventListener('click',()=>{manualOverride=true;setSidebarExpanded(true);searchInput.focus();});
 const emptySearch=navigation.querySelector('.application-search-empty');
 const normalizeSearch=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim();
 const filterApplications=()=>{
  const terms=normalizeSearch(searchInput.value).split(/\s+/).filter(Boolean);
  for(const button of buttons)button.hidden=!terms.every(term=>normalizeSearch(button.getAttribute('aria-label')).includes(term));
  const total=buttons.filter(button=>!button.hidden).length;
  searchCount.textContent=total+' '+(total===1?'aplicación':'aplicaciones');emptySearch.hidden=total!==0;
  navigation.scrollTop=0;searchBox.classList.toggle('has-query',terms.length>0);
  compactSearch.title=terms.length?'Buscar aplicación · filtro: '+searchInput.value:'Buscar aplicación';announcement.textContent=total===0?'No hay aplicaciones que coincidan.':searchCount.textContent+' disponibles.';
 };
 searchInput.addEventListener('input',filterApplications);
 searchInput.addEventListener('keydown',event=>{
  if(['Escape','ArrowDown','Enter'].includes(event.key))event.stopPropagation();
  if(event.key==='Escape'){event.preventDefault();searchInput.value='';filterApplications();}
  if(event.key==='ArrowDown'){const first=buttons.find(button=>!button.hidden);if(first){event.preventDefault();first.focus();}}
  if(event.key==='Enter'){event.preventDefault();const matches=buttons.filter(button=>!button.hidden);if(matches.length===1){matches[0].click();document.getElementById('contenidoPrincipal').focus();}}
 });
 filterApplications();
 const reportCard=document.querySelector('#panelReportes>.card');
 const reportFilters=document.createElement('div');reportFilters.className='report-filters';
 const reportCategory=document.getElementById('reporteCategoria').closest('.form-group');
 const reportType=document.getElementById('reporteTipo').closest('.form-group');
 reportCategory.querySelector('label').htmlFor='reporteCategoria';reportType.querySelector('label').htmlFor='reporteTipo';
 reportCard.prepend(reportFilters);
 reportFilters.append(reportCategory,reportType,reportCard.querySelector('.report-toolbar'));
 const teacherSheetToolbar=document.querySelector('#panelFichaDocente>.selection-panel');
 const teacherSheetActions=document.createElement('div');teacherSheetActions.className='teacher-sheet-actions';
 for(const button of [...teacherSheetToolbar.querySelectorAll(':scope>.btn')])teacherSheetActions.append(button);
 teacherSheetToolbar.append(teacherSheetActions);
 const planningPanel=document.getElementById('panelPlanificacion');
 const planningWorkspace=document.createElement('div');planningWorkspace.className='planning-schedule-area';
 planningPanel.querySelector('.selection-panel').after(planningWorkspace);
 for(const id of ['planProgreso','planMensajes','planComparador','scheduleContainer','planGridLegend'])planningWorkspace.append(document.getElementById(id));
 const selectionPanel=planningPanel.querySelector('.selection-panel');
 const modeEntry=document.createElement('div');modeEntry.className='planning-mode-entry';modeEntry.append(document.getElementById('planModeIdle'),document.getElementById('btnCancelarModo'));selectionPanel.prepend(modeEntry);
 const automation=document.createElement('details');automation.className='planning-automation';
 const automationSummary=document.createElement('summary');automationSummary.className='btn';automationSummary.textContent='⚡ Automatizar';
 const automationOptions=document.createElement('div');automationOptions.className='planning-automation-options';
 for(const id of ['btnAutoAsignatura','btnAutoSeccion','btnAutoGeneral','btnOptimizarHorario','btnRevertirAutoRapido'])automationOptions.append(document.getElementById(id));
 automation.append(automationSummary,automationOptions);document.getElementById('planModeTools').prepend(automation);
 automationOptions.addEventListener('click',event=>{if(event.target.closest('button'))automation.open=false;});
 automation.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();automation.open=false;automationSummary.focus();}});
 document.addEventListener('click',event=>{if(!automation.contains(event.target))automation.open=false;});
 const gridToolbar=document.createElement('div');gridToolbar.className='planning-grid-toolbar';
 const planningSummary=document.getElementById('planProgreso');planningSummary.classList.add('planning-panel-summary');selectionPanel.append(planningSummary);
 const summaryCard=document.createElement('section');summaryCard.className='planning-summary-card';summaryCard.setAttribute('aria-label','Resumen de planificación');selectionPanel.append(summaryCard);
 const renderPlanningSummary=()=>{
  const text=planningSummary.style.display==='none'?'':planningSummary.textContent.trim();
  const parts=text.split(' · ').filter(Boolean);
  const metrics=[['Presencial','—'],['Virtual','—'],['Total operativo','—'],['Alumnos','—']];
  const notes=[];
  for(const part of parts){
   const match=part.match(/^([^:]+):\s*(.*)$/);
   const index=match?metrics.findIndex(([label])=>label===match[1]||(label==='Presencial'&&match[1].startsWith('Componente '))):-1;
   if(index>=0){metrics[index]=[match[1],match[2]];}else notes.push(part);
  }
  summaryCard.replaceChildren();
  for(const [label,value] of metrics){const row=document.createElement('div');row.className='planning-summary-row';const name=document.createElement('span');name.textContent=label;const number=document.createElement('strong');number.textContent=value;row.append(name,number);summaryCard.append(row);}
  if(notes.length){const note=document.createElement('p');note.className='planning-summary-note';note.textContent=notes.join(' · ');summaryCard.append(note);}
  summaryCard.title=text?'Resumen de la asignatura seleccionada':'Selecciona una asignatura en modo planificación para ver sus valores';
 };
 new MutationObserver(renderPlanningSummary).observe(planningSummary,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['style']});renderPlanningSummary();
 modeEntry.before(document.getElementById('btnCompararSeccion'));
 planningWorkspace.prepend(gridToolbar);
 const updatePlanningOffset=()=>{const noticeHeight=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--preview-notice-height'))||0;document.documentElement.style.setProperty('--planning-top-offset',Math.ceil(header.getBoundingClientRect().height+noticeHeight)+'px');};
 new ResizeObserver(updatePlanningOffset).observe(header);updatePlanningOffset();
 const footer=document.querySelector('.app-footer');
 const updateFooterHeight=()=>document.documentElement.style.setProperty('--app-footer-height',Math.ceil(footer.getBoundingClientRect().height)+'px');
 new ResizeObserver(updateFooterHeight).observe(footer);updateFooterHeight();
 const scheduleGrid=document.getElementById('scheduleGrid');
 const gridLegend=document.getElementById('planGridLegend');
 const fitPlanningGrid=()=>{
  const rows=scheduleGrid.querySelectorAll('.grid-time').length;
  if(rows) scheduleGrid.style.setProperty('--planning-row-count',rows);
  const toolbarMargin=parseFloat(getComputedStyle(gridToolbar).marginBottom)||0;
  const scheduleStyle=getComputedStyle(document.getElementById('scheduleContainer'));
  const scheduleBorder=parseFloat(scheduleStyle.borderTopWidth)+parseFloat(scheduleStyle.borderBottomWidth);
  planningWorkspace.style.setProperty('--planning-grid-chrome',Math.ceil(gridToolbar.getBoundingClientRect().height+toolbarMargin+gridLegend.getBoundingClientRect().height+scheduleBorder)+'px');
 };
 const planningSizeObserver=new ResizeObserver(fitPlanningGrid);
 planningSizeObserver.observe(gridToolbar);planningSizeObserver.observe(gridLegend);
 new MutationObserver(fitPlanningGrid).observe(scheduleGrid,{childList:true});fitPlanningGrid();
 const updateCurrent=()=>{
  for(const button of buttons){if(button.classList.contains('active'))button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');}
  document.getElementById('contenidoPrincipal').classList.toggle('planning-sidebar-layout',buttons.some(button=>button.dataset.tab==='planificacion'&&button.classList.contains('active')));
 };
 updateCurrent();
 new MutationObserver(updateCurrent).observe(navigation,{subtree:true,attributes:true,attributeFilter:['class']});
 let sidebarMode='collapsed',manualOverride=null;
 try{sidebarMode=localStorage.getItem('planhor:menu:modo')||'collapsed';}catch(e){}
 if(!['auto','expanded','collapsed'].includes(sidebarMode))sidebarMode='collapsed';
 let seasonSelectionActive=false;
 const sidebarHasInteraction=()=>seasonSelectionActive||sidebar.contains(document.activeElement);
 const closeAutomaticSidebar=()=>{if(sidebarMode==='auto'&&manualOverride===null&&!sidebarHasInteraction()&&!sidebar.matches(':hover'))setSidebarExpanded(false);};
 const setSidebarExpanded=expanded=>{
  hideApplicationTooltip();
  document.documentElement.classList.toggle('application-menu-collapsed',!expanded);
  toggle.setAttribute('aria-expanded',String(expanded));toggle.setAttribute('aria-label',expanded?'Contraer menú de aplicaciones':'Expandir menú de aplicaciones');toggle.title=toggle.getAttribute('aria-label');
  toggle.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16"/><path d="${expanded?'M15 9l-3 3 3 3':'M12 9l3 3-3 3'}"/></svg>`;
 };
 const pinMenu=document.getElementById('sidebarPinMenu');
 const canvas=document.querySelector('.navigation-canvas');
 let canvasMotion=null;
 const applySidebarMode=()=>{
  const previousBounds=canvas?.getBoundingClientRect();
  setSidebarExpanded(manualOverride??(sidebarMode==='expanded'||(sidebarMode==='auto'&&(sidebar.matches(':hover')||sidebarHasInteraction()))));
  toggle.dataset.sidebarFixed=String(sidebarMode!=='auto');toggle.removeAttribute('aria-pressed');
  if(canvas&&!canvas.inert){
   canvasMotion?.cancel();
   const bounds=canvas.getBoundingClientRect();
   const delta=previousBounds.left-bounds.left;
   const scale=bounds.width>0?previousBounds.width/bounds.width:1;
   if((delta||scale!==1)&&document.documentElement.dataset.planhorMotion==='full'){
    canvasMotion=canvas.animate([
     {transformOrigin:'top left',transform:`translateX(${delta}px) scaleX(${scale})`},
     {transformOrigin:'top left',transform:'translateX(0) scaleX(1)'}
    ],{duration:180,easing:'cubic-bezier(.25,.1,.25,1)'});
   }
  }
  announcement.textContent=sidebarMode==='auto'?'Menú automático al pasar el puntero.':sidebarMode==='expanded'?'Menú fijado expandido.':'Menú fijado contraído.';
  for(const button of pinMenu.children)button.setAttribute('aria-pressed',String(button.dataset.mode===sidebarMode));
 };
 for(const button of pinMenu.children){
  button.addEventListener('click',()=>{sidebarMode=button.dataset.mode;manualOverride=null;try{localStorage.setItem('planhor:menu:modo',sidebarMode);}catch(e){}applySidebarMode();closePinMenu();});
 }
 const pinSummary=settingsMenu.querySelector('.sidebar-pin-trigger');
 function closePinMenu(){pinMenu.hidden=true;pinSummary.setAttribute('aria-expanded','false');}
 function placePinMenu(){const anchor=pinSummary.getBoundingClientRect(),menu=pinMenu.getBoundingClientRect(),margin=6;const right=anchor.right+4,left=anchor.left-menu.width-4;pinMenu.style.left=Math.max(margin,Math.min(right+menu.width<=innerWidth-margin?right:left,innerWidth-menu.width-margin))+'px';pinMenu.style.top=Math.max(margin,Math.min(anchor.top,innerHeight-menu.height-margin))+'px';}
 pinSummary.addEventListener('click',event=>{event.stopPropagation();if(!pinMenu.hidden){closePinMenu();return;}pinMenu.hidden=false;pinSummary.setAttribute('aria-expanded','true');placePinMenu();requestAnimationFrame(()=>{if(!pinMenu.hidden)placePinMenu();});});
 settingsMenu.addEventListener('scroll',()=>{if(!pinMenu.hidden)placePinMenu();});window.addEventListener('resize',()=>{if(!pinMenu.hidden)placePinMenu();});
 new MutationObserver(()=>{if(!settingsMenu.classList.contains('show'))closePinMenu();}).observe(settingsMenu,{attributes:true,attributeFilter:['class']});

 toggle.addEventListener('click',()=>{manualOverride=document.documentElement.classList.contains('application-menu-collapsed');setSidebarExpanded(manualOverride);});
 const enterSidebar=event=>{
  if(sidebarMode!=='auto'||manualOverride!==null)return;
  const bounds=sidebar.getBoundingClientRect();
  if(event.clientX>=bounds.left&&event.clientX<bounds.right&&event.clientY>=bounds.top&&event.clientY<bounds.bottom)setSidebarExpanded(true);
 };
 sidebar.addEventListener('pointerenter',enterSidebar);
 sidebar.addEventListener('pointermove',event=>{if(document.documentElement.classList.contains('application-menu-collapsed'))enterSidebar(event);});
 seasonSelect.addEventListener('pointerdown',event=>{
  if(seasonSelectionActive){
   seasonSelectionActive=false;
   event.preventDefault();
   seasonSelect.blur();
   queueMicrotask(closeAutomaticSidebar);
  }else seasonSelectionActive=true;
 });
 seasonSelect.addEventListener('keydown',event=>{
  if(['ArrowDown','ArrowUp','Home','End',' '].includes(event.key))seasonSelectionActive=true;
  if(['Escape','Tab'].includes(event.key)){seasonSelectionActive=false;queueMicrotask(closeAutomaticSidebar);}
 });
 seasonSelect.addEventListener('change',()=>{seasonSelectionActive=false;queueMicrotask(closeAutomaticSidebar);});
 document.addEventListener('pointerdown',event=>{
  if(event.target===seasonSelect)return;
  seasonSelectionActive=false;
  if(sidebarMode==='auto'&&manualOverride===null&&!sidebar.contains(event.target)&&!sidebar.matches(':hover'))setSidebarExpanded(false);
 },true);
 sidebar.addEventListener('pointerleave',()=>{closeAutomaticSidebar();});
 sidebar.addEventListener('focusin',()=>{if(sidebarMode==='auto'&&manualOverride===null)setSidebarExpanded(true);});
 sidebar.addEventListener('focusout',event=>{
  if(seasonSelectionActive&&event.relatedTarget===null)return;
  if(event.relatedTarget&&!sidebar.contains(event.relatedTarget))seasonSelectionActive=false;
  queueMicrotask(closeAutomaticSidebar);
 });
 sidebar.addEventListener('keydown',event=>{if(event.key==='Escape'&&!pinMenu.hidden){event.stopPropagation();closePinMenu();pinSummary.focus();}});
 applySidebarMode();
 let planningWasActive=false;
 const collapseOnPlanningEntry=()=>{
  const active=selectionPanel.classList.contains('plan-mode-active');
  if(!active)automation.open=false;
  if(active&&!planningWasActive&&sidebarMode==='auto'&&manualOverride===null)setSidebarExpanded(false);
  planningWasActive=active;
 };
 new MutationObserver(collapseOnPlanningEntry).observe(selectionPanel,{attributes:true,attributeFilter:['class']});
 collapseOnPlanningEntry();
 navigation.addEventListener('click',event=>{
  const button=event.target.closest('.tab-btn');
  if(button&&navigation.contains(button)){
   announcement.textContent='Módulo '+button.getAttribute('aria-label')+'.';
   if(inputMethod==='pointer'){
    button.blur();
    queueMicrotask(closeAutomaticSidebar);
   }
  }
 });
 let inputMethod='keyboard';
 document.addEventListener('pointerdown',()=>{inputMethod='pointer';},true);
 document.addEventListener('keydown',event=>{if(!['Shift','Control','Alt','Meta'].includes(event.key))inputMethod='keyboard';},true);
 document.addEventListener('change',event=>{
  if(inputMethod==='pointer'&&event.target.matches('select')&&document.activeElement===event.target)event.target.blur();
 });
 document.addEventListener('click',event=>{
  if(inputMethod!=='pointer')return;
  const result=event.target.closest('.search-results li,.search-results [role="option"]');
  if(!result)return;
  const field=result.closest('.search-box')?.querySelector('input');
  if(field)queueMicrotask(()=>{if(document.activeElement===field)field.blur();});
 },true);
})();
