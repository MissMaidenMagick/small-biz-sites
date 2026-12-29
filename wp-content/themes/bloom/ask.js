// Local, guided service assistant. All amounts come from the site estimator.
(()=>{
// Copy the header's petals directly so the SVG keeps its own centered viewBox.
const icon=document.getElementById('mark').cloneNode(true)
icon.removeAttribute('id')
const flower=icon.outerHTML
document.body.insertAdjacentHTML('beforeend','<button type="button" class="sc-launch" aria-haspopup="dialog" aria-controls="sc-chat">'+flower+'Ask Sophie</button><dialog id="sc-chat" class="sc-chat" aria-labelledby="sc-name"><div class="sc-top">'+flower+'<b id="sc-name">Ask Sophie</b><button type="button">Start over</button><button type="button" aria-label="Close chat">×</button></div><div class="sc-log" role="log" aria-label="Conversation" aria-live="polite" tabindex="0"></div><form><input aria-label="Ask a question" placeholder="Ask about your project…" maxlength="400" autocomplete="off" required autofocus><button aria-label="Send question">↑</button></form><div class="sc-privacy">Stays on this page. Please leave out private details.</div></dialog>')
const chat=document.querySelector('.sc-chat'), log=chat.querySelector('.sc-log'), field=chat.querySelector('input')
const [reset,close]=chat.querySelectorAll('.sc-top button')
const prices='/pricing/', profiles='/business-profiles/', contact='/start-a-project/', service=['one-page','business','business-plus','online-stores']
const handoff=key=>contact+'?service='+key+'#brief'
const cash=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:cents%100?2:0})
const options=['One page','Business','Business Plus','Online Store']
const start=['Which site fits me?','Compare prices','Google & Bing','Talk to Chrystle']
let plan,term,care,project,shopping,active,fitStep
const history=[]
const privacy=chat.querySelector('.sc-privacy')
const disclosure='AI chat sends messages to OpenAI. Leave out private details.'
if(window.sophieEndpoint)privacy.textContent=disclosure
function message(text,question=false){
 history.push({role:question?'user':'assistant',content:text.slice(0,1100)})
 if(history.length>8)history.shift()
 const p=document.createElement('p')
 p.textContent=text
 if(question)p.className='sc-question'
 log.append(p)
 return p
}
function reply(text,label,url,choices=[]){
 const p=message(text)
 if(url){
  const a=document.createElement('a')
  a.href=url;a.textContent=label+' ↗';p.append(a)
 }
 const group=document.createElement('div')
 group.className='sc-options'
 choices.forEach(title=>{
  const b=document.createElement('button')
  b.textContent=title;b.onclick=()=>ask(title,true);group.append(b)
 })
 log.append(group)
 log.scrollTop=Math.min(log.scrollHeight,p.offsetTop-log.offsetTop-12)
}
function clear(){
 plan=null;term=0;care='no';project='';shopping=null;fitStep=''
 active?.abort()
 active=null
 field.readOnly=false
 history.length=0
 log.replaceChildren();field.value=''
 reply('Hi, I’m Sophie, Sites Covered’s virtual assistant. Tell me what you want customers or guests to do, and I can suggest a site or work out payments.',null,null,start)
}
function setPlan(i,type=''){
 if(i!==plan||type!==project){term=0;care='no'}
 plan=i;project=type
}
function quote(){
 if(plan===null)return reply('The first payment is due before launch. You can ask for 3, 6 or 12 payments. Which build should I estimate?','Compare packages',prices,options)
 const [name,price,rate]=plans[plan]
 const n=term||1
 const {build,base,first,year,savings,prepaid,monthly,last}=estimate(price,rate,n,care)
 let s=name+' · '+cash(build)+' build. '+(n===1?'Paid in full.':'Build split over '+n+' payments.')
 if(prepaid)s+=' Annual care adds '+cash(prepaid)+' to the first payment.'
 if(care==='monthly')s+=' Care adds '+cash(rate*100)+'/month.'
 s+=' First payment before launch: '+cash(first)+'.'
 if(n>1){
  if(n>2)s+=' Months 2–'+(n-1)+': '+cash(monthly)+' each.'
  s+=' Month '+n+': '+cash(last)+'.'
  if(care==='monthly'&&n<12)s+=' Then '+cash(rate*100)+'/month for care.'
 }
 s+='\nYear one: '+cash(year)+(care==='no'?' without care.':' including 12 months of care.')
 if(savings)s+=' Save '+cash(savings)+' on care compared with paying monthly.'
 s+=' Separate domain, software or hosting fees may apply.'
 return reply(s,'Ask about this estimate',contact+'?service='+service[plan]+'&term='+n+'&care='+care+'#brief',['3 months','6 months','12 months','Pay in full','Without care','Monthly care','Annual care'])
}
function listingReply(){
 return reply('No in-person meeting needed. We can set up or update your Google Business Profile and Bing Places listing remotely. If you already have a listing, grant access by invitation and keep your password private. Every business website includes a listing check. Setup and corrections are quoted separately.','See listing help',profiles,['Compare prices','Start a project'])
}
async function ask(raw,button=false){
 if(active)return
 const q=raw.trim().toLowerCase().replace(/[’']/g,'').replace(/[-–]/g,' ').replace(/\s+/g,' ')
 if(!q)return
 log.querySelector('.sc-options')?.remove()
 field.value=''
 message(raw.trim(),true)
 field.focus({preventScroll:true})
 const has=re=>re.test(q)
 if(has(/\b(direct mail|every door direct mail|eddm|postcards?|mailers?|postal routes?|bulk mail|mailing campaign)\b/)){
  fitStep='';shopping=null
  return reply('We design postcards, help select postal routes and coordinate printing and mailing through PikaPrint. EDDM can reach a neighborhood without a mailing list. Pricing depends on the routes, quantity and design. We can also quote QR tracking or a landing page. What area and date do you have in mind?','Request a direct mail quote',handoff('direct-mail'),['Book a free call'])
 }
 const stage=fitStep
 fitStep=''
 if(has(/^(which (site|website|package|plan)( fits me| should i (choose|get)| do i need| is right for me)?|help me (choose|decide)|what kind of (site|website) do i need)\??$/)){
  fitStep='goal';shopping=null
  return reply('Do you mainly need a link to share with existing customers, or do you want new customers to discover your business through search?',null,null,['Existing customers','New customers','Both','Wedding or event'])
 }
 if(stage&&!has(/wedding|event|checkout|sell online|embed|booking system|store|shopify|cart|compare prices|book a call|business plus/)){
  const discovery=has(/new (people|customers|clients)|discover|find me|find us|both|grow|search|google|more (clients|customers)|get found/)
  const several=has(/several|multiple|different services|more than one|separate pages|contact form|[2-9] services|two services|three services/)
  const simple=has(/one (main )?(service|offer|page)|single service|menu|hours|just a link|only one/)
  if(several||simple||(!discovery&&has(/existing|current|returning|share a link|first one/))){
   const business=several
   setPlan(business?1:0)
   return reply(business?'I’d recommend Business ($950). With five or six pages, customers can find the specific service they searched for, see examples and use your contact form or booking link.':'I’d start with One Page ($350). You can share what you offer, where to find you and a link to book or order. One useful page can still show up in search.','Compare packages',prices,['12 months','Pay in full','Start a project'])
  }
  if(discovery||has(/second one|latter/)){
   fitStep='services'
   return reply('Do you have one main offering, or several services that people search for separately? For example, a salon might offer cuts, color and bridal styling.',null,null,['One main service','Several services','I need a contact form'])
  }
 }

 if(has(/optimi[sz]|slow (site|website|page)|loads? slowly|loading slowly|(?:site|website|page).{0,22}(?:slow|speed|faster)|speed up|page speed|core web vitals/)&&!has(/seo|search engine|google business|bing places/))return reply('We offer one-time website optimization by quote, even if someone else built your site. We can improve load times, mobile navigation and the steps to book or buy. Which page is giving you trouble?','Ask about website optimization',handoff('website-optimization'),['Book a free call'])
 if(has(/^(talk to chrystle|book a free call|book a call|consultation|choose a time)$|(?:book|schedule|set up|arrange) (?:a |an |the |my )?(?:free )?(?:30 minute )?(?:call|consultation|meeting|chat)\b|(?:talk|speak|meet|chat) (?:to|with) (?:you|chrystle)\b|your (?:calendar|availability|booking link)/)&&!has(/my (?:customers|clients|visitors)|on my (?:site|website)/))return reply('Choose a time for a free 30-minute call with Chrystle. Prefer to write? You can send a project inquiry instead.','Choose a time','https://cal.com/sitescovered/30min',['Start a project'])
 if(has(/discount|save money|savings|cheaper/)&&has(/build|pay in full|paying in full|upfront|up front|care/))return reply('The build price stays the same on every payment schedule. Annual care saves 25% compared with monthly care. Website care is $270 a year instead of $360, and store care is $360 instead of $480.','Compare your options',prices,options)
 const annual=has(/annual care|yearly care|care (paid )?(annually|yearly|in full|up front|upfront)|prepay care|year of care|care for (a|one) year/)
 if(has(/\$?\b29(?:\.00)?\s*(?:\/|a |per )?mo(?:nth)?\b|\$29\b/)&&!has(/store|business plus|discount|pay in full/)){
  setPlan(0,has(/wedding/)?'weddings':has(/event/)?'events':'')
  term=12
  care=annual?'annual':has(/with (optional )?care|add care|include care/)?'monthly':'no'
  return quote()
 }
 const listing=has(/\b(google|bing|maps)\b|business profile|listing access/)
 const remote=has(/remotely|remote setup|work remote|meet (up|in person)|come (in|to you)|visit your office|need to be there|in person (meeting|appointment)|do i have to be local|can (we|you) do (this|everything) online/)
 const lastListing=history.at(-2)?.content.includes('Bing Places')
 if((listing||lastListing)&&has(/online only|online business|qualify|eligib|no storefront/))return reply('We can work together remotely. Google generally requires your business to serve customers face to face, either at your location or at theirs. An online-only shop generally won’t qualify. We can check which listings fit your business.','See listing help',profiles,['Start a project'])
 if((listing&&(button||remote||has(/access|set ?up|password/)))||(lastListing&&(remote||has(/access|password|in person/))))return listingReply()
 if(remote)return reply('No in-person meeting needed. We can handle your project remotely from start to finish. You can share details by email and review everything online.','Start a project',contact)
 // Keep calculator requests and guided buttons deterministic.
 if(window.sophieEndpoint&&!annual&&!button&&!shopping&&!has(/\b(months?|installments?|payments?|pricing|prices|compare prices|care|pay in full|start a project|talk to chrystle)\b/)){
  const request=active=new AbortController()
  const timer=setTimeout(()=>request.abort(),21000)
  const pending=document.createElement('p')
  pending.textContent='Sophie is typing…'
  log.append(pending);log.scrollTop=log.scrollHeight;field.readOnly=true
  try{
   const response=await fetch(window.sophieEndpoint,{method:'POST',signal:request.signal,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history})})
   const result=await response.json()
   if(request!==active)return
   if(!response.ok||!result.answer)throw new Error(result.code)
   pending.remove()
   privacy.textContent=disclosure
   return reply(result.answer,'Book a free call','https://cal.com/sitescovered/30min',['Compare prices','Start a project'])
  }catch(error){
   if(request!==active)return
   pending.remove()
   privacy.textContent='Guided reply · AI unavailable. Future messages may go to OpenAI.'
  }finally{
   clearTimeout(timer)
   if(request===active){active=null;field.readOnly=false}
  }
 }
 if(has(/human|talk to|personally|real person|contact chrystle|consultation|book a call|speak to/))return reply('Chrystle is based in Grants Pass and works with you remotely. Book a free 30-minute call or email hello@sitescovered.com.','Choose a time','https://cal.com/sitescovered/30min',['Start a project'])
 if(has(/start a project|get a quote|request a quote/))return reply('Tell Chrystle about your project and timing. You can review everything before you send the form.','Open project inquiry',plan===null?contact:handoff(project||service[plan]))
 if(listing||has(/local seo|local search/))return listingReply()
 if(has(/overdue|late payment|miss a payment|behind on/))return reply('At 30 days overdue the site pauses until overdue installments are paid. Future payments keep their original dates.','See payment details','/about/')
 if(has(/who owns|ownership|own (my|the|it)|domain name/))return reply('The domain stays in your name. Once the build is paid off, you own the finished site. Care is optional.','See how it works','/about/')
 if(has(/portfolio|examples|past work|show me your work/))return reply('See live sites and clearly labeled concepts, including a restaurant, a grooming site and online shops.','Explore the work','/portfolio/')
 if(has(/turnaround|how long|how fast|deadline|by friday|how soon/))return reply('We need to check your scope and dates before promising a timeline. On a payment plan, you can launch when the site is ready and your first payment clears.','Share your deadline',contact)
 if(has(/\bai\b|assistant|agent|chatbot|answer calls|like you|are you a bot/))return reply('I’m a guided website assistant using Sites Covered’s service details and calculator. We also design custom website and phone agents for FAQs, booking links and messages. Those are quoted individually.','Explore AI assistants','/ai-assistants/',['Start a project'])
 if(has(/logo|business cards|pikaprint|packaging|signage|graphic design|invitations/))return reply('We design logos and digital graphics. PikaPrint can make matching signs, stationery and packaging. These are separately quoted, and you can order them without a website.','See branding concepts','/website-design/#brand-design')
 if(has(/redesign|repair|broken|fix my|existing (shop|store)|already (have|use) (a |an )?(shopify|woo|store|shop)/))return reply('We can help with your existing site or store. The quote depends on what needs changing. Include your public website address and what you want to keep.','Describe the changes',handoff(has(/repair|broken|fix my/)?'website-repairs':'website-redesign'))
 if(has(/guest photo|upload|custom form|rsvp form|seating chart/))return reply('A one-page site includes links to existing tools. Guest uploads, custom forms and interactive seating charts need a separate quote.','Ask about an extra feature',handoff(project||'custom-help'))
 if(has(/what.*(do you do|can you do)|who are you/))return reply('I can match your project to a website package, calculate installments or explain Google and Bing listings. For a custom quote you’ll work directly with Chrystle.','Browse services','/website-design/',start)
 if(has(/where are you|located|based in|service area|outside oregon/))return reply('We’re based in Grants Pass, Oregon and work with businesses in the Rogue Valley and beyond.','Meet Chrystle','/about/')
 if(has(/compare prices|all packages|price list/)){
  shopping=null
  setPlan(null)
  return reply(plans.map(([name,fee])=>name+' · '+cash(fee*100)).join('\n')+'\nWhich one would you like to explore?','Compare what’s included',prices,options)
 }
 const orders=has(/\b(order online|online orders?|online ordering|ordering online|food orders?|takeout|take out)\b/)
 const merch=has(/\b(merch|merchandise|t shirts?|shirts?|hoodies?)\b/)
 const calls=has(/\b(call|calls|call us|click to call|tap to call)\b/)
 if(shopping){
  const mixed=shopping.orders&&shopping.merch
  if(mixed&&has(/only (food|orders)|food only|just (food|orders)|food (is )?(on|through)|for (food|orders)|food.*but|orders.*but/)){
   shopping.orders=false
   return reply('We can keep your food ordering link. Do you have a shop to link to for merch, or do you need a new checkout for it?',null,null,['I have a shop link','New checkout'])
  }
  if(has(/new checkout|on (my|our|the) (web)?site|need (a )?(shop|store|checkout)|no links|from scratch|^no[.!]?$|^online store$/)){
   shopping=null
   setPlan(3)
   return reply('For a new cart and checkout, Online Store starts at '+cash(plans[3][1]*100)+' for up to 15 products. We can check whether you need anything extra for pickup times, menu options or delivery.','See store details',prices,['12 months','Start a project'])
  }
  if(has(/both links|links for both|link out|have a shop link|already have links|^yes[.!]?$/)||(!mixed&&has(/square|doordash|toast|etsy|shopify|ordering link/))){
   shopping=null
   setPlan(0)
   return reply('If one page is enough, '+cash(plans[0][1]*100)+' covers your business details, a tap-to-call button and links to your existing checkout. You can keep taking payments where you do now.','See One Page',prices,['12 months','Start a project'])
  }
  if(mixed&&has(/square|doordash|toast|etsy|shopify/))return reply('Does that cover both orders and merch, or just food orders?',null,null,['Both links','Food only','New checkout'])
  shopping=null
 }
 if((orders||merch)&&!has(/checkout|cart|ordering link|link to order|online store/)){
  setPlan(null)
  shopping={orders,merch}
  const mixed=orders&&merch
  return reply((calls?'We can add a tap-to-call button. ':'')+(mixed?'Do you already have links for both online orders and merch, or would you like customers to pay on your new site?':'Do you already have a '+(merch?'shop':'food ordering')+' link, or do you need checkout on the new site?'),null,null,mixed?['Both links','Food only','New checkout']:['Link out','New checkout'])
 }
 const months=q.match(/\b(3|6|12)\s*(?:mo\b|month|payment|installment)/)
 const full=has(/pay in full|upfront|paid in full/)
 const noCare=has(/without care|no care|remove care|without maintenance/)
 const addCare=!noCare&&has(/monthly care|with (optional |monthly )?(care|maintenance)|add care|include care|plus care/)
 let pick=null,type=''
 if(has(/wedding|registry|rsvp|\bevents?\b/)){pick=0;type=has(/wedding|registry/)?'weddings':'events'}
 else if(has(/business plus|embedded|book.*(on (my|the) (site|website)|directly on)|\b(7|8|seven|eight) pages?\b/)&&!has(/checkout|cart/))pick=2
 else if(has(/order(ing)? link|link to (an? |my )?(ordering|order|menu)|one page|single page|basic business|simple (website|site)|hours and menu|menu and hours|\$?350\b/))pick=0
 else if(has(/checkout|\bcart\b|sell online|sell products|online (store|shop)|\bstore\b|ecommerce|e commerce|shopify|woocommerce|1950/))pick=3
 else if(has(/\b(5|6|five|six) pages?|contact form|booking links?|\bbusiness (?:site|website|plan|package)\b|^business$|\b950\b/))pick=1
 else if(has(/restaurant|cafe|bakery|food orders?|online ordering/))return reply('Do you already take orders elsewhere? A menu and link to an ordering service fit the $350 page. A cart and checkout on your own site need a store or a custom quote.','Compare packages',prices,['Ordering link','Online Store'])
 else if(has(/book|appointment|schedule|salon/))return reply('Are you linking to a calendar you already use or letting people book right on your site? A single page can link out for $350. Business adds five or six pages and a contact form. Business Plus embeds booking.','See booking options',prices,['One page','Business','Business Plus'])
 const pending=plan===null&&term>0&&pick!==null
 const pendingMonths=term,pendingCare=care
 if(pick!==null)setPlan(pick,type)
 if(pending){term=pendingMonths;care=pendingCare}
 if(has(/\b\d+\s*(?:months?|payments?)\b/)&&!months)return reply('I can estimate 3, 6 or 12 payments or a single payment in full.','See the calculator',prices,['3 months','6 months','12 months'])
 if(annual||pending||months||full||noCare||addCare||has(/per month|monthly payment|installments|payment plan|pay over time|financ/)){
  if(months)term=Number(months[1])
  else if(full)term=1
  else if(!term)term=annual||addCare||noCare?1:12
  if(noCare)care='no'
  else if(annual)care='annual'
  else if(addCare)care='monthly'
  return quote()
 }
 if(has(/care|maintenance|hosting|support/))return reply('Care is optional. Website care is $30/month or $270/year for standard hosting, backups and 15 minutes of edits. Store support is $40/month or $360/year for checks and 20 minutes of edits. Both get priority scheduling. Hourly repairs depend on availability.','Compare support','/website-care/',plan===null?['Compare prices']:['Monthly care','Annual care','Without care'])
 if(pick!==null||plan!==null&&has(/how much|what.*included|revisions?|what.*cost/)){
  const [name,price,,,,scope,more]=plans[plan]
  const brief=project?'Include your schedule, directions and links to registration, a registry or RSVPs. Custom forms and uploads are separate.':scope+' '+more
  return reply(name+' · '+cash(price*100)+'\n'+brief,project?'Explore weddings & events':'See package details',project?'/events/':prices,['12 months','Pay in full','Monthly care','Annual care','Start a project'])
 }
 if(has(/what.*cost|how much|price|pricing|rates|budget|cheapest|prices/))return reply('One page of information and links is $350 in full or split over 3, 6 or 12 payments. Five or six pages with a contact form and booking links cost $950. What should visitors be able to do?','See all prices',prices,['One page','Book appointments','Sell online','Compare prices'])
 if(has(/which site|what do i need|website|help me|^hi\b|^hello|services/))return reply('What should someone be able to do when they land on your site? Choose the closest fit or tell me in your own words.','Browse services','/website-design/',['One page','Book appointments','Sell online','Wedding or event'])
 return reply('I’m not sure about that one. Chrystle can help with specifics, or you can ask me about these topics.','Ask Chrystle',contact,start)
}
clear()
document.querySelector('.sc-launch').onclick=()=>chat.showModal()
reset.onclick=()=>{clear();field.focus()}
close.onclick=()=>chat.close()
chat.onclick=e=>{if(e.target===chat)chat.close()}
chat.querySelector('form').onsubmit=e=>{e.preventDefault();ask(field.value)}
})()
