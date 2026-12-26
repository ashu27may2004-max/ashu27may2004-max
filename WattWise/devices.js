
const catalog=[
['Samsung SmartThings','smartthings','AC, washer, TV, smart plugs'],
['Amazon Alexa / Echo','alexa_devices','Echo, smart plug, thermostat, smart air quality monitor'],
['LG ThinQ','lg_thinq','AC, washer, dryer, fridge'],
['Smart Life / Tuya','tuya','Smart plugs, switches, lights, fans'],
['Bosch / Siemens Home Connect','home_connect','Washer, dryer, dishwasher, oven'],
['Daikin','daikin','AC, heat pump'],
['Samsung Smart TV','samsungtv','TV status'],
['LG webOS','webostv','TV status'],
['Sony Bravia','braviatv','TV status'],
['Android TV / Google TV','androidtv_remote','Compatible TVs including some TCL, Mi, OnePlus and Hisense models'],
['Google Cast','cast','Chromecast, TV, speaker'],
['TP-Link Kasa / Tapo','tplink','Plugs, lights, switches'],
['Shelly','shelly','Energy meters, plugs, relays'],
['Mitsubishi Electric MELCloud','melcloud','AC, heat pump'],
['Miele','miele','Washer, dryer, dishwasher'],
['Xiaomi Home','xiaomi_miio','Mi fans, air purifiers, plugs'],
['Matter','matter','Multi-brand smart home devices'],
['Apple HomeKit Device','homekit_controller','Multi-brand accessories'],
['Roku','roku','TV, media player'],
['BroadLink','broadlink','Plugs and remotes'],
['Philips Hue','hue','Lights, plugs'],
['WiZ','wiz','Lights, plugs'],
['SwitchBot Cloud','switchbot_cloud','Smart home devices'],
['Govee','govee_light_local','Lights'],
['Sonos','sonos','Speakers'],
['Airzone','airzone','AC'],
['VeSync / Levoit','vesync','Purifiers, plugs'],
['Sensibo','sensibo','AC controller'],
['Tado','tado','Heating, AC'],
['IKEA TRÅDFRI','tradfri','Lights, plugs'],
['Yeelight','yeelight','Lights'],
['HomeWizard','homewizard','Meters and energy sockets'],
['ESPHome','esphome','ESP32 and custom sensors'],
['MQTT','mqtt','Custom sensors, energy meters']
]
const hubDocs='https://www.home-assistant.io/integrations/'
let session=null,found=[],selected=[],problem='',busy=false
function meterSummary(){
if(!session&&!problem)return ''
return `<div class="notice between"><div>${problem?esc(problem):`${selected.length} device readings selected · ${session.source}`}<p>Meter readings are separate from monthly estimates.</p></div>${btn('Devices',"go('Devices')",'wifi','tiny')}</div>`
}
function deviceView(){
return `<div class="between title"><h1>Connected appliances</h1>${session?btn('Disconnect','disconnect()','unplug'):busy?'':btn('Connect appliance','directory()','plus','dark')}</div>
${problem?`<div role=alert class=alert>${esc(problem)}</div>`:''}
${session?`<div class="between devices-sub"><h2>${session.source}</h2>${btn('Select readings','pick()','list-checks')}</div><div id=readings></div><p>Values come from your device or integration. Energy counters may cover different time periods. Selected meter readings are logged locally for Reports, separately from manual estimates. Keep this tab active.</p>`:
`<section class=device-banner><div><div class=live-title>${busy?'Connecting…':'Read from your appliances'}</div><p>Choose a brand or connect an existing smart home. Check power, energy or operating state when the device reports it.</p><div class=row>${busy?btn('Cancel','disconnect()'):btn('Home Assistant','pair(-1)','house')+btn('SmartThings','pair(0)','wifi')+btn('Alexa via Home Assistant','pair(1)','radio')}</div></div>${icon('radio')}</section>`}
<details class="panel device-note"><summary>How do I connect my AC, washing machine or TV?</summary>
<p>1. Pair your appliance in its manufacturer’s app. Look up the brand below and check the model in its setup guide.</p>
<p>2. For Home Assistant, add the integration under Settings → Devices & services first. Then connect to your own HTTPS Home Assistant server here. Samsung SmartThings also has a direct personal connection.</p>
<p>3. Select the sensors to display. W shows power, kWh shows energy and status shows operating state. Wi-Fi alone cannot provide energy readings. If your model lacks a meter, use a compatible energy monitor.</p>
<p>Connections are temporary. Keep this tab open. Disconnect to clear the session. Never share tokens in chat.</p></details>
${session||busy?'':`<div id=directory class=panel><div class="between"><h2>Find your brand or platform</h2><small>${catalog.length} options</small></div><label><input type=search placeholder="Search Samsung, washing machine, TV…" aria-label="Search brands" oninput="filterBrands(this.value)"></label><div id=brands>${brands('')}</div></div>`}<div class=foot></div>`
}
function directory(){$('#directory')?.scrollIntoView({behavior:'smooth'});$('#directory input')?.focus({preventScroll:true})}
function brands(query){
let q=query.trim().toLowerCase().replace(/washing machine/g,'washer').replace(/air conditioner/g,'ac')
return catalog.map(([name,slug,desc],i)=>q.split(/\s+/).every(t=>(name+' '+desc).toLowerCase().includes(t))?`<div class="line between"><div class=wide><h3>${name}</h3><p>${desc}</p><small>${i?'Via Home Assistant':'Direct or via Home Assistant'}</small></div>${btn('Connect',`pair(${i})`,'','tiny')}</div>`:'').join('')+`<div class="device-note"><h3>Another brand or model?</h3><p>Search the <a href="${hubDocs}" target="_blank" rel="noopener">full Home Assistant catalog</a>. Any supported integration exposing a compatible sensor can work here.</p><br>${btn('Connect Home Assistant','pair(-1)')}</div>`
}
function filterBrands(q){$('#brands').innerHTML=brands(q)}
function pair(i){
if(busy||session)return
let st=i===0,entry=catalog[i]
popup(entry?.[0]||'Home Assistant',`<div class=device-note>${st?`<p>For your own Samsung account, create a short-lived <a href="https://account.smartthings.com/tokens" target="_blank" rel="noopener">SmartThings token</a> with device list and read permissions only. New personal tokens expire after 24 hours.</p>`:`<p>${i===1?'In Home Assistant, open Settings → Devices & services → Add integration → Alexa Devices. Sign in to Amazon there. Then connect below and select your Echo or smart plug by name. The list includes other Home Assistant devices too. Only exposed states are available. For energy, link the appliance manufacturer or a meter separately.':'First pair your device in Home Assistant.'} <a target="_blank" rel="noopener" href="${hubDocs+(entry?entry[1]+'/':'')}">Check supported models ↗</a></p>
<label>Your Home Assistant HTTPS address<input name=url type=url placeholder="https://your-home.example.com" required pattern="https://.+" autocomplete=off></label><p>Only enter your own trusted server. Use a token from Profile → Security in Home Assistant.</p>`}
<label>${st?'SmartThings':'Home Assistant'} access token<input type=password name=token autocomplete=off required pattern="\\S+" maxlength=4096></label>
<small>WattWise requests readings only. Credentials go directly to ${st?'api.smartthings.com':'the server you entered'} and are not saved to browser storage. All accessible states may be received during discovery.</small></div>`,f=>{modal.close();modal.innerHTML='';connect(st,f)},'Find devices')
modal.onclose=()=>{if(!modal.open)modal.innerHTML=''}
}
function filterReadings(q){
for(let label of document.querySelectorAll('.device-list label'))label.style.display=label.textContent.toLowerCase().includes(q.trim().toLowerCase())?'flex':'none'
}
function pick(){
if(!session)return
const choices=found.slice()
if(!found.length){popup('No compatible readings','<p>Check that your integration exposes power, energy or appliance status and that you have granted read access.</p>',()=>modal.close(),'OK');return}
popup('Select readings',`<p>Select readings. WattWise saves daily totals for selected W and cumulative kWh sensors in this browser. Choose one meter per appliance.</p><input type=search placeholder="Filter readings by name" oninput="filterReadings(this.value)"><div class=device-list>${choices.map((x,i)=>`<label><input type=checkbox name="r${i}" ${selected.includes(x.id)?'checked':''}><span>${esc(x.name)}<small>${esc(x.kind)} · ${esc(x.value)}</small></span></label>`).join('')}</div>`,f=>{selected=choices.filter((x,i)=>f['r'+i]).map(x=>x.id);modal.close();startLog();drawReadings()},'Show readings')
}
function drawReadings(){
let el=$('#readings')
if(!el||!session)return
let rows=selected.map(id=>found.find(x=>x.id===id)).filter(Boolean)
el.innerHTML=`<p>Last sync ${new Date(session.sync).toLocaleTimeString()} · Auto-refresh every 60 seconds while active</p><div class=readings>${rows.map(x=>`<article class=panel><div class=label>${icon(x.kind==='Power'?'zap':x.kind==='Energy'?'chart-column':'radio')}${x.kind}</div><div class=num>${esc(x.value)}</div><h3>${esc(x.name)}</h3><small>${x.time?'Reported '+esc(new Date(x.time).toLocaleString()):'Device timestamp unavailable'}</small></article>`).join('')||'<p>Select available readings to display them here.</p>'}</div>`
icons()
}


function meter(id,name,v,unit,time){
let factor={W:1,kW:1000,Wh:.001,kWh:1,MWh:1000}[unit]
if(typeof factor!=='number')return null
let power=unit==='W'||unit==='kW',valid=v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v))
return {id,name,reading:valid?Number(v)*factor:null,kind:power?'Power':'Energy',value:valid?(Number(v)*factor).toLocaleString('en-IN',{maximumFractionDigits:5})+(power?' W':' kWh'):'Unavailable',time}
}
function parseHA(states){
return states.flatMap(x=>{
let id=x.entity_id,attr=x.attributes||{},name=attr.friendly_name||id,time=x.last_updated
if(id.startsWith('sensor.')){
let reading=meter(id,name,x.state,attr.unit_of_measurement,time)
if(reading)return [reading]
if(['temperature','humidity','carbon_monoxide','pm25','volatile_organic_compounds','aqi'].includes(attr.device_class)||/echo|alexa|next_alarm|next_timer|next_reminder/i.test(id))return [{id,name,kind:'Sensor',value:[x.state,attr.unit_of_measurement].filter(Boolean).join(' '),time}]
if(!/washer|washing|machine_state|operation_state|dryer|dishwasher|appliance/i.test(id))return []
}else if(!/^(climate|fan|switch|light|media_player|water_heater|vacuum|humidifier)\./.test(id))return []
return [{id,name,kind:'Status',value:x.state||'Unknown',time}]
})
}
function parseST(dev,data){
let rows=[]
for(let [component,caps] of Object.entries(data.components||{})){
let label=(dev.label||dev.name||'Device')+(component==='main'?'':' · '+component)
for(let [cap,key] of [['powerMeter','power'],['energyMeter','energy'],['switch','switch'],['washerOperatingState','machineState'],['dryerOperatingState','machineState'],['airConditionerMode','airConditionerMode'],['mediaPlayback','playbackStatus']]){
let x=caps[cap]?.[key],id=dev.deviceId+'/'+component+'/'+cap
if(!x)continue
if(cap.endsWith('Meter')){
let m=meter(id,label,x.value,x.unit,x.timestamp)
if(m)rows.push(m)
}else rows.push({id,name:label+' · '+key,kind:'Status',value:x.value??'Unavailable',time:x.timestamp})
}}
return rows
}
let link=null
function disconnect(reason=''){
let old=link
previous.clear();link=null;busy=false;session=null;found=[];selected=[];problem=reason
if(old){old.ctrl.abort();old.socket?.close();clearTimeout(old.timer);clearTimeout(old.watch)}
if(modal.open)modal.close()
if(page==='Devices')render()
else if($('#meterSummary'))$('#meterSummary').innerHTML=meterSummary()
}
function connect(st,f){
if(link)return
busy=true;problem='';render()
let current=link={ctrl:new AbortController()},source=st?'SmartThings':'Home Assistant'
const fail=msg=>{if(link===current)disconnect(msg)}
const timeout=()=>{clearTimeout(current.watch);current.watch=setTimeout(()=>fail('Connection timed out. Check your server or app and reconnect.'),30000)}
function receive(rows,next){
if(link!==current)return
clearTimeout(current.watch)
let first=!session
if(first)selected=[]
if(!first)for(let old of found)if(selected.includes(old.id)&&!rows.some(x=>x.id===old.id))rows.push({...old,value:'Unavailable',time:null})
found=rows;session={source,sync:Date.now()};busy=false
if(!first)recordMeters()
if(first){if(page==='Devices'){render();pick()}else if($('#meterSummary'))$('#meterSummary').innerHTML=meterSummary()}else drawReadings()
current.timer=setTimeout(()=>{if(link===current){timeout();next()}},60000)
}
timeout()
if(st){
const base='https://api.smartthings.com/v1/devices'
async function read(url){
let u=new URL(url)
if(u.origin!=='https://api.smartthings.com'||!u.pathname.startsWith('/v1/devices'))throw Error('Invalid provider URL')
let r=await fetch(u,{headers:{Authorization:'Bearer '+f.token},signal:current.ctrl.signal,redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
if(!r.ok)throw Error(String(r.status))
return r.json()
}
let devices=[]
async function poll(){
try{
if(!devices.length){
let url=base
do{let data=await read(url);devices.push(...data.items);url=data._links?.next?.href}while(url&&devices.length<500)
}
let rows=[],errors=0
for(let i=0;i<devices.length;i+=5){
let batch=await Promise.all(devices.slice(i,i+5).map(async dev=>{
try{return parseST(dev,await read(base+'/'+encodeURIComponent(dev.deviceId)+'/status'))}
catch(e){if(['401','403','429'].includes(e.message)||current.ctrl.signal.aborted)throw e;errors++;return []}
}))
rows.push(...batch.flat())
}
if(errors&&errors===devices.length)throw Error('unavailable')
receive(rows,poll)
}catch(e){fail(['401','403'].includes(e.message)?'Token expired or missing device read permissions. Reconnect with a valid token.':e.message==='429'?'SmartThings rate limit reached. Try again later.':'Could not read SmartThings. Check network and browser access, or use the Home Assistant integration.')}
}
poll();return
}
try{
let u=new URL(f.url)
if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error()
let ws=current.socket=new WebSocket('wss://'+u.host+'/api/websocket'),id=0
function request(){if(ws.readyState===1)ws.send(JSON.stringify({id:++id,type:'get_states'}));else fail('Home Assistant disconnected.')}
ws.onmessage=e=>{
if(current!==link)return
try{
let msg=JSON.parse(e.data)
if(msg.type==='auth_required'&&f.token){ws.send(JSON.stringify({type:'auth',access_token:f.token}));f.token=''}
else if(msg.type==='auth_invalid')fail('Home Assistant rejected the token. Check Profile → Security.')
else if(msg.type==='auth_ok')request()
else if(msg.type==='result'&&msg.id===id){
if(msg.success)receive(parseHA(msg.result),request)
else fail('Access to Home Assistant states was denied.')
}
}catch{fail('Unexpected response from Home Assistant. Check the server address.')}
}
ws.onclose=ws.onerror=()=>fail('Home Assistant disconnected. Check the HTTPS address, certificate and WebSocket access.')
}catch{fail('Use the HTTPS address of your Home Assistant server without a path.')}
}
window.addEventListener('pagehide',()=>disconnect())

