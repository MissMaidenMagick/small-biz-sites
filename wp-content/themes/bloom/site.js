const $=s=>document.querySelector(s);
document.querySelectorAll('header a,footer a').forEach(a=>{if(a.pathname===location.pathname)a.setAttribute('aria-current','page')});
for(let n=0;n<12;n++)$('#mark').insertAdjacentHTML('beforeend','<ellipse cx="0" cy="-9.5" rx="4.4" ry="10.5" transform="rotate('+n*30+')"/>')
const pause=$('.pause'),menu=$('.mobile')
let still=matchMedia('(prefers-reduced-motion: reduce)').matches
// Keep the original linked screenshot visible until a tour actually plays.
const tours=new Map()
function syncTours(){
 const dialog=$('.project-view[open]')
 tours.forEach(t=>{
  if(!t.visible || !t.enabled || document.hidden || (dialog&&!dialog.contains(t.video))){
   t.video.pause()
   return
  }
  if(!t.video.hasAttribute('src')) t.video.src=t.url
  t.video.play().catch(e=>{if(e.name!=='AbortError')t.enabled=false})
 })
}
function mountTour(img,key){
 const old=tours.get(img)
 if(old){
  old.observer.disconnect()
  old.video.pause()
  old.video.removeAttribute('src')
  old.video.load()
  old.video.remove()
  old.button.remove()
  tours.delete(img)
 }
 const link=img.closest('a')
 const content=link||img
 let box=content.parentElement
 if(!box.classList.contains('tour')){
  box=document.createElement('div')
  box.className='tour'
  content.before(box)
  box.append(content)
 }
 const video=document.createElement('video')
 video.muted=true
 video.playsInline=true
 video.loop=true
 video.preload='none'
 video.setAttribute('aria-hidden','true')
 const button=document.createElement('button')
 button.className='tour-toggle'
 button.type='button'
 const t={video,button,url:previewBase+key+'.mp4',enabled:!still&&!navigator.connection?.saveData,visible:false}
 function label(){
  button.textContent=video.paused?'▶':'Ⅱ'
  button.title=video.paused?'Play preview':'Pause preview'
  button.setAttribute('aria-label',button.title+' — '+(box.closest('.story')?.querySelector('h2')||$('#name')).textContent)
 }
 label()
 video.onplaying=()=>{video.classList.add('playing');label()}
 video.onpause=label
 video.onerror=()=>{video.classList.remove('playing');button.hidden=true;t.enabled=false}
 button.onclick=()=>{t.enabled=video.paused;syncTours()}
 if(link) link.append(video)
 else box.append(video)
 box.append(button)
 t.observer=new IntersectionObserver(([entry])=>{
  t.visible=entry.isIntersecting&&entry.intersectionRatio>=.2
  syncTours()
 },{threshold:[0,.2]})
 tours.set(img,t)
 t.observer.observe(box)
}
document.addEventListener('visibilitychange',syncTours)
document.querySelectorAll('.recent-work .story').forEach(row=>mountTour(row.querySelector('img'),row.id))

function motion(){
tours.forEach(t=>t.enabled=!still&&!navigator.connection?.saveData)
syncTours()
document.body.classList.toggle('paused',still)
document.dispatchEvent(new Event('studio-motion'))
document.querySelectorAll('.pause').forEach(pause=>{pause.setAttribute('aria-pressed',still)
pause.textContent=still?'Play motion':'Pause motion'})
if($('.tilt'))$('.tilt').style.transform=$('.screen').style.transform=''
}
motion()
document.querySelectorAll('.pause').forEach(b=>b.onclick=()=>{still=!still;motion();if(b!==pause && document.querySelector('.hero'))pause.dispatchEvent(new Event('refresh'))})
menu.onclick=()=>{const open=$('nav').classList.toggle('open');menu.setAttribute('aria-expanded',open);menu.textContent=open?'Close':'Menu'}
$('nav').onclick=e=>{if(e.target.closest('a')&&$('nav').classList.contains('open'))menu.click()}
const closeMenu=()=>{if(menu.getAttribute('aria-expanded')==='true')menu.click()}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
})
for(const event of ['click','focusin'])document.addEventListener(event,e=>{
 if(!e.target.closest('header'))closeMenu()
})
matchMedia('(max-width:720px)').addEventListener('change',closeMenu)

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.open'))menu.click()})
if($('.hero')){
for(const [area,object] of [['.intro','.tilt'],['.frame','.screen']]){
const target=$(area),item=$(object)
target.onpointermove=e=>{if(still||e.pointerType==='touch')return
const r=target.getBoundingClientRect()
item.style.transform='rotateY('+((e.clientX-r.left)/r.width-.5)*17+'deg) rotateX('+(0.5-(e.clientY-r.top)/r.height)*16+'deg)'}
target.onpointerleave=()=>item.style.transform=''
}
const projects=[
 [
  "Dining",
  "Flespy’s Bar & Grill",
  "Planning a night out in Grants Pass? The homepage puts the full menu, upcoming events and directions within easy reach.",
  "flespys",
  "#f4dfd6",
  "Restaurant website",
  "Flespy’s Bar & Grill homepage with a photo of burgers, fries and drinks"
 ],
 [
  "Tattoo",
  "Diamond in the Rogue",
  "A glowing green diamond leads into the tattoo gallery. Visitors can browse the artist’s work, explore sound healing or request a consultation.",
  "diamond",
  "#e0ebe5",
  "Studio concept",
  "Diamond in the Rogue’s green and black studio concept"
 ],
 [
  "Grooming",
  "Bark, Bath & Beyond",
  "How much will a groom cost for my dog? A service menu lets owners compare prices by size before they book.",
  "bark",
  "#ece3f4",
  "Grooming concept",
  "Bark, Bath & Beyond’s paw print and pastel stars"
 ],
 [
  "Apparel",
  "Ridge & Krest Designs",
  "The WooCommerce shop guides shoppers from browsing apparel to choosing product options, with a reminder if they miss a required choice before adding to cart.",
  "ridge",
  "#e5e9df",
  "Store improvements",
  "Ridge & Krest Designs homepage featuring Oregon apparel and patches"
 ],
 [
  "Wellness",
  "Body Wellness Collective",
  "The shop update brought products from Square into WooCommerce, simplified size selection and gave gift cards a spot of their own.",
  "wellness",
  "#f2e4db",
  "Catalog migration",
  "Body Wellness Collective homepage introducing its Grants Pass bodywork studio"
 ]
]
var totalProjects=projects.length
$('#galleryLine div').style.width=100/totalProjects+'%'
var current=0
function select(i){
const direction=i<current?-1:1;current=i;$("#galleryLine div").style.transform="translateX("+i*100+"%)"
const [kind,name,desc,file,color,scope,alt]=projects[i]
$('#kind').textContent=scope
$('#name').textContent=name
$('#desc').textContent=desc
$('#shot').src=assets[file+'.png']
$('#shot').alt=alt
$('#shot').dataset.project=file
mountTour($('#shot'),file)
$('#demo').href='/portfolio/#'+file
$('.frame').style.background=color
Array.from($('.tabs').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
if(!still){
 const timing={duration:720,easing:'cubic-bezier(.18,.8,.2,1)'}
 $('.screen').animate([{opacity:.35,transform:'translateX('+direction*14+'%) rotateY('+direction*12+'deg) scale(.94)'},{opacity:1,transform:'none'}],timing)
 $('#name').animate([{clipPath:direction>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],timing)
}
}
projects.forEach(([kind],i)=>{const b=document.createElement('button');b.textContent=kind;b.onclick=()=>select(i);$('.tabs').append(b)})
select(0)
}
const plans=[
['One Page',350,30,'Share the basics','Get online with one easy link.','Share your hours, location and a booking link, or give guests your event details and an RSVP link.','Link to your menu, online ordering, registry or RSVP page. Includes one revision round. Custom forms and guest photo uploads are quoted separately.'],
['Business',950,30,'Reach new customers','Help new customers find your services.','Five or six pages give your main services their own space in local search. Visitors can ask a question through your contact form or follow a booking link.','We plan pages around what customers search for. A salon might have a home page, separate pages for cuts, color and bridal styling, and a contact page. Includes two revision rounds.'],
['Business Plus',1450,30,'Book on my site','Let clients book without leaving your site.','Up to eight pages and two connected tools, like an embedded scheduler and a newsletter signup.','Already have a booking link? One Page and Business can link to your calendar. Choose Plus for on-site scheduling and a second connection, like sending inquiries to your customer list. Includes a gallery and three revision rounds. Paid software is separate.'],
['Online Store',1950,40,'Sell online','Take orders and payments.','A new store with up to 15 products, a cart, checkout and delivery options.','We choose a platform together. We add your product details and test an order. Includes two revision rounds. Migrations, custom features and help with an existing store are quoted separately.']]
// Work in cents and put rounding remainders in the last build payment.
function estimate(price,rate,term,mode){
 const build=price*100, base=Math.floor(build/term)
 const care=mode==='monthly'?rate*100:0
 const prepaid=mode==='annual'?rate*900:0
 const monthly=base+care, first=monthly+prepaid
 const last=monthly+(build-base*term)
 const careYear=prepaid+care*12
 const savings=prepaid?rate*300:0
 return {build,base,care,prepaid,careYear,monthly,first,last,year:build+careYear,savings}
}
const displayMoney=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:cents%100?2:0})
if($('.plans')){
 let picked=-1,mode='no',months=1
 const controls=$('.estimate-controls')
 function group(title,choices,select){
  const field=document.createElement('fieldset')
  const legend=document.createElement('legend')
  legend.textContent=title
  const buttons=document.createElement('div')
  buttons.className='terms'
  field.append(legend,buttons)
  controls.append(field)
  for(const [value,label] of choices){
   const b=document.createElement('button')
   b.type='button';b.textContent=label
   b.onclick=()=>{select(value);render()}
   buttons.append(b)
  }
  return selected=>Array.from(buttons.children).forEach((b,i)=>b.setAttribute('aria-pressed',choices[i][0]===selected))
 }
 const showTerm=group('Website build',[[1,'Pay in full'],[3,'3 months'],[6,'6 months'],[12,'12 months']],n=>months=n)
 const showCare=group('Optional care',[['no','No care'],['monthly','Monthly'],['annual','Annual · Save 25%']],v=>mode=v)
 const example=document.createElement('p')
 example.className='note'
 controls.after(example)
 function breakdown(price,rate){
  const {build,base,care,prepaid,careYear,monthly,first,last,year,savings}=estimate(price,rate,months,mode)
  const money=displayMoney
  const lines=[months===1?'Build paid in full':'per month for '+(monthly===last?months:months-1)+' months']
  if(last!==monthly)lines.push('Month '+months+' · '+money(last))
  if(prepaid)lines.push('+ '+money(prepaid)+' annual care up front')
  if(care)lines.push(months===1?'+ '+money(care)+'/mo for care':money(base)+' build + '+money(care)+' care')
  if(care && months>1 && months<12)lines.push('Then '+money(care)+'/mo for care')
  if(careYear)lines.push('First payment '+money(first))
  return '<strong>'+money(months===1?build:monthly)+'</strong><span>'+lines.join('<br>')+'</span>'+
   '<span class="annual">Year one · '+money(year)+'</span>'+
   (careYear?'<span class="annual-detail">'+money(build)+' build + '+money(careYear)+' care</span>':'')+
   (savings?'<span class="save-amount">Save '+money(savings)+' on care'+'</span>':'')
 }
plans.forEach(([name,price,rate,goal],index)=>{
 const b=document.createElement('button');b.textContent=goal;b.setAttribute('aria-pressed','false')
 b.onclick=()=>{picked=picked===index?-1:index;render();if(picked>=0){const row=$('.chosen');row.scrollIntoView({block:'center',behavior:still?'instant':'smooth'})}}
 $('.chooser').append(b)
})
function render(){
 showTerm(months);showCare(mode)
 example.textContent='First build payment due before launch. '+(mode==='annual'?'Annual care is paid with your first payment. ':mode==='monthly'?'Estimates include 12 months of care starting with your first payment. ':'')
const opened=Array.from(document.querySelectorAll('.plan details')).map(x=>x.open)

$('.plans').innerHTML=plans.map(([name,price,rate,goal,promise,scope,more],i)=>{
$('.chooser').children[i].setAttribute('aria-pressed',i===picked)
return '<div class="plan '+(i===picked?'chosen':i===1&&picked<0?'featured':'')+'"><div>'+(i===picked?'<small>Best fit for your goal</small>':i===1&&picked<0?'<small>Recommended for growing businesses</small>':'')+'<h3>'+name+'</h3></div><div><p><strong>'+promise+'</strong>'+scope+'</p><details '+(opened[i]?'open':'')+'><summary>What’s included</summary><p>'+more+'</p></details><a class="line package-inquiry" href="/start-a-project/?service='+['one-page','business','business-plus','online-stores'][i]+'&amp;term='+months+'&amp;care='+mode+'#brief">Ask about '+name+'</a></div><div class="price">'+breakdown(price,rate)+'</div></div>'}).join('')
if(!still)document.querySelectorAll('.price strong').forEach(n=>n.animate([{opacity:.2},{opacity:1}],{duration:450}))
}
document.querySelector('.monthly-link')?.addEventListener('click',()=>{
 months=12;mode='no';picked=0;render()
})

render()
}
const root=document.documentElement
if(document.querySelector(".street-a"))root.style.setProperty("--town","url("+assets["main-street.png"]+")")
if(document.querySelector(".street-b"))root.style.setProperty("--shops","url("+assets["local-shops.png"]+")")
root.style.setProperty('--editorial','url("'+assets['editorial.png']+'")')
root.style.setProperty('--bloom','url("'+assets['bloom.png']+'")')
if($('.hero')){
const ribbon='<div>'+['Web design','Online stores','Local SEO','Website care','Online booking'].map(x=>'<span>'+x+'</span><svg viewBox="-22 -22 44 44"><use href="#mark"/></svg>').join('')+'</div>'
$('.ribbon').innerHTML=ribbon.repeat(3)
let touchX=null;const moveSlide=i=>$('.tabs').children[i].click()
$('.frame').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;touchX=e.clientX;$('.frame').setPointerCapture(e.pointerId)})
$('.frame').addEventListener('pointerup',e=>{
let dx=e.clientX-touchX
if(touchX!==null&&Math.abs(dx)>35)moveSlide((current+(dx<0?1:-1)+totalProjects)%totalProjects)
touchX=null})
$('.frame').onpointercancel=()=>touchX=null
const sky=$('#particles'),ctx=sky.getContext('2d'),hero=$('.intro'),art=$('.art')
let w,h,t=0,raf=0,live=true,prev=0
function size(){w=hero.clientWidth;h=hero.clientHeight;const d=Math.min(devicePixelRatio,2);sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0)}
size()
const motes=Array.from({length:28},(_,i)=>({x:Math.random(),y:Math.random(),angle:Math.random()*6.28,r:i%4===0?9:Math.random()*4+1,v:6+Math.random()*13}))
function draw(ms){
raf=0
if(still||!live){ctx.clearRect(0,0,w,h);return}
if(ms-prev>30){
t+=Math.min(.055,(ms-prev)/1000);prev=ms
ctx.clearRect(0,0,w,h)
for(const [i,m] of motes.entries()){
const x=w*(w<721?m.x:.42+.58*m.x)+Math.sin(t*.53+m.angle)*42,y=(m.y*h+t*m.v)%(h+40)-20
if(w<721&&y<h*.42)continue
ctx.save();ctx.translate(x,y);ctx.rotate(m.angle+t*.36);ctx.globalAlpha=.58+.37*Math.sin(m.angle+t)
if(i%4===0){ctx.scale(Math.cos(t*.94+i)*.64,1)
const grad=ctx.createLinearGradient(-7,0,8,0);grad.addColorStop(0,'#c89cd8');grad.addColorStop(.45,'#fffdf9');grad.addColorStop(1,'#edb4ad');ctx.fillStyle=grad
ctx.beginPath();ctx.moveTo(0,-14);ctx.bezierCurveTo(-16,-6,-7,11,0,14);ctx.bezierCurveTo(8,6,12,-10,0,-14);ctx.fill()
}else{ctx.fillStyle='white';ctx.beginPath();for(let j=0;j<8;j++){let a=j*Math.PI/4,r=j%2?m.r*.24:m.r;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.fill()}ctx.restore()
}}
raf=requestAnimationFrame(draw)}
function start(){if(!raf&&!still&&live)raf=requestAnimationFrame(draw)}
new IntersectionObserver(es=>{live=es[0].isIntersecting;start()}).observe(hero)
hero.addEventListener('pointermove',e=>{if(!still){hero.style.setProperty('--x',e.clientX+'px');hero.style.setProperty('--y',(e.clientY-hero.getBoundingClientRect().top)+'px')}})
const limit=x=>Math.min(1,Math.max(0,x))
const studies=document.querySelectorAll('.main-street')
function scrollEffects(){
 studies.forEach(box=>{
  const r=box.getBoundingClientRect()
  if(!still && (r.bottom<0 || r.top>innerHeight))return
  const t=limit((innerHeight-r.top)/(innerHeight+r.height))
  box.firstElementChild.style.transform=still?'none':'translateY('+(t-.5)*16+'%) scale(1.17)'
 })
const f=still?0:limit(-hero.getBoundingClientRect().top/h)
art.style.rotate=f*33+'deg';art.style.scale=1+f*.36
const rect=$('.scene').getBoundingClientRect(),p=still?0:limit((innerHeight-rect.top)/(innerHeight+rect.height))-.5
$('.left').style.transform='translateY('+p*36+'%) rotate('+p*14+'deg)'
$('.right').style.transform='translateY('+(-p*34)+'%) rotate('+(-p*16)+'deg)'
document.querySelectorAll('.photo div').forEach(x=>x.style.transform='scale('+(1.05+Math.abs(p)*.38)+')')
}
addEventListener('scroll',scrollEffects,{passive:true})
addEventListener('resize',()=>{size();scrollEffects()})
scrollEffects();start()
const updateMotion=()=>{if(still){document.getAnimations().forEach(x=>{if(!x.effect?.target?.closest?.('.paused')||x.constructor.name==='Animation')x.cancel()})}scrollEffects();start()};pause.addEventListener('click',updateMotion);pause.addEventListener('refresh',updateMotion)
if(!still){
const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!still)e.target.animate([{opacity:0,transform:'translateY(32px)'},{opacity:1,transform:'none'}],{duration:880,easing:'cubic-bezier(.2,.7,.2,1)'});reveal.unobserve(e.target)}}))
document.querySelectorAll('h2,.show,.split>div,.plan,.copy>p,.copy>.actions').forEach(x=>reveal.observe(x))
document.querySelectorAll('.copy h1.promise > *').forEach((line,i)=>{
 line.animate([{opacity:0,transform:'translateY(.26em)'},{opacity:1,transform:'none'}],
 {duration:720,delay:i*145,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'})
})
}

}
// Home studio interactions
if(document.querySelector('.hero')){
 const art=$('.art')
 art.insertAdjacentHTML('afterbegin',`<svg class="orbit" viewBox="0 0 600 600" aria-hidden="true">
 <defs><path id="spark" d="M0 -16 C1 -3 3 -2 12 0 C3 2 1 3 0 16 C-1 3 -3 2 -12 0 C-3 -2 -1 -3 0 -16Z"/></defs>
 <g fill="none" stroke="currentColor" stroke-width=".85">
 <ellipse cx="300" cy="300" rx="321" ry="207" transform="rotate(-37 300 300)"/>
 <ellipse cx="300" cy="300" rx="319" ry="211" transform="rotate(-32 300 300)" stroke-opacity=".5"/>
 </g>
 <g fill="#946798"><use href="#spark" x="57" y="254"/><use href="#spark" x="424" y="42"/><use href="#spark" x="196" y="555"/></g></svg>`)
 $('.copy h1 em').insertAdjacentHTML('beforeend','<svg class="ink" viewBox="0 0 380 34" aria-hidden="true"><path d="M4 26Q151 -5 369 9Q236 11 158 27" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" pathLength="1"/></svg>')
 $('.frame').insertAdjacentHTML('afterend',`<div class="preview-controls"><button aria-label="Previous project" class="backward">←</button><span class="counter"></span><button class="forward" aria-label="Next project">→</button><button class="magnify">Enlarge preview ⤢</button></div>`)
 const frame=$('.frame'), bar=$('.preview-controls')
 const wrap=document.createElement('div')
 wrap.className='folio'
 frame.before(wrap);wrap.append(frame,bar)
 const tabs=[...document.querySelectorAll('.tabs button')]
 function number(){ $('.counter').textContent='0'+(current+1)+'  /  0'+tabs.length }
 number()
 tabs.forEach(b=>b.addEventListener('click',number))
 $('.forward').onclick=()=>tabs[(current+1)%tabs.length].click()
 $('.backward').onclick=()=>tabs[(current+tabs.length-1)%tabs.length].click()
 document.body.insertAdjacentHTML('beforeend',`<dialog class="project-view" aria-label="Expanded project preview"><div><strong></strong><button autofocus aria-label="Close preview">Close ×</button></div><img alt=""><a class="line">Explore project</a></dialog>`)
 const viewer=$('.project-view')
 $('.magnify').onclick=()=>{
  viewer.querySelector('strong').textContent=$('#name').textContent
  viewer.querySelector('img').src=$('#shot').src
  viewer.querySelector('img').alt=$('#shot').alt
  viewer.querySelector('a').href=$('#demo').href
  viewer.showModal()
  mountTour(viewer.querySelector('img'),$('#shot').dataset.project)
  syncTours()
 }
 viewer.onclose=syncTours
 viewer.querySelector('button').onclick=()=>viewer.close()
 viewer.onclick=e=>{if(e.target===viewer && !viewer.matches(':hover'))viewer.close()}
}
const guide=document.querySelector('.resource-list')
if(guide){
 const tasks=guide.querySelectorAll('input[type="checkbox"]')
 const progress=()=>guide.querySelector('output').textContent=[...tasks].filter(t=>t.checked).length+' of '+tasks.length+' ready'
 guide.addEventListener('change',progress)
 guide.querySelector('.print-guide').onclick=()=>window.print()
 progress()
}

document.querySelectorAll('.agent-demo').forEach(box=>{
 const choices=box.querySelectorAll('button[data-channel]')
 const original=box.querySelector('.transcript')
 choices.forEach(btn=>btn.onclick=()=>{
  if(box.dataset.mode===btn.dataset.channel)return
  box.dataset.mode=btn.dataset.channel
  choices.forEach(choice=>choice.setAttribute('aria-pressed',String(choice===btn)))
  const sample=original.cloneNode(true)
  if(btn.dataset.channel==='phone'){
   sample.querySelector('small').textContent='Sample call · Flower shop'
   sample.querySelector('.ask').textContent='Could you make a bridal bouquet for this Saturday?'
   sample.querySelector('.reply').textContent='I’m the shop’s AI receptionist. The florist will need to check availability. May I take your name and number for a callback?'
  }
  box.querySelector('.transcript').replaceWith(sample)
 })
})

// Carry the estimate into the editable inquiry, with no submission until the visitor sends it.
const requestBox=$('textarea[name="request_text"]')
if(requestBox && !requestBox.value){
 const params=new URLSearchParams(location.search)
 const term=params.get('term'), care=params.get('care')
 const service=$('select[name="interest"]')
 if(service && service.value===params.get('service') && ['one-page','business','business-plus','online-stores'].includes(service.value) && ['1','3','6','12'].includes(term) && ['yes','no','monthly','annual'].includes(care)){
  const preference='Payment preference: '+(term==='1'?'pay in full':term+' monthly payments')+(care==='annual'?' with annual care paid up front.':care==='no'?' without care.':' with monthly care.')+'\n\n'
  requestBox.value=preference
  service.addEventListener('change',()=>{
   if(requestBox.value.startsWith(preference))requestBox.value=requestBox.value.slice(preference.length)
  },{once:true})
 }
}

const studyView=$('.study-view')
if(studyView && typeof studyView.showModal==='function'){
 const pieces=Array.from(document.querySelectorAll('.study-grid a'))
 const [dismiss,previous,next]=studyView.querySelectorAll('button')
 const photo=studyView.querySelector('img')
 let index=0
 function showPiece(i){
  index=(i+pieces.length)%pieces.length
  const item=pieces[index]
  photo.src=item.href
  photo.alt=item.querySelector('img').alt
  studyView.querySelector('span').textContent=(index+1)+' / '+pieces.length+' · '+item.dataset.piece
 }
 pieces.forEach((item,i)=>item.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  showPiece(i)
  studyView.showModal()
 }))
 previous.onclick=()=>showPiece(index-1)
 next.onclick=()=>showPiece(index+1)
 dismiss.onclick=()=>studyView.close()
 studyView.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')previous.click()
  if(e.key==='ArrowRight')next.click()
 })
 studyView.onclick=e=>{if(e.target===studyView)studyView.close()}
}

// Only contact Cal.com after a visitor asks to see times.
;(()=>{
 const url='https://cal.com/sitescovered/30min'
 const form=document.querySelector('#brief .brief-form')
 const panel=document.createElement('dialog')
 panel.className='sc-booking'
 panel.setAttribute('aria-labelledby','sc-call-title')
 panel.innerHTML=`<button type="button" class="call-close" aria-label="Close calendar" autofocus>×</button>
 <h2 id="sc-call-title">Let’s talk <em>shop.</em></h2>
 <p>30 minutes. Zero pressure. Just a conversation about your business, your ideas and how we can help.</p>
 <a class="line" href="${url}" target="_blank" rel="noopener noreferrer">Open on Cal.com ↗</a>
 <div role="status">Loading available times…</div><div id="sc-times"></div>`
 const status=panel.querySelector('[role=status]')
 let loaded=false, timer
 function fail(){
  clearTimeout(timer)
  status.textContent='Having trouble loading times? Use the Cal.com link above to book directly.'
 }
 function load(){
  if(loaded)return
  loaded=true
  timer=setTimeout(fail,15000)
  const script=document.createElement('script')
  script.src='https://app.cal.com/embed/embed.js'
  script.onerror=fail
  function cal(...args){cal.q.push(args)}
  cal.q=[]
  cal.ns={}
  cal.loaded=true
  window.Cal=cal
  cal('init',{origin:'https://cal.com'})
  cal('on',{action:'linkReady',callback:()=>{clearTimeout(timer);status.textContent=''}})
  cal('on',{action:'linkFailed',callback:fail})
  cal('inline',{elementOrSelector:'#sc-times',calLink:'sitescovered/30min',config:{layout:'month_view',theme:'light'}})
  cal('ui',{theme:'light',cssVarsPerTheme:{light:{'cal-brand':'#674573'}}})
  document.head.append(script)
 }
 let write,book
 function choose(calendar){
  write.setAttribute('aria-pressed',!calendar)
  book.setAttribute('aria-pressed',calendar)
  form.hidden=calendar
  if(calendar){
   if(!panel.open)panel.show()
   load()
  }else if(panel.open)panel.close()
 }
 if(form){
  const bar=document.createElement('div')
  bar.className='call-choice'
  bar.setAttribute('role','group')
  bar.setAttribute('aria-label','How would you like to get in touch?')
  bar.innerHTML='<button type="button" aria-pressed="true">Send an inquiry</button><button type="button" aria-pressed="false">Book a free call</button>'
  ;[write,book]=bar.children
  form.before(bar,panel)
  write.onclick=()=>choose(false)
  book.onclick=()=>choose(true)
  panel.onclose=()=>{if(!panel.open)choose(false)}
 }else document.body.append(panel)
 panel.querySelector('.call-close').onclick=()=>{panel.close();if(form)write.focus()}
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a||a.href!==url||panel.contains(a)||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(form){
   a.closest('dialog')?.close()
   choose(true)
   book.focus({preventScroll:true})
   book.scrollIntoView({block:'start',behavior:'instant'})
  }else{
   panel.showModal()
   load()
  }
 })
})()

;(()=>{
 const demo=$('.build-demo')
 if(!demo)return
 const code=demo.querySelector('.build-code'),preview=demo.querySelector('.build-preview'),button=demo.querySelector('button')
 const rules=[
  ['em','color','#815b86','inherit'],
  ['span','border-radius','50px','0'],
  ['img','transform','rotate(18deg)','none']
 ]
 const steps=[]
 let total=0
 for(const [tag,property,value,initial] of rules){
  const target=preview.querySelector(tag)
  const block=document.createElement('div')
  code.append(block)

  for(const [kind,part] of [['span',tag+' {\n'],['b','  '+property+':\n'],['i','    '+value+';'],['span','\n}']]){
   const node=document.createElement(kind)
   block.append(node)
   steps.push({node,part,offset:total})
   total+=part.length
  }
  steps.push({target,property,value,initial,offset:total-2})
  total+=12
 }
 let tick=0,visible=false,paused=false,timer
 function paint(){
  for(const s of steps){
   if(s.target){
    const next=tick>=s.offset?s.value:s.initial
    if(s.target.style.getPropertyValue(s.property)!==next)s.target.style.setProperty(s.property,next)
   }else{
    const n=Math.max(0,tick-s.offset)
    s.node.textContent=s.part.slice(0,n)
    s.node.classList.toggle('typing',n>0&&n<s.part.length)
   }
  }
 }
 function sync(){
  clearInterval(timer)
  if(still)tick=total
  button.hidden=still
  button.textContent=tick>=total?'Replay demo':paused?'Resume demo':'Pause demo'
  paint()
  if(!visible||document.hidden||paused||tick>=total)return
  timer=setInterval(()=>{tick++;if(tick>=total)sync();else paint()},72)
 }
 button.onclick=()=>{if(tick>=total){tick=0;paused=false}else paused=!paused;sync()}
 document.addEventListener('studio-motion',()=>{if(!still&&tick===total){tick=0;paused=false}sync()})
 document.addEventListener('visibilitychange',sync)
 new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.35;sync()},{threshold:[0,.35]}).observe(demo)
 sync()
})()
