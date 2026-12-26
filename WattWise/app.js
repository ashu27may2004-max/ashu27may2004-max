
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
const icon=n=>`<i data-lucide="${n}"></i>`,icons=()=>lucide.createIcons()
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const fmt=n=>n.toLocaleString('en-IN',{maximumFractionDigits:2}),rs=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
let month=key(new Date()),page='Home',unit='kWh',trial
const shift=i=>key(new Date(+month.slice(0,4),+month.slice(5)-1+i,1))
const date=m=>new Date(m+'-01T12:00:00'),days=m=>new Date(date(m).getFullYear(),date(m).getMonth()+1,0).getDate()
const readable=m=>date(m).toLocaleDateString('en-GB',{month:'short',year:'numeric'})
const sample=h=>({rate:8,budget:4500,demo:true,items:[['Air conditioner',1500,h,1],['Ceiling fan',75,10,3],['Refrigerator',200,8,1],['Television',100,4,1],['LED bulb',10,6,5]]})
let db={months:{}}
for(let i=-5;i<=0;i++)db.months[shift(i)]=sample([4,6,4.5,7,5,8][i+5])

const rec=()=>db.months[month],power=([n,w,h,q])=>w*h*q/1000,total=a=>a.reduce((s,x)=>s+power(x),0)
if(!rec())month=Object.keys(db.months).sort().pop()
function save(){try{localStorage.setItem('wattwise1',JSON.stringify(db))}catch{alert('Storage unavailable. Changes will last only for this session.')}modal.close();render()}
const btn=(name,action,ic='',cls='')=>`<button type=button class="${cls}" onclick="${action}">${ic?icon(ic):''}${name}</button>`
function go(p){if(!signedIn&&sections.includes(p)){destination=p;p='Login'}if(p==='Reports'&&page!=='Reports')anchor='';page=p;render();scrollTo(0,0)}
const mark='<span class="mark"><i></i><i></i><i></i></span>'
function landing(){
return `<section class="intro"><div><h1>Save energy,${mark}<br>Spend less.</h1><p>See what powers your electricity bill. Track appliance use and find out how much you could save each month.</p><div class="row">${btn('Start analyzing',"go('Overview')",'','dark')}${btn('How it works',"go('How to use')")}</div></div><figure><img src="bulb.webp" alt="Smoked glass LED bulb"></figure></section>
<section class="features">${[['plug-zap','Track usage','Enter the wattage and daily hours for each appliance to see its share of your energy use.','Appliances'],['chart-no-axes-combined','Estimate bills','Apply your electricity rate to see monthly costs and check how they compare with your budget.','Overview'],['hand-coins','Find savings','Try shorter run times and see how much you could save before you change your routine.','Simulator']].map(([i,t,s,p])=>`<button onclick="go('${p}')">${icon(i)}<h2>${t}</h2><p>${s}</p></button>`).join('')}</section>
<section id="how"><img src="home.webp" alt="Modern home with rooftop solar panels"><div><small>HOW IT WORKS</small><h2>From watts to rupees</h2><p>A 100 W TV running for 4 hours uses 0.4 kWh. Over 30 days at ₹8 per unit, that adds ₹96 to your bill.</p><p>Start with the sample home or enter your own appliances. WattWise uses the actual number of days in each month. Your entries stay in this browser.</p>${btn('Set up my home',"setup()",'house','dark')}</div></section>`
}
function render(){
let home=page==='Home'
document.body.className=home?'landing':''
$('strong').innerHTML=mark+'WattWise'
$('strong').onclick=()=>go('Home')
$('nav').innerHTML=['Home','How to use',...(signedIn?sections:[])].map(p=>btn(p,`go('${p}')`,'',page===p?'active':'')).join('')
$('header .wrap>.row').innerHTML=signedIn?btn('Settings',"settings()",'settings')+btn('Exit demo','exitDemo()','','plain'):btn('Login',"go('Login')",'user-round','dark')
if(!signedIn)document.body.classList.add('visitor')
if(page==='Login'){document.body.classList.add('login');main.innerHTML=loginView();icons();return}
if(home){main.innerHTML=landing();icons();return}
if(page==='How to use'){main.innerHTML=guide();icons();return}
if(page==='Reports'){main.innerHTML=reportsPage();icons();return}
if(page==='Devices'){main.innerHTML=deviceView();drawReadings();icons();return}
let r=rec(),a=r.items,d=days(month),k=total(a)*d,b=k*r.rate
main.innerHTML=`<div class="title between"><h1>${page==='Overview'?'Energy overview':page}</h1><div class=row>${btn(readable(month),'choose()','calendar')}
${btn('Connect appliance',"go('Devices')",'wifi')}${btn('Add appliance','edit()','plus','dark')}</div></div>
<div id="meterSummary">${meterSummary()}</div><div class="between spaced"><small>${r.demo?'Sample estimates · ':''}${d} days · ${rs(r.rate)}/kWh</small>${r.demo?btn('Start fresh','setup()','house','tiny'):btn('Edit rate','settings()','settings','tiny')}</div>`+
(page==='Overview'?`<div class="panel hero"><img src="home.webp" alt=""><section><div class=label>${icon('zap')} Monthly consumption</div><div class=big>${fmt(k)} <span>kWh</span></div><div class="row metrics"><div><div class=label>${icon('wallet')} Estimated bill</div><div class=num>${rs(b)}</div></div><div><div class=label>${icon('sun')} Daily average</div><div class=num>${fmt(total(a))} <span>kWh</span></div></div></div></section></div>
<div class=grid><div class=panel><div class=between><h2>Monthly trend</h2>${btn(unit+icon('chevrons-up-down'),"unit=unit==='kWh'?'INR':'kWh';render()",'','tiny')}</div>${trend()}</div><div class=panel><h2>Usage breakdown</h2>${pie(a)}</div></div>
<div class=grid><div class=panel><div class=between><h2>Monthly budget</h2>${btn('Edit','settings()','pencil','tiny')}</div><progress max="${r.budget}" value="${b}"></progress><p>${rs(Math.abs(r.budget-b))} ${b>r.budget?'over budget':'left'} · ${rs(r.budget)} limit</p></div><div class=panel><div class=between><h2>Smart savings</h2>${btn('Simulate',"go('Simulator')",'sliders-horizontal','tiny')}</div><p>${tip(r,d)}</p></div></div>`+list(a):
page==='Appliances'?list(a):page==='History'?historyView():sim(a))+
`<div class="between foot"><p>Flat-rate estimate excluding fixed charges and taxes.<br>Saved on this browser only.</p>${btn('Reports & PDFs',"go('Reports')",'download')}</div>`
icons()
if(page==='Simulator')updateTrial()
}


function tip(r,d){
let x=r.items.filter(i=>!/(fridge|refriger|medical|freezer)/i.test(i[0])&&i[2]>0).sort((a,b)=>power(b)-power(a))[0]
if(!x)return 'Try different usage hours in the simulator.'
let h=Math.min(x[2],1)
return `Reducing daily use of ${esc(x[0])} by ${h} h could save ${rs(x[1]*h*x[3]*d*r.rate/1000)} this month.`
}
function trend(){
let vals=Array.from({length:6},(_,i)=>{let m=shift(i-5),r=db.months[m];return [date(m).toLocaleString('en',{month:'short'}),r?total(r.items)*days(m)*(unit==='INR'?r.rate:1):null]})
let max=Math.ceil(Math.max(1,...vals.map(x=>x[1]))/4)*4
return `<svg class=chart viewBox="0 0 520 205">${[0,1,2,3,4].map(i=>`<text x="0" y="${174-i*39}">${Intl.NumberFormat('en',{notation:'compact'}).format(max*i/4)}</text><path d="M68 ${170-i*39}H520" stroke="#ddd" stroke-dasharray="4 4"/>`).join('')}${vals.map(([m,v],i)=>`<g transform="translate(${105+i*74} 0)"><title>${m} ${v==null?'No data':fmt(v)+' '+unit}</title><rect x="-20" y="${170-v/max*156}" width="40" height="${v/max*156}" rx="4" fill="${i===5?'#111':'#bbb'}"/><text y="197" text-anchor="middle">${m}</text></g>`).join('')}</svg>`
}
function pie(a){
let t=total(a),s=0,colors=['#111','#505050','#878787','#b8b8b8','#ddd']
if(!t)return '<p>Add an appliance with daily usage to see the breakdown.</p>'
let arr=a.map(x=>[x[0],power(x)]).sort((a,b)=>b[1]-a[1])
if(arr.length>5)arr.splice(4,Infinity,['Other',arr.slice(4).reduce((v,x)=>v+x[1],0)])
return `<div class="row pieWrap"><div class=pie style="background:conic-gradient(${arr.map(([n,v],i)=>colors[i]+' '+s+'% '+(s+=100*v/t)+'%').join(',')})"><div><h2>${a.length}</h2><small>Entries</small></div></div><div class=legend>${arr.map(([n,v],i)=>`<div class=between><div class=row><span class=dot style="background:${colors[i]}"></span>${esc(n.slice(0,17))}</div>${fmt(100*v/t)}%</div>`).join('')}</div></div>`
}
function list(a){
return `<section class=panel><h2>Appliances</h2>${a.map(([n,w,h,q],i)=>{
let k=power(a[i])*days(month)
return `<div class="line between"><div class=wide><h3>${esc(n)}</h3><p>${q} × ${w} W · ${h} h/day</p></div><div class=right>${rs(k*rec().rate)}<p>${fmt(k)} kWh</p></div>${btn('Edit',`edit(${i})`,'','tiny')}${btn('Delete',`removeItem(${i})`,'','tiny')}</div>`}).join('')||'<p>Add your first appliance to estimate your bill.</p>'}</section>`
}
function popup(title,fields,submit,action='Save'){
modal.innerHTML=`<form><div class=between><h2>${title}</h2>${btn('Close','modal.close()','','tiny')}</div>${fields}<button class=dark>${action}</button></form>`
$('form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)))}
modal.showModal()
}
const num=(name,label,value,max,min=.01,step=.01)=>`<label>${label}<input type=number name="${name}" step="${step}" min="${min}" max="${max}" value="${value}" required></label>`
function edit(i=-1){
let a=rec().items,[n,w,h,q]=a[i]||['','',1,1]
popup(i<0?'Add appliance':'Edit appliance',`<label>Appliance name<input name=n value="${esc(n)}" maxlength=40 placeholder="Ceiling fan" required pattern=".*\\S.*"></label>`+num('w','Power per appliance (W)',w,100000)+num('h','Daily operating hours',h,24,0)+num('q','Quantity',q,1000,1,1),f=>{
a[i<0?a.length:i]=[f.n.trim(),+f.w,+f.h,+f.q]
if(page==='History')page='Appliances'
save()})
}
function removeItem(i){popup('Delete appliance?',`<p>Remove ${esc(rec().items[i][0])} from ${readable(month)}?</p>`,()=>{rec().items.splice(i,1);save()},'Delete')}
function settings(fresh=false){
let r=rec()
popup(fresh?'Set up my home':'Monthly settings',`<p>${readable(month)} · ${fresh?'This clears all sample months, including changes made to them.':'Adjust your flat tariff and spending limit.'}</p>`+num('rate','Electricity rate (₹/kWh)',r.rate,10000,0)+num('budget','Monthly budget (₹)',r.budget,100000000),f=>{
if(fresh){for(let m in db.months)if(db.months[m].demo)delete db.months[m];db.months[month]={items:[]};page='Appliances'}
Object.assign(rec(),{rate:+f.rate,budget:+f.budget});save()
})
}
function setup(){if(!signedIn)return go('Appliances');if(rec().demo)settings(true);else go('Appliances')}
function choose(){
popup('Select month',`<label>Billing month<input type=month min="2000-01" max="2099-12" name=m value="${month}" required pattern="20[0-9]{2}-(0[1-9]|1[0-2])"></label><p>New months start with a copy of the current appliances and rate. Existing months keep their saved values.</p>`,f=>{
db.months[f.m]??=structuredClone(rec());month=f.m;save()},'Open month')
}
function historyView(){return `<div class=panel><h2>Monthly estimates</h2>${Object.keys(db.months).sort().reverse().map(m=>{
let r=db.months[m],k=total(r.items)*days(m)
return `<div class="between line"><div>${readable(m)} ${r.demo?'· Sample':''}<p>${fmt(k)} kWh</p></div><div class="row">${rs(k*r.rate)}${btn('View',`month='${m}';go('Overview')`,'','tiny')}</div></div>`}).join('')}</div>`}
function sim(a){
trial=structuredClone(a)
return `<section class=panel><div class=between><h2>What-if simulator</h2>${btn('Reset','render()','rotate-ccw','tiny')}</div><p>Try different daily hours. Changes apply only when saved.</p><div class=notice id=result></div>${a.map(([n,w,h,q],i)=>`<label><div class=between><span>${esc(n)} × ${q}</span><output id=o${i}>${h} h</output></div><input aria-label="${esc(n)} hours" type=range min=0 max=24 step=.01 value="${h}" oninput="trial[${i}][2]=+this.value;updateTrial()"></label>`).join('')}${a.length?btn('Apply hours','rec().items=trial;save()','','dark'):'<p>Add an appliance to start.</p>'}</section>`
}
function updateTrial(){
let r=rec(),cost=total(trial)*days(month)*r.rate,diff=total(r.items)*days(month)*r.rate-cost
trial.forEach((x,i)=>$('#o'+i).textContent=x[2]+' h')
$('#result').textContent=`Monthly estimate ${rs(cost)} · ${diff>=0?'Savings':'Extra cost'} ${rs(Math.abs(diff))}`
}
render()
