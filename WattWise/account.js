let signedIn=false
const sections=['Overview','Devices','Appliances','Simulator','Reports','History']
let destination='Overview'
function enterDemo(){
 signedIn=true
 try{db=JSON.parse(localStorage.getItem('wattwise1'))||db}catch{}
 if(!rec())month=Object.keys(db.months).sort().pop()
 go(destination)
}
function exitDemo(){
 disconnect()
 signedIn=false
 destination='Overview'
 go('Home')
}
function loginView(){
return `<div class=loginLayout><section class=loginCard><strong>${mark}WattWise</strong>
<h1>Demo login</h1><p>Explore the dashboard without an account.</p>
<div class=sampleField><small>Email</small><div>${icon('mail')}demo@example.com</div></div>
<div class=sampleField><small>Password</small><div>${icon('lock-keyhole')}••••••••</div></div>
${btn('Login as guest','enterDemo()','','dark signIn')}
<p class=fine>Sample details only. No credentials required.</p>
<div class=rule></div><p class=fine><button onclick="policy(false)">Terms of use</button> · <button onclick="policy(true)">Privacy policy</button></p></section>
<div class=loginFoot>© ${new Date().getFullYear()} WattWise</div></div>`
}
function policy(privacy){
modal.innerHTML=`<div class=between><h2>${privacy?'Privacy policy':'Terms of use'}</h2>${btn('Close','modal.close()','','tiny')}</div><div class=policy>${privacy?`<h3>Sign-in and storage</h3><p>This demo does not authenticate users or collect login credentials. Anyone using this browser profile can open its saved data. Appliance schedules, rates and recorded intervals stay in this browser. Exiting the demo does not erase them. Clear this site’s data to remove them.</p><h3>Device access</h3><p>Access tokens are held in memory and sent to your chosen provider. Device discovery can return all accessible states. Disconnect or close the page to end collection.</p><h3>Reports</h3><p>Reports are created locally on your device. Keep exported files private.</p>`:`<h3>Using WattWise</h3><p>Connect only accounts, devices and servers you are authorized to access. Protect your access tokens and avoid connecting personal accounts on shared devices.</p><h3>Estimates and readings</h3><p>WattWise is a planning tool. Flat-rate projections exclude taxes and fixed charges. Device readings may have gaps. Check the bill from your electricity provider for final charges.</p><h3>Your data</h3><p>Keep a copy of important reports. Browser data can be cleared and readings are collected only while connected.</p>`}</div>`
modal.showModal()
}
function sendPDF(pdf,filename){
 const url=URL.createObjectURL(pdf.output('blob'))
 const a=document.createElement('a')
 a.href=url
 a.download=filename
 document.body.append(a)
 a.click()
 a.remove()
 const hint=document.getElementById('pdfHint')
 if(hint)hint.innerHTML=`<div class=notice>Download didn’t start? <a href="${url}" target="_blank" rel="noopener">Open PDF in a new tab</a> or choose Print / Save as PDF.</div>`
 setTimeout(()=>URL.revokeObjectURL(url),600000)
}

function printPeriod(){
let s=summary()
const div=document.createElement('section')
div.id='paper'
div.innerHTML=`<h1>WattWise</h1><p>${period} energy report</p><br>`+reportBody()
document.body.append(div)
window.print()
div.remove()
}

