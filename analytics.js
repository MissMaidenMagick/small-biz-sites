// Only the studio's public pages load this script. No Google requests until opt-in.
;(()=>{
 const id='G-E1WWLE4H9Q', key='sc-analytics-v1', disabled='ga-disable-'+id
 const origin='https://sitescovered.com'
 const canonical=document.querySelector('link[rel=canonical]')?.href
 if(!canonical?.startsWith(origin+'/')||!['sitescovered.com','www.sitescovered.com','localhost','127.0.0.1'].includes(location.hostname))return
 const live=location.hostname.endsWith('sitescovered.com')
 const read=()=>{try{return localStorage.getItem(key)}catch{return null}}
 const box=document.createElement('section')
 box.id='sc-consent'
 box.setAttribute('aria-label','Analytics preferences')
 box.innerHTML=`<style>
 #sc-consent{position:fixed;z-index:9998;left:16px;bottom:16px;width:min(390px,calc(100vw - 32px));max-height:60vh;overflow:auto;padding:18px 21px;background:#fffbfb;color:#35293e;border:1px solid #d6c4d8;border-radius:18px;box-shadow:0 6px 30px #35293e22;font:14px/1.55 var(--sans)}
 #sc-consent[hidden]{display:none}
 #sc-consent p{font:inherit;margin:0 0 10px}
 #sc-consent a,#sc-privacy{color:#583562;text-decoration:underline;text-underline-offset:3px}
 #sc-consent div{display:flex;gap:10px;margin-top:10px}
 #sc-consent summary{font:600 14px/1.5 var(--sans);cursor:pointer;padding:3px 0}
 #sc-consent button{flex:1;border:1px solid #64446a;background:#f5ebf6;color:#35293e;font:600 14px var(--sans);border-radius:30px;min-height:44px;cursor:pointer}
 #sc-consent button:hover{background:#e9d8ef}
 #sc-privacy{border:none;background:none;font:inherit;cursor:pointer;padding:6px}
 @media(max-width:800px){#sc-consent{bottom:86px;max-height:calc(100dvh - 110px)}}
 </style><p><strong>Allow analytics cookies?</strong> We use Google Analytics to see where visits come from, which services people explore and how often they contact us.</p>
 <details><summary>Privacy details</summary><p>With your permission, Google receives a cookie identifier, device information, page views, campaign labels and actions such as pricing changes, booking clicks, Sophie use and successful inquiries. Our analytics events exclude contact details, form answers and chat text. We store your choice on this browser. You can change it in the footer at any time.</p><p>We use submitted project details to reply to you. Sophie may send messages to OpenAI to answer questions. Cal.com handles bookings. These services work with analytics off. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a></p></details>
 <div><button type="button">Decline</button><button type="button">Allow analytics</button></div>`
 box.hidden=true
 document.body.append(box)
 const settings=document.createElement('button')
 settings.type='button';settings.id='sc-privacy';settings.textContent='Privacy & cookies'
 document.querySelector('footer .ownership')?.append(' · ',settings)
 const [deny,allow]=box.querySelectorAll('button')
 let active=false,started=false
 function tag(){window.dataLayer.push(arguments)}
 function start(){
  if(!live)return
  active=true
  window[disabled]=false
  if(started)return
  started=true
  window.dataLayer=window.dataLayer||[]
  tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
  tag('js',new Date())
  const config={page_location:canonical,page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'sitescovered.com'}
  try{config.page_referrer=new URL(document.referrer).origin+'/'}catch{}
  const params=new URLSearchParams(location.search)
  for(const [k,v] of [['source','source'],['medium','medium'],['campaign','name']]){
   const label=params.get('utm_'+k)
   if(label&&/^[a-z][a-z0-9_-]{0,49}$/i.test(label))config['campaign_'+v]=label
  }
  tag('config',id,config)
  const script=document.createElement('script')
  script.async=true;script.referrerPolicy='origin'
  script.src='https://www.googletagmanager.com/gtag/js?id='+id
  document.head.append(script)
 }
 function apply(value){
  if(value==='yes'){
   box.hidden=true
   start()
  }else{
   active=false;window[disabled]=true
   box.hidden=value==='no'||navigator.globalPrivacyControl===true
   for(const name of ['_ga','_ga_'+id.slice(2)]){
    for(const domain of ['','; Domain=sitescovered.com'])document.cookie=name+'=; Max-Age=0; Path=/'+domain
   }
  }
 }
 function choose(value){
  try{localStorage.setItem(key,value)}catch{}
  apply(value)
  if(settings.getAttribute('aria-expanded')==='true')settings.focus()
  settings.setAttribute('aria-expanded','false')
 }
 settings.onclick=()=>{box.hidden=false;box.querySelector('details').open=true;settings.setAttribute('aria-expanded','true');deny.focus()}
 deny.onclick=()=>choose('no')
 allow.onclick=()=>choose('yes')
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(read())})
 apply(read())
 function event(name,params={}){
  if(active)tag('event',name,params)
 }
 document.addEventListener('click',e=>{
  const t=e.target
  if(t.closest('a[href="https://cal.com/sitescovered/30min"],.call-choice button:nth-child(2)'))event('booking_click')
  if(t.closest('.sc-launch'))event('sophie_open')
  if(t.closest('.sc-options button'))event('sophie_interaction')
  const b=t.closest('.estimate-controls button,.chooser button')
  if(b){
   const group=b.closest('.terms,.chooser')
   if(group)event('pricing_interaction',{control:group.matches('.chooser')?'package':group.closest('fieldset')===document.querySelector('.estimate-controls fieldset')?'term':'care',option_index:[...group.children].indexOf(b)+1})
  }
 },true)
 document.addEventListener('toggle',e=>{
  if(e.target.matches('.valley-services details[open]')){
   const path=e.target.querySelector('a')?.pathname
   if(path&&/^\/[a-z-]+\/$/.test(path))event('service_interest',{service:path.split('/')[1]})
  }
 },true)
 document.addEventListener('submit',e=>{if(e.target.matches('#sc-chat form'))event('sophie_interaction')},true)
 document.addEventListener('sc-inquiry-received',()=>event('generate_lead'))
})()
