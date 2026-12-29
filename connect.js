window.sophieEndpoint='/api/sophie'
;(()=>{
 const form=document.querySelector('form[action="/api/inquiry"]')
 if(!form)return
 const service=new URLSearchParams(location.search).get('service')
 if([...form.elements.interest.options].some(o=>o.value===service))form.elements.interest.value=service
 const {interest,request_text:details}=form.elements
 const placeholder=details.placeholder
 const prefix='Direct mail marketing — '
 function updateBrief(){
  const mail=interest.value==='direct-mail'
  details.placeholder=mail?'Which area, offer and target date? Include a rough quantity or budget if you know it.':placeholder
  details.maxLength=mail?2500-prefix.length:2500
  details.setCustomValidity(details.value.length>details.maxLength?'Please shorten your message to '+details.maxLength+' characters.':'')
 }
 interest.addEventListener('change',updateBrief)
 details.addEventListener('input',updateBrief)
 updateBrief()
 // Keep the deployed Worker's existing service allowlist. Label the inbox message explicitly.
 form.addEventListener('formdata',({formData})=>{
  if(formData.get('interest')==='direct-mail'){
   formData.set('interest','custom-help')
   formData.set('request_text',prefix+details.value.trim())
  }
 })
 const status=document.createElement('p')
 status.className='wide'
 status.setAttribute('role','status')
 form.append(status)
 form.addEventListener('submit',async e=>{
  e.preventDefault()
  const button=form.querySelector('button[type=submit]')
  if(button.disabled)return
  button.disabled=true
  status.textContent='Sending your inquiry…'
  try{
   const res=await fetch(form.action,{method:'POST',body:new URLSearchParams(new FormData(form)),signal:AbortSignal.timeout(15000)})
   if(!res.ok||!(await res.json()).received)throw Error()
   form.reset()
   form.replaceChildren(status)
   status.textContent='Thank you! Your inquiry is in our project inbox. We’ll reply by email.'
   status.tabIndex=-1
   status.focus()
  }catch{
   button.disabled=false
   status.textContent='We couldn’t confirm delivery. Your details are still here. Please try again or email hello@sitescovered.com.'
  }
 })
})()
