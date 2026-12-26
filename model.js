export const KEY='axletrack-demo-v1';
export const VEHICLE_TYPES=['Compact','Sedan','SUV','Van'];
export const FUEL=['Petrol','Diesel','Hybrid','Electric'];
export const VEHICLE_STATUS=['Available','Unavailable'];
export const RENTAL_STATUS=['Reserved','Checked out','Returned','Cancelled'];
export const INSPECTION_ITEMS=['Key inventory','Registration document (demo)','Exterior condition recorded','Interior condition recorded','Odometer recorded','Defects reviewed'];
export const SERVICE_TYPES=['Scheduled service','Workshop visit','Inspection follow-up','Other workshop activity'];
export const TIRE_POSITIONS=['Front left','Front right','Rear left','Rear right'];
export const TIRES=['Synthetic spec A','Synthetic spec B','Synthetic spec C'];
export const DEFECT_TYPES=['Workshop review','Custody discrepancy','Condition discrepancy','Documentation issue'];
const copy=s=>JSON.parse(JSON.stringify(s));
const need=(x,m)=>{if(!x) throw Error(m)};
export function today(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
export function addDays(date,n){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return today(d)}
function isDate(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+'T00:00:00Z');return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===v}
function integer(v,min=0,max=9999999){return Number.isInteger(Number(v))&&v!==''&&v!==null&&Number(v)>=min&&Number(v)<=max}
function date(v,label='date'){need(isDate(v),'Choose a valid '+label+'.');return v}
const offset=n=>addDays(today(),n);
const getVehicle=(s,id)=>s.vehicles.find(v=>v.id===id);
const getRental=(s,id)=>s.rentals.find(v=>v.id===id);
const money=v=>{need(integer(v,0,100000000),'Use a nonnegative whole-cent demo cost.');return Number(v)};
function history(s,action,detail){s.activity.unshift({id:'EV-'+s.nextActivity++,date:today(),action,detail});return s}
export function seed(){
 const vehicles=Array.from({length:6},(_,i)=>({id:'VH-'+(101+i),label:'Demo Vehicle '+String(i+1).padStart(2,'0'),type:VEHICLE_TYPES[i%4],fuel:FUEL[i%4],modelYear:2022+i%3,odometer:22000+i*1365,keyTag:'DEMO-KEY-'+(101+i),condition:i===5?'Review needed':'Condition recorded',status:i===5?'Unavailable':'Available',nextServiceDate:offset(i===2?4:60+i*7),nextServiceOdo:30000+i*1365}));
 const rentals=[
 {id:'RT-501',vehicleId:'VH-101',customer:'Demo Renter 01',start:offset(-1),end:offset(1),status:'Checked out',outOdo:22000,returnOdo:null},
 {id:'RT-502',vehicleId:'VH-102',customer:'Demo Renter 02',start:offset(1),end:offset(4),status:'Reserved',outOdo:null,returnOdo:null},
 {id:'RT-503',vehicleId:'VH-103',customer:'Demo Renter 03',start:offset(-5),end:offset(-2),status:'Returned',outOdo:24000,returnOdo:24730},
 ];
 const inspections=vehicles.slice(0,5).map((v,i)=>({id:'IN-'+(301+i),vehicleId:v.id,date:offset(-i),odometer:v.odometer,items:[...INSPECTION_ITEMS],result:'Recorded complete'}));
 const services=[{id:'SV-401',vehicleId:'VH-103',date:offset(-32),odometer:24000,type:'Scheduled service',costCents:65000}];
 const tires=vehicles.flatMap((v,i)=>TIRE_POSITIONS.map((position,j)=>({id:'TR-'+(201+i*4+j),vehicleId:v.id,position,spec:TIRES[i%3],date:offset(-45-i),odometer:v.odometer-2000,costCents:0,current:true})));
 const defects=[{id:'DF-601',vehicleId:'VH-106',type:'Workshop review',date:offset(-1),status:'Open',costCents:0}];
 return {version:1,vehicles,rentals,inspections,services,tires,defects,activity:[],nextVehicle:107,nextRental:504,nextInspection:306,nextService:402,nextTire:225,nextDefect:602,nextActivity:1};
}
export function readState(storage){
 try {const s=JSON.parse(storage.getItem(KEY)||'null');if(s?.version===1&&['vehicles','rentals','inspections','services','tires','defects','activity'].every(k=>Array.isArray(s[k]))&&['nextVehicle','nextRental','nextInspection','nextService','nextTire','nextDefect','nextActivity'].every(k=>Number.isInteger(s[k])))return s}catch{}return seed()
}
export function persist(state,storage){try{storage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
export function saveVehicle(state,input,id=null){
 const s=copy(state),label=String(input.label||'').trim(),keyTag=String(input.keyTag||'').trim();
 need(/^Demo Vehicle [A-Za-z0-9 -]{1,30}$/.test(label),'Use a sample label beginning with "Demo Vehicle ".');
 need(/^DEMO-KEY-[A-Z0-9-]{1,20}$/.test(keyTag),'Use a sample key tag beginning DEMO-KEY-.');
 need(VEHICLE_TYPES.includes(input.type)&&FUEL.includes(input.fuel),'Choose a sample vehicle class and fuel type.');
 need(integer(input.modelYear,2000,2100),'Enter a sample model year from 2000–2100.');
 need(integer(input.odometer),'Enter a nonnegative whole-kilometre odometer.');
 need(VEHICLE_STATUS.includes(input.status),'Choose a registry availability status.');
 need(['Condition recorded','Review needed'].includes(input.condition),'Choose a condition label.');
 need(!s.vehicles.some(v=>v.id!==id&&(v.label.toLowerCase()===label.toLowerCase()||v.keyTag===keyTag)),'A duplicate label or demo key tag exists.');
 if(id){const old=getVehicle(s,id);need(old,'Unknown vehicle.');need(Number(input.odometer)>=old.odometer,'Odometer cannot decrease.');if(s.rentals.some(r=>r.vehicleId===id&&r.status==='Checked out'))need(input.status===old.status&&Number(input.odometer)===old.odometer,'Return the active rental before changing availability or odometer.');}
 const v={id:id||'VH-'+s.nextVehicle++,label,type:input.type,fuel:input.fuel,modelYear:Number(input.modelYear),odometer:Number(input.odometer),keyTag,condition:input.condition,status:input.status,nextServiceDate:date(input.nextServiceDate,'service date'),nextServiceOdo:Number(input.nextServiceOdo)};
 need(integer(input.nextServiceOdo),'Enter a valid service target odometer.');
 if(id)s.vehicles=s.vehicles.map(x=>x.id===id?v:x);else s.vehicles.push(v);
 return history(s,id?'Vehicle updated':'Vehicle added',v.label);
}
export function deleteVehicle(state,id){const s=copy(state),v=getVehicle(s,id);need(v,'Unknown vehicle.');need(['rentals','inspections','services','tires','defects'].every(k=>!s[k].some(r=>r.vehicleId===id)),'Related records exist; preserve the registry entry.');s.vehicles=s.vehicles.filter(x=>x.id!==id);return history(s,'Vehicle removed',v.label)}
export function openDefects(state,id){return state.defects.filter(d=>d.vehicleId===id&&d.status==='Open')}
export function inspectionStatus(state,id,now=today()){const latest=[...state.inspections].filter(i=>i.vehicleId===id).sort((a,b)=>b.date.localeCompare(a.date)||Number(b.id.slice(3))-Number(a.id.slice(3)))[0];const due=!latest||latest.date<=addDays(now,-7)||latest.result!=='Recorded complete';return {latest,due,nextDate:latest?addDays(latest.date,7):now}}
export function serviceStatus(v,now=today()){return v.nextServiceDate<=now||v.odometer>=v.nextServiceOdo?'Due':v.nextServiceDate<=addDays(now,14)?'Upcoming':'Scheduled'}
export function readiness(state,id,now=today()){
 const v=getVehicle(state,id);if(!v)return ['Unknown vehicle'];
 const reasons=[];if(v.status!=='Available')reasons.push('Registry marked unavailable');if(v.condition==='Review needed')reasons.push('Condition review pending');
 if(openDefects(state,id).length)reasons.push('Open defect record; professional review required');if(inspectionStatus(state,id,now).due)reasons.push('Weekly administrative checklist due');if(serviceStatus(v,now)==='Due')reasons.push('Preventive service record due');
 return reasons;
}
const overlapping=(a,b)=>a.start<b.end&&b.start<a.end; // half-open calendar days, end is expected return date
export function available(state,id,start,end,ignore=null){
 const v=getVehicle(state,id);if(!v||v.status!=='Available'||!isDate(start)||!isDate(end)||start>=end)return false;
 return !state.rentals.some(r=>r.id!==ignore&&r.vehicleId===id&&['Reserved','Checked out'].includes(r.status)&&((r.status==='Checked out'&&r.end<=today())||overlapping(r,{start,end})));
}
export function saveRental(state,input,id=null){
 const s=copy(state),label=String(input.customer||'').trim(),v=getVehicle(s,input.vehicleId);
 need(/^Demo Renter [A-Za-z0-9 -]{1,30}$/.test(label),'Use a sample label beginning with "Demo Renter ".');
 need(v,'Select a sample vehicle.');const start=date(input.start,'pickup date'),end=date(input.end,'return date');need(start>=today()&&start<end,'Choose a pickup today or later and a later return date.');
 if(id)need(getRental(s,id)?.status==='Reserved','Only reserved records may be edited.');
 need(available(s,v.id,start,end,id),'Vehicle unavailable or overlaps an existing reservation.');
 const r={id:id||'RT-'+s.nextRental++,vehicleId:v.id,customer:label,start,end,status:'Reserved',outOdo:null,returnOdo:null};
 if(id)s.rentals=s.rentals.map(x=>x.id===id?r:x);else s.rentals.push(r);return history(s,id?'Rental edited':'Rental reserved',r.id+' · '+v.label);
}
export function cancelRental(state,id){const s=copy(state),r=getRental(s,id);need(r?.status==='Reserved','Only reservations may be cancelled.');r.status='Cancelled';return history(s,'Rental cancelled',r.id)}
export function checkoutRental(state,id,odo){
 const s=copy(state),r=getRental(s,id);need(r?.status==='Reserved','Only reservations may be checked out.');
 need(r.start<=today()&&today()<r.end,'Check-out is limited to the booked date window.');
 const v=getVehicle(s,r.vehicleId);need(!s.rentals.some(x=>x.id!==id&&x.vehicleId===v.id&&x.status==='Checked out'),'An earlier rental has not returned.');
 const issues=readiness(s,v.id);need(!issues.length,'Administrative hold: '+issues.join('; ')+'. Seek qualified review if relevant.');
 need(integer(odo)&&Number(odo)>=v.odometer,'Odometer cannot decrease.');need(Number(odo)<v.nextServiceOdo,'Recorded odometer reached the workshop record target. Record qualified review first.');v.odometer=Number(odo);r.outOdo=v.odometer;r.status='Checked out';r.checkedOutOn=today();
 return history(s,'Rental checked out',r.id);
}
export function returnRental(state,id,odo,review){
 const s=copy(state),r=getRental(s,id);need(r?.status==='Checked out','Only checked-out rentals may be returned.');
 const v=getVehicle(s,r.vehicleId);need(integer(odo)&&Number(odo)>=v.odometer&&Number(odo)>=r.outOdo,'Return odometer cannot decrease.');
 need(['Condition recorded','Review needed'].includes(review),'Choose a return condition label.');
 v.odometer=Number(odo);v.condition=review;r.returnOdo=v.odometer;r.returnedOn=today();r.status='Returned';
 if(review==='Review needed'){v.status='Unavailable';s.defects.push({id:'DF-'+s.nextDefect++,vehicleId:v.id,type:'Condition discrepancy',date:today(),status:'Open',costCents:0})}
 return history(s,'Rental returned',r.id+' · '+review);
}
export function recordInspection(state,input){
 const s=copy(state),v=getVehicle(s,input.vehicleId);need(v,'Choose a sample vehicle.');const day=date(input.date,'checklist date');need(day<=today(),'Cannot record a future inspection.');
 const items=[...new Set(input.items||[])];need(items.length>0&&items.every(i=>INSPECTION_ITEMS.includes(i)),'Record at least one listed administrative item.');
 need(integer(input.odometer)&&Number(input.odometer)>=v.odometer,'Odometer cannot decrease.');
 const complete=items.length===INSPECTION_ITEMS.length&&input.review==='Condition recorded';
 need(['Condition recorded','Review needed'].includes(input.review),'Choose a condition label.');
 s.inspections.push({id:'IN-'+s.nextInspection++,vehicleId:v.id,date:day,odometer:Number(input.odometer),items,result:complete?'Recorded complete':'Review pending'});v.odometer=Number(input.odometer);v.condition=input.review;
 if(!complete){v.status='Unavailable';if(!openDefects(s,v.id).length)s.defects.push({id:'DF-'+s.nextDefect++,vehicleId:v.id,type:'Workshop review',date:day,status:'Open',costCents:0})}
 return history(s,'Checklist recorded',v.label+' · '+(complete?'complete recorded':'review pending'));
}
export function recordService(state,input){
 const s=copy(state),v=getVehicle(s,input.vehicleId);need(v,'Choose a sample vehicle.');const day=date(input.date,'service date');need(day<=today(),'Cannot record a future service event.');
 need(SERVICE_TYPES.includes(input.type),'Choose a service-record type.');need(integer(input.odometer)&&Number(input.odometer)>=v.odometer,'Odometer cannot decrease.');const nextDate=date(input.nextServiceDate,'next service date');need(nextDate>day,'Next-service date must follow this event.');need(integer(input.nextServiceOdo)&&Number(input.nextServiceOdo)>Number(input.odometer),'Next target odometer must be above the recorded reading.');
 s.services.push({id:'SV-'+s.nextService++,vehicleId:v.id,date:day,odometer:Number(input.odometer),type:input.type,costCents:money(input.costCents)});v.odometer=Number(input.odometer);v.nextServiceDate=nextDate;v.nextServiceOdo=Number(input.nextServiceOdo);
 return history(s,'Workshop record added',v.label+' · '+input.type);
}
export function recordTire(state,input){
 const s=copy(state),v=getVehicle(s,input.vehicleId);need(v,'Choose a sample vehicle.');const day=date(input.date,'installation date');need(day<=today(),'Installation cannot be future-dated.');
 need(TIRE_POSITIONS.includes(input.position)&&TIRES.includes(input.spec),'Choose a position and sample specification.');
 need(integer(input.odometer)&&Number(input.odometer)>=v.odometer,'Odometer cannot decrease.');
 const prev=s.tires.find(t=>t.vehicleId===v.id&&t.position===input.position&&t.current);
 if(prev){need(day>=prev.date&&Number(input.odometer)>=prev.odometer,'Replacement cannot precede recorded installation.');prev.current=false;prev.replacedOn=day;prev.replacedOdo=Number(input.odometer)}
 s.tires.push({id:'TR-'+s.nextTire++,vehicleId:v.id,date:day,odometer:Number(input.odometer),position:input.position,spec:input.spec,costCents:money(input.costCents),current:true});v.odometer=Number(input.odometer);
 return history(s,'Tire record added',v.label+' · '+input.position);
}
export function recordDefect(state,input){
 const s=copy(state),v=getVehicle(s,input.vehicleId);need(v,'Choose a sample vehicle.');need(DEFECT_TYPES.includes(input.type),'Choose a defect category.');const day=date(input.date,'record date');need(day<=today(),'Cannot record a future incident.');s.defects.push({id:'DF-'+s.nextDefect++,vehicleId:v.id,type:input.type,date:day,status:'Open',costCents:money(input.costCents)});v.status='Unavailable';v.condition='Review needed';return history(s,'Review hold recorded',v.label);
}
export function closeDefect(state,id){
 const s=copy(state),d=s.defects.find(d=>d.id===id);need(d?.status==='Open','Only open review records may be closed.');d.status='Review recorded';d.closedOn=today();return history(s,'Professional review recorded',d.id+' · availability unchanged');
}
export function reportRows(state,start='',end=''){
 const inRange=d=>(!start||d>=start)&&(!end||d<=end);
 return state.vehicles.map(v=>{const rs=state.rentals.filter(r=>r.vehicleId===v.id&&r.status==='Returned'&&inRange(r.returnedOn||r.end));
 const service=state.services.filter(r=>r.vehicleId===v.id&&inRange(r.date)).reduce((n,r)=>n+r.costCents,0);
 const tires=state.tires.filter(r=>r.vehicleId===v.id&&inRange(r.date)).reduce((n,r)=>n+r.costCents,0);const defects=state.defects.filter(r=>r.vehicleId===v.id&&inRange(r.date)).reduce((n,r)=>n+r.costCents,0);
 return {vehicleId:v.id,label:v.label,returnedRentals:rs.length,recordedKm:rs.reduce((n,r)=>n+Math.max(0,r.returnOdo-r.outOdo),0),serviceCents:service,tireCents:tires,incidentCents:defects,totalCents:service+tires+defects}});
}
export function reportCSV(state,start='',end=''){
 const fields=['vehicleId','label','returnedRentals','recordedKm','serviceCents','tireCents','incidentCents','totalCents'];
 const quote=x=>'"'+String(x??'').replaceAll('"','""')+'"';
 return [fields.join(','),...reportRows(state,start,end).map(row=>fields.map(f=>quote(row[f])).join(','))].join('\r\n')+'\r\n';
}
export function metrics(s){return {vehicles:s.vehicles.length,ready:s.vehicles.filter(v=>!readiness(s,v.id).length&&!s.rentals.some(r=>r.vehicleId===v.id&&r.status==='Checked out')).length,out:s.rentals.filter(r=>r.status==='Checked out').length,reserved:s.rentals.filter(r=>r.status==='Reserved').length,defects:s.defects.filter(r=>r.status==='Open').length}}

export function dashboardData(state){
 const rentals=RENTAL_STATUS.map(label=>({label,value:state.rentals.filter(r=>r.status===label).length}));
 const hold=state.vehicles.filter(v=>readiness(state,v.id).length>0).length;
 const checkedOut=state.vehicles.filter(v=>!readiness(state,v.id).length&&state.rentals.some(r=>r.vehicleId===v.id&&r.status==='Checked out')).length;
 const operational=state.vehicles.length-hold-checkedOut;
 const rows=reportRows(state), totals=rows.reduce((a,r)=>({service:a.service+r.serviceCents,tire:a.tire+r.tireCents,incident:a.incident+r.incidentCents}),{service:0,tire:0,incident:0});
 return {rentals,fleet:[{label:'No recorded hold / not checked out',value:operational},{label:'Checked out (no hold)',value:checkedOut},{label:'Record hold / due',value:hold}],costs:[{label:'Workshop',value:totals.service},{label:'Tire records',value:totals.tire},{label:'Incident records',value:totals.incident}]};
}
