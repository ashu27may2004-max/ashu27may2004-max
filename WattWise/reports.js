
let period='Monthly',anchor='',previous=new Map(),logError=false
const dayKey=d=>key(d)+'-'+String(d.getDate()).padStart(2,'0')
const pretty=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
function guide(){
let steps=[
['Start with your home','Open Overview to explore the sample appliances. Choose Start fresh to clear sample months. Enter your per-unit rate in ₹/kWh and monthly budget from your bill.','Overview'],
['Add your appliances','Enter the watts printed on the label, quantity and average operating hours per day. A 100 W TV used for 4 hours consumes 0.4 kWh. Use average power for appliances with variable loads.','Appliances'],
['Connect a meter','Open Devices and search for your brand. Pair it in Home Assistant or use a personal SmartThings token. Select one W or cumulative kWh sensor per appliance. Leave this tab active to collect readings.','Devices'],
['Use Alexa devices','Add Alexa Devices in Home Assistant and sign in to Amazon there. Select Alexa via Home Assistant in WattWise. Enter your trusted server address and Home Assistant token, then find your devices by name. Status alone cannot measure electricity.','Devices'],
['Try a change','Adjust daily hours to compare costs. Apply hours saves the new schedule for the entire selected month. Use Reset to discard a trial.','Simulator'],
['Read and export reports','Choose Daily, Weekly or Monthly, pick a date, then Download PDF. Weeks start on Monday. Meter data covers observed intervals only. Manual estimates use the saved monthly schedule. Keep PDFs before clearing browser data.','Reports'],
['Compare months','Open History to compare saved estimates. To start another month, use the calendar button. A new month copies your current schedule and rate. Edit them for that month as needed.','History']
]
return `<div class=title><h1>How to use WattWise</h1><p>Choose manual estimates, connected readings or both. Your records stay in this browser.</p></div><div class=guideGrid>${steps.map(([t,p,to],i)=>`<article class=panel><small>0${i+1}</small><h2>${t}</h2><p>${p}</p>${btn(to+icon('arrow-up-right'),`go('${to}')`)}</article>`).join('')}</div>`
}
function startLog(){previous.clear();recordMeters()}
function recordMeters(){
if(!session)return
let now=session.sync,day=dayKey(new Date(now)),changed=false
db.meters??={}
for(let x of found){
if(!selected.includes(x.id)||!['Energy','Power'].includes(x.kind))continue
let id=JSON.stringify([session.source,x.id,x.name,x.kind]),last=previous.get(id)
if(!Number.isFinite(x.reading)||x.reading<0){previous.delete(id);continue}
previous.set(id,{value:x.reading,at:now,day})
if(!last||last.day!==day)continue
let ms=now-last.at
if(ms<=0||ms>150000)continue
let delta=x.kind==='Energy'?x.reading-last.value:(x.reading+last.value)/2*ms/3600000000
if(delta<0)continue
let bucket=db.meters[day]??={}
let row=bucket[id]??={name:x.name,kind:x.kind,k:0,ms:0,source:session.source}
row.k+=delta;row.ms+=ms;changed=true
}
if(changed){
try{localStorage.setItem('wattwise1',JSON.stringify(db));logError=false}catch{logError=true}
if(page==='Reports')refreshReport()
}
}
function rangeFor(type,iso){
let start=new Date(iso+'T12:00:00')
if(type==='Weekly')start.setDate(start.getDate()-(start.getDay()+6)%7)
if(type==='Monthly')start.setDate(1)
return Array.from({length:type==='Monthly'?days(iso.slice(0,7)):type==='Weekly'?7:1},(_,i)=>{
let d=new Date(start);d.setDate(start.getDate()+i);return dayKey(d)})
}
function summary(){
let dates=rangeFor(period,anchor),manual=new Map(),meters=new Map(),covered=0,demo=false,energy=0,cost=0
for(let day of dates){
let r=db.months[day.slice(0,7)]
if(r){
covered++;demo||=!!r.demo
for(let x of r.items){
let k=power(x),name=x[0],line=manual.get(name)||{name,k:0,cost:0}
line.k+=k;line.cost+=k*r.rate;energy+=k;cost+=k*r.rate;manual.set(name,line)
}}
for(let [id,row] of Object.entries(db.meters?.[day]||{})){
let v=meters.get(id)||{...row,k:0,ms:0}
v.k+=row.k;v.ms+=row.ms;meters.set(id,v)
}}
let label=pretty(dates[0])+(dates.length===1?'':' – '+pretty(dates.at(-1)))
return {label,dates,covered,demo,energy,cost,manual:[...manual.values()],meters:[...meters.values()]}
}
const precise=k=>k.toLocaleString('en-IN',{maximumFractionDigits:5})+' kWh'
const detail=x=>(x.kind==='Energy'?'Counter change':'Estimated from watts')+' · '+x.source+' · '+fmt(x.ms/60000)+' min sampled'
function reportsPage(){
if(!anchor)anchor=month===key(new Date())?dayKey(new Date()):month+'-01'
return `<div class="title between"><h1>Energy reports</h1><div class=row>${btn('Print / Save as PDF','printPeriod()','printer')}${btn('Download PDF','downloadPeriod()','download','dark')}</div></div><p>PDFs are generated locally in your browser.</p><div id=pdfHint></div><div class=period>${['Daily','Weekly','Monthly'].map(t=>btn(t,`period='${t}';render()`,'',t===period?'dark':'')).join('')}<input type=date aria-label="Report date" min="2000-01-01" max="2099-12-31" value="${anchor}" onchange="if(this.value&&this.validity.valid){anchor=this.value;refreshReport()}"></div><div id=reportBody>${reportBody()}</div><div class=foot>${btn('Download PDF','downloadPeriod()','download')}</div>`
}
function refreshReport(){if($('#pdfHint'))$('#pdfHint').innerHTML=''
if($('#reportBody'))$('#reportBody').innerHTML=reportBody()}
function reportBody(){
let s=summary()
return `<h2>${s.label}</h2><section class="panel reportCard"><div class=between><h2>Device readings</h2>${btn('Devices',"go('Devices')",'','tiny')}</div>
${logError?'<div class=alert>Storage full. Download the report before closing this tab.</div>':''}
${s.meters.map(x=>`<div class=reportLine><div>${esc(x.name)}<small>${detail(x)}</small></div><div>${precise(x.k)}</div></div>`).join('')||'<p>No meter intervals recorded for these dates. Select a power or cumulative energy sensor in Devices and keep the tab active for at least two readings.</p>'}
<p>Only recorded intervals are included. Gaps over 2½ minutes, counter resets and midnight crossings are skipped. Sensors can overlap, so each is listed separately.</p></section>
<section class="panel reportCard"><div class=between><h2>Schedule estimate</h2><small>${s.demo?'Includes sample data · ':''}${s.covered} of ${s.dates.length} days covered</small></div>
${s.covered?`<div class=num>${rs(s.cost)} · ${precise(s.energy)}</div>`:'<p>No monthly schedule saved for this period.</p>'}
${s.manual.map(x=>`<div class=reportLine><div>${esc(x.name)}<small>${precise(x.k)}</small></div>${rs(x.cost)}</div>`).join('')}<p>Based on saved monthly hours and flat rates. Excludes taxes and fixed charges. Device readings are not added to this estimate.</p></section>`
}
function downloadPeriod(){
let s=summary(),pdf=new jspdf.jsPDF(),y=0
function head(){
pdf.setFillColor(19,19,19).rect(0,0,210,32,'F')
pdf.setTextColor(255).setFontSize(19).text('WattWise',16,15).setFontSize(11).text(period+' energy report',194,15,{align:'right'}).text(s.label,16,24)
pdf.setTextColor(20);y=46
}
function line(text,size=11){
pdf.setFontSize(size)
for(let t of pdf.splitTextToSize(text,176)){
if(y>276){pdf.addPage();head();pdf.setFontSize(size)}
pdf.text(t,16,y);y+=size*.54+2
}}
head()
line('Device readings',16)
if(!s.meters.length)line('No meter intervals recorded in this period.')
for(let x of s.meters){line(x.name+'   /   '+precise(x.k),12);line(detail(x),10)}
line('Partial intervals only. Gaps over 150 seconds, midnight crossings and resets are skipped. Overlapping sensors are listed separately.',10)
y+=8
line('Schedule estimate',16)
line((s.demo?'SAMPLE DATA INCLUDED   /   ':'')+s.covered+' of '+s.dates.length+' days covered')
if(s.covered)line(precise(s.energy)+'     INR '+s.cost.toFixed(2),14)
for(let x of s.manual)line(x.name+'   /   '+precise(x.k)+'   /   INR '+x.cost.toFixed(2))
line('Saved monthly schedule and flat rates only. Excludes taxes, fixed charges and device readings.',10)
sendPDF(pdf,'WattWise-'+period+'-'+s.dates[0]+'.pdf')
}

