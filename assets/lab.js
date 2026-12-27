/* HEAr Lab. The two languages use parallel static pages. No framework or server. */
(() => {
  'use strict'
  const $ = s => document.querySelector(s)
  const all = s => [...document.querySelectorAll(s)]
  const zh = document.documentElement.lang.startsWith('zh')
  const t = (en, cn) => zh ? cn : en
  const page = document.body.dataset.page
  const state = new URLSearchParams(location.search)
  const language = $('.lang-option:not([aria-current])')
  const alternate = language.getAttribute('href')
  const switchLink = () => {
    const q = state.toString()
    language.setAttribute('href', alternate + (q ? '?' + q : '') + location.hash)
  }
  const remember = (key, value, defaultValue='') => {
    if (String(value) !== String(defaultValue)) state.set(key, value)
    else state.delete(key)
    switchLink()
  }
  const redirectOldLink = () => {
    if (page === 'index' && /^#(research|people|join|contact|publications)$/.test(location.hash)) {
      location.replace(location.hash.slice(1) + '.html')
    }
  }
  redirectOldLink()
  window.addEventListener('hashchange', () => { redirectOldLink(); switchLink() })
  switchLink()
  $('.lang-option[aria-current]').addEventListener('click', e => e.preventDefault())

  if (page === 'index') {
    all('.demo input').forEach(radio => {
      if (radio.value === state.get('step')) radio.checked = true
      radio.addEventListener('change', () => remember('step',radio.value,'point'))
    })
  }

  if (page === 'publications') {
    const articles = all('.paper')
    // Local file tabs cannot treat sibling .bib files as same-origin downloads.
    if (location.protocol === 'file:') {
      const fileUrl = bib => 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(bib)
      const refs = articles.map(paper => {
        const entry = paper.querySelector('.citation').content.textContent
        paper.querySelector('a[download]').href = fileUrl(entry)
        return entry
      })
      $('.counter a[download]').href = fileUrl(refs.join('\n'))
    }
  }

  if (page === 'research') {
    // Two rigid links. Solve the elbow position from the slider's wrist target.
    const travel = $('#travel')
    if (state.has('move')) travel.value = state.get('move')
    function draw(){
      const u = travel.valueAsNumber / 100
      const x = 179 + u * 190, y = 199 - 78 * Math.sin(Math.PI*u)
      const dx=x-507, dy=y-264, d=Math.hypot(dx,dy)
      const a=(183*183-177*177+d*d)/(2*d), h=Math.sqrt(Math.max(0,183*183-a*a))
      const X=507+(a*dx-h*dy)/d, Y=264+(a*dy+h*dx)/d
      const move=(id,x,y,rot=0,k=1)=>$(id).setAttribute('transform',`translate(${x} ${y}) rotate(${rot}) scale(${k})`)
      const angle=(dx,dy)=>Math.atan2(dy,dx)*180/Math.PI
      move('#upper-arm',507,264,angle(X-507,Y-264))
      move('#forearm',X,Y,angle(x-X,y-Y))
      move('#elbow',X,Y)
      move('#wrist',x,y,0,25/33)
      move('#parallel-gripper',x,y)
      move('#block',x,y+98)
      all('#cobot-base path').slice(-2).forEach(p=>p.setAttribute('d',`M525 262C569 197 ${X+44} ${Y+8} ${X+23} ${Y-10}`))
      remember('move',travel.value,42)
    }
    travel.addEventListener('input',draw)
    draw()

    const replies=all('[data-reply]')
    function respond(i){
      replies.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      $('#response').textContent=replies[i].dataset.reply
      remember('reply',i,1)
    }
    replies.forEach((b,i)=>b.addEventListener('click',()=>respond(i)))
    respond(state.get('reply')==='0'?0:1)

    const pathSwitch = $('#path-view')
    function showPath(){
      $('#trajectory').style.visibility=pathSwitch.checked?'visible':'hidden'
      remember('path',pathSwitch.checked?'on':'off','on')
    }
    pathSwitch.checked=state.get('path')!=='off'
    pathSwitch.addEventListener('change',showPath)
    showPath()
    const options=all('[data-object]')
    const undo=$('#unpoint')
    let pick=state.get('target')
    function pointAt(id){
      const selected=options.some(b=>b.dataset.object===id)?id:''
      options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.object===selected)))
      $('#answer').textContent=selected?t('You mean block '+selected+', right?','你指的是方块 '+selected+'，对吗？'):t('Which block do you mean, A or B?','你指的是 A 还是 B？')
      undo.disabled=!selected
      remember('target',selected)
    }
    options.forEach(b=>b.addEventListener('click',()=>pointAt(b.dataset.object)))
    undo.addEventListener('click',()=>pointAt(''))
    pointAt(pick)
  }


  if (page === 'contact') {
    const button=$('.copy')
    const status=$('#copy-status')
    let timer
    button.hidden=false
    button.addEventListener('click',async()=>{
      clearTimeout(timer)
      let copied=false
      try{
        await navigator.clipboard.writeText(button.dataset.copy)
        copied=true
      }catch{
        const range=document.createRange()
        range.selectNodeContents($('.bigmail a'))
        const selection=window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        try {copied=document.execCommand('copy')} catch{}
        if(copied) selection.removeAllRanges()
      }
      status.textContent=copied?t('Copied','已复制'):t('Address selected. Use Copy.','已选中邮箱，请复制。')
      timer=setTimeout(()=>{status.textContent=''},3000)
    })
  }
})()

