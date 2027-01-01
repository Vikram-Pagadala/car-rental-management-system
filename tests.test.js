import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as M from './model.js';
test('synthetic seed, keys, readiness and availability',()=>{
 const s=M.seed();assert.ok(s.vehicles.every(v=>v.label.startsWith('Demo Vehicle ')&&v.keyTag.startsWith('DEMO-KEY-')));
 assert.equal(s.vehicles.length,6);assert.equal(M.metrics(s).out,1);
 assert.ok(M.readiness(s,'VH-106').some(r=>r.includes('Open defect')));
 assert.equal(M.available(s,'VH-101',M.today(),M.addDays(M.today(),1)),false);
 assert.equal(M.available(s,'VH-101',M.addDays(M.today(),1),M.addDays(M.today(),2)),true);
});
test('registry validates synthetic labels, odometer and references',()=>{
 const s=M.seed(),v=s.vehicles[1];
 assert.throws(()=>M.saveVehicle(s,{...v,label:'actual vehicle'},v.id),/sample label/);
 assert.throws(()=>M.saveVehicle(s,{...v,keyTag:'actual key'},v.id),/sample key/);
 assert.throws(()=>M.saveVehicle(s,{...v,odometer:v.odometer-1},v.id),/cannot decrease/);
 let n=M.saveVehicle(s,{...v,label:'Demo Vehicle New',keyTag:'DEMO-KEY-NEW'});assert.equal(n.vehicles.length,7);
 n=M.deleteVehicle(n,n.vehicles.at(-1).id);assert.equal(n.vehicles.length,6);
 assert.throws(()=>M.deleteVehicle(s,v.id),/Related records/);
});
test('half-open date validation, overlaps, reservation edit and cancel',()=>{
 let s=M.seed();const start=M.today(),end=M.addDays(start,1),input={vehicleId:'VH-104',customer:'Demo Renter Test',start,end};
 s=M.saveRental(s,input);const r=s.rentals.at(-1);
 assert.equal(M.available(s,r.vehicleId,start,end),false);
 assert.throws(()=>M.saveRental(s,input),/overlap/);
 assert.throws(()=>M.saveRental(s,{...input,end:start}),/later return/);
 s=M.saveRental(s,{...input,end:M.addDays(start,2)},r.id);
 assert.equal(s.rentals.at(-1).end,M.addDays(start,2));
 s=M.cancelRental(s,r.id);assert.equal(M.available(s,r.vehicleId,start,end),true);
});
test('reservation endpoints allow touching but not one shared calendar day',()=>{
 const vehicleId='VH-104',today=M.today(),day=n=>M.addDays(today,n);
 const input={vehicleId,customer:'Demo Renter Boundary',start:day(4),end:day(7)};
 const state=M.saveRental(M.seed(),input);
 for(const [from,to,free,reason] of [
  [2,4,true,'return at existing pickup'],
  [7,9,true,'pickup at existing return'],
  [2,5,false,'overlap only the first day'],
  [6,9,false,'overlap only the last day'],
 ]){
  const start=day(from),end=day(to);
  assert.equal(M.available(state,vehicleId,start,end),free,reason);
  const reserve=()=>M.saveRental(state,{...input,start,end});
  if(free)assert.doesNotThrow(reserve,reason);
  else assert.throws(reserve,/overlap/,reason);
 }
 const cancelled=M.cancelRental(state,state.rentals.at(-1).id);
 assert.equal(M.available(cancelled,vehicleId,day(4),day(7)),true);
});
test('outstanding custody blocks later reservations until return',()=>{
 const state=M.seed(),r=state.rentals.find(row=>row.status==='Checked out');
 const today=M.today(),start=M.addDays(today,2),end=M.addDays(today,3);
 r.start=M.addDays(today,-3);
 r.end=M.addDays(today,-1);
 const input={vehicleId:r.vehicleId,customer:'Demo Renter Later',start,end};
 assert.equal(M.available(state,r.vehicleId,start,end),false);
 assert.throws(()=>M.saveRental(state,input),/unavailable/);
 const returned=M.returnRental(state,r.id,r.outOdo,'Condition recorded');
 assert.equal(M.available(returned,r.vehicleId,start,end),true);
 assert.doesNotThrow(()=>M.saveRental(returned,input));
});
test('checkout and return update mileage and hold review-needed vehicles',()=>{
 let s=M.seed();const v=s.vehicles[3];
 s=M.saveRental(s,{vehicleId:v.id,customer:'Demo Renter Test',start:M.today(),end:M.addDays(M.today(),1)});const r=s.rentals.at(-1);
 s=M.checkoutRental(s,r.id,v.odometer);assert.equal(s.rentals.at(-1).status,'Checked out');
 assert.throws(()=>M.returnRental(s,r.id,v.odometer-1,'Condition recorded'),/cannot decrease/);
 s=M.returnRental(s,r.id,v.odometer+100,'Review needed');assert.equal(s.rentals.at(-1).status,'Returned');
 assert.equal(s.vehicles.find(x=>x.id===v.id).status,'Unavailable');assert.equal(M.openDefects(s,v.id).length,1);
});
test('incomplete checklist creates hold; record is not safety clearance',()=>{
 let s=M.seed();const v=s.vehicles[4];
 s=M.recordInspection(s,{vehicleId:v.id,date:M.today(),odometer:v.odometer,items:[M.INSPECTION_ITEMS[0]],review:'Review needed'});
 assert.equal(s.inspections.at(-1).result,'Review pending');assert.equal(M.inspectionStatus(s,v.id).due,true);
 assert.ok(M.readiness(s,v.id).length>0);
});
test('maintenance targets and cost history',()=>{
 let s=M.seed(),v=s.vehicles[2];const form={vehicleId:v.id,date:M.today(),odometer:v.odometer,type:'Workshop visit',costCents:500,nextServiceDate:M.addDays(M.today(),30),nextServiceOdo:v.odometer+1000};
 assert.throws(()=>M.recordService(s,{...form,nextServiceOdo:v.odometer}),/above/);
 s=M.recordService(s,form);assert.equal(s.services.at(-1).costCents,500);assert.equal(s.vehicles[2].nextServiceOdo,v.odometer+1000);
});
test('tire replacement preserves previous sample record',()=>{
 let s=M.seed(),v=s.vehicles[0];
 s=M.recordTire(s,{vehicleId:v.id,date:M.today(),odometer:v.odometer,position:M.TIRE_POSITIONS[0],spec:M.TIRES[1],costCents:2000});
 const position=s.tires.filter(t=>t.vehicleId===v.id&&t.position===M.TIRE_POSITIONS[0]);assert.equal(position.length,2);assert.equal(position[0].current,false);assert.equal(position[1].current,true);
});
test('defect review leaves vehicle unavailable and costs are tracked',()=>{
 let s=M.seed(),v=s.vehicles[1];s=M.recordDefect(s,{vehicleId:v.id,type:M.DEFECT_TYPES[0],date:M.today(),costCents:3000});const id=s.defects.at(-1).id;assert.equal(M.openDefects(s,v.id).length,1);
 s=M.closeDefect(s,id);assert.equal(M.openDefects(s,v.id).length,0);assert.equal(s.vehicles[1].status,'Unavailable');
 assert.equal(M.reportRows(s,M.today(),M.today()).find(r=>r.vehicleId===v.id).incidentCents,3000);
 assert.match(M.reportCSV(s),/^vehicleId,label,returnedRentals,recordedKm/);
 assert.equal(s.activity.length,2);
});
test('storage round-trip and denied storage fallback',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};const original=M.seed();assert.equal(M.persist(original,storage),true);assert.deepEqual(M.readState(storage),original);
 assert.equal(M.readState({getItem:()=>'{'}).vehicles.length,6);assert.equal(M.persist(original,{setItem:()=>{throw Error('denied')}}),false);
});
test('app imports and renders all eleven views with minimal DOM contract',async()=>{
 const elements=new Map(),events={};function el(id){if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',addEventListener(){},setAttribute(){},removeAttribute(){}});return elements.get(id)}
 globalThis.document={getElementById:el,querySelectorAll:()=>[]};globalThis.location={hash:'#overview'};globalThis.window={localStorage:{getItem:()=>null,setItem(){}},addEventListener:(k,f)=>events[k]=f,scrollTo(){}};
 try{await import('./report-tools.js');await import('./app.js');assert.match(el('content').innerHTML,/Ten core workflows/);assert.match(el('content').innerHTML,/Rental lifecycle/);assert.match(el('content').innerHTML,/Share ideas in Discussions/);assert.match(el('content').innerHTML,/hero.svg/);
 for(const [view,expected] of Object.entries({fleet:'Fleet registry',availability:'Fleet calendar',rentals:'Rental history',returns:'Custody workflow',inspections:'Checklist records',maintenance:'Service record history',tires:'Installation and replacement history',defects:'Review log',reports:'Fleet operating summary',activity:'Action log'})){location.hash='#'+view;events.hashchange();assert.match(el('content').innerHTML,new RegExp(expected));}
 }finally{delete globalThis.document;delete globalThis.location;delete globalThis.window}
});

import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const guideSource=readFileSync(new URL('./guide.js',import.meta.url),'utf8');
test('first-visit walkthrough steps, skip, reopen, finish and dismissal persist', () => {
  const elements = new Map(), stored = new Map();
  const get = id => {
    if (!elements.has(id)) elements.set(id, {
      id, handlers: {}, style: {}, open: false, textContent: '', disabled: false,
      addEventListener(event, cb) { this.handlers[event] = cb; },
      show() { this.open = true; },
      append() {}, scrollIntoView() { this.scrolled=true; },
      classList: {add(x){this.active=x},remove(){this.active=null}},
      close() { this.open = false; this.handlers.close?.(); },
      focus() { this.focused = true; }, setAttribute() {},
    });
    return elements.get(id);
  };
  const doc = {readyState:'complete', body:get('body'), getElementById:get, activeElement:get('body'), createElement:()=>get('arrow'), querySelector:()=>get('heading')};
  const location = {hash:'#overview'};
  const context = {document:doc, location, setTimeout:f=>f(), window:{addEventListener(){},localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)}}};
  vm.runInNewContext(guideSource, context);
  assert.equal(get('welcome-guide').open,true);
  assert.match(get('guide-progress').textContent,/Step 1 of 8/);
  assert.equal(get('guide-back').disabled,true);
  get('guide-next').handlers.click();
  assert.match(get('guide-progress').textContent,/Step 2 of 8/);
  assert.equal(get('heading').classList.active,'apple-guide-target');
  assert.equal(get('heading').scrolled,true);
  get('guide-explore').handlers.click();assert.equal(get('heading').focused,true);
  assert.notEqual(location.hash,'#overview');
  get('guide-back').handlers.click();
  assert.equal(location.hash,'#overview');
  get('guide-skip').handlers.click();
  assert.equal(get('welcome-guide').open,false);assert.ok([...stored.values()].includes('seen'));assert.equal(get('heading').classList.active,null);
  vm.runInNewContext(guideSource,context);
  assert.equal(get('welcome-guide').open,false);
  get('open-guide').handlers.click();
  assert.equal(get('welcome-guide').open,true);
  for(let i=0;i<7;i++)get('guide-next').handlers.click();
  assert.match(get('guide-progress').textContent,/Step 8 of 8/);
  assert.equal(get('guide-next').textContent,'Finish');
  get('guide-next').handlers.click();
  assert.equal(get('welcome-guide').open,false);
  assert.equal(get('heading').focused,true);
});

test('dashboard charts count current records and recorded costs',()=>{
 let s=M.seed();const d=M.dashboardData(s);
 assert.equal(d.fleet.reduce((n,r)=>n+r.value,0),s.vehicles.length);
 assert.equal(d.rentals.reduce((n,r)=>n+r.value,0),s.rentals.length);
 assert.equal(d.costs.reduce((n,r)=>n+r.value,0),M.reportRows(s).reduce((n,r)=>n+r.totalCents,0));
 s=M.recordDefect(s,{vehicleId:'VH-104',type:'Workshop review',date:M.today(),costCents:5000});
 const next=M.dashboardData(s);assert.equal(next.costs.find(x=>x.label==='Incident records').value,5000);
 assert.equal(next.fleet.find(x=>x.label==='Record hold / due').value,d.fleet.find(x=>x.label==='Record hold / due').value+1);
});

test('report helper filters inclusive dates and prevents CSV injection',()=>{const R=globalThis.PortfolioReports;assert.equal(R.range([['2026-12-01'],['2026-12-31'],['2027-01-01']],0,'2026-12-01','2026-12-31').length,2);assert.equal(R.range([['2026-12-01']],0,'2027-01-01','2027-01-31').length,0);assert.throws(()=>R.range([],0,'2026-12-31','2026-12-01'),/From must/);assert.match(R.csv(['A'],[['=1+1']]),/\x27=1\+1/);});
