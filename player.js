'use strict'
const $ = (selector, parent = document) => parent.querySelector(selector)
const params = new URLSearchParams(location.search)
let lang = params.get('lang') === 'zh' ? 1 : 0
const pair = ([en, zh]) => `<span class="en">${en}</span><span class="zh">${zh}</span>`
const text = (en, zh) => pair([en, zh])
const icons = {
  play: '<path d="M7 4.8 19 12 7 19.2Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  freeze: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3.5"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15"/>',
  expand: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/>',
  close: '<path d="M8 4v4H4m12-4v4h4M4 16h4v4m8 0v-4h4"/>',
}
const icon = name => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[name]}</svg>`
const methods = [['Original planner', '原规划器'], ['CatBoost', 'CatBoost'], ['TabPlan', 'TabPlan']]
const pills = [['Original', '原规划器'], ['CatBoost', 'CatBoost'], ['TabPlan', 'TabPlan']]
const players = []
let active = null
let enlarged = null

function label(node, en, zh) {
  const value = [en, zh][lang]
  node.setAttribute('aria-label', value)
  node.title = value
}

function setLanguage() {
  document.documentElement.lang = lang ? 'zh-CN' : 'en'
  const btn = $('#locale')
  btn.textContent = lang ? 'English' : '中文'
  btn.lang = lang ? 'en' : 'zh-CN'
  label(btn, 'Switch to Chinese', '切换到英文')
  $('#filters').setAttribute('aria-label', lang ? '按城市筛选' : 'Filter by city')
  $('#city').setAttribute('aria-label', lang ? '按城市筛选' : 'Filter by city')
  for (const option of $('#city').options) option.textContent = cities[option.value][lang]
  $('.nav nav').setAttribute('aria-label', lang ? '页面导航' : 'Sections')
  players.forEach(p => p.labels())
}

$('#locale').onclick = () => {
  lang = 1 - lang
  setLanguage()
  const url = new URL(location.href)
  if (lang) url.searchParams.set('lang', 'zh')
  else url.searchParams.delete('lang')
  if (location.protocol !== 'file:') history.replaceState(null, '', url)
}
for (const key in cities) {
  $('#city').add(new Option(cities[key][lang], key))
  const b = document.createElement('button')
  b.type = 'button'
  b.innerHTML = pair(cities[key])
  b.setAttribute('aria-pressed', key === 'all')
  b.onclick = () => {
    $('#city').value = key
    for (const x of $('#filters').children) x.setAttribute('aria-pressed', x === b)
    for (const p of players) {
      p.node.hidden = key !== 'all' && p.scene.city !== key
      if (p.node.hidden) p.video.pause()
    }
  }
  $('#filters').append(b)
}
$('#city').onchange = () => $('#filters').children[$('#city').selectedIndex].click()

function createPlayer(scene, index) {
  const node = document.createElement('article')
  node.className = 'scene'
  node.id = scene.id
  node.setAttribute('aria-labelledby', scene.id + '-title')
  const asset = 'media/' + scene.id
  const cols = methods.map((method, i) => `
    <div class="method col-${i}">
      <span><i class="swatch"></i>${pair(method)}</span>
      <span class="score"><span class="score-label">${text('Score', '分数')}</span> ${scene.scores[i]}</span>
    </div>`).join('')
  const maps = methods.map((_, i) => `
    <div class="layer col-${i}">
      <span class="plan" style="background-image:url('${asset}-plan.png')"></span>
      <span class="mobile-score">${text('Score', '分数')} ${scene.scores[i]}</span>
      <span class="distance">${scene.lengths[i]} m</span>
    </div>`).join('')
  const tabs = pills.map((p, i) => `<button type="button" class="col-${i}" aria-pressed="${i === 2}"><i class="swatch"></i>${pair(p)}</button>`).join('')

  node.innerHTML = `
    <div class="scene-title">
      <div class="scene-name"><span class="idx">${String(index + 1).padStart(2, '0')}</span>
        <h3 id="${scene.id}-title">${pair(scene.title)}</h3>
      </div>
      <div class="context">${pair(cities[scene.city])}<span class="divider">/</span>${scene.planner}</div>
    </div>
    <div class="viewer">
      <div class="mobile-tabs" role="group">${tabs}</div>
      <div class="viewport">
        <div class="method-grid">${cols}</div>
        <div class="camera">
          <video playsinline muted loop preload="none" width="2304" height="432"
            src="${asset}.mp4" poster="${asset}.webp" aria-describedby="${scene.id}-caption"></video>
          <div class="overlay">${maps}</div>
        </div>
      </div>
      <div class="controls">
        <button type="button" class="play">${icon('play')}</button>
        <span class="phase"></span>
        <div class="rail"><input type="range" class="seek" min="0" max="7" step="0.05" value="2.5"></div>
        <button type="button" class="frame">${icon('freeze')}<span>${text('Decision frame', '决策帧')}</span></button>
        <button type="button" class="maps" aria-pressed="true">${icon('map')}<span>${text('Top view', '俯视图')}</span></button>
        <button type="button" class="expand">${icon('expand')}</button>
      </div>
      <div class="error" role="status" hidden>${text('Playback paused.', '播放中断。')} <a href="${asset}.mp4">${text('Open MP4', '打开 MP4')}</a></div>
    </div>
    <p class="caption" id="${scene.id}-caption">${pair(scene.caption)}</p>`
  $('#scene-list').append(node)
  const find = s => $(s, node)
  const video = find('video')
  video.muted = true
  const screen = find('.viewer')
  const play = find('.play')
  const rail = find('.seek')
  const phase = find('.phase')
  const overhead = find('.maps')
  const expand = find('.expand')
  const tabsEl = find('.mobile-tabs')
  let initial = true
  let pending = null
  let raf
  function displayTime() {
    const n = initial ? 2.5 : (pending ?? video.currentTime)
    rail.value = n
    rail.style.setProperty('--progress', (n / 7 * 100) + '%')
    const relative = n < 2.5 ? n - 2.5 : (n < 5 ? 0 : n - 4.9)
    const timeText = (relative < 0 ? '−' : '+') + Math.abs(relative).toFixed(1) + ' s'
    phase.textContent = relative ? timeText : (lang ? '决策时刻' : 'Decision')
    phase.classList.toggle('at-zero', relative === 0)
    rail.setAttribute('aria-valuetext', phase.textContent)
  }
  function animate() {
    displayTime()
    if (!video.paused) raf = requestAnimationFrame(animate)
  }
  function labels() {
    label(video, scene.title[0] + ' • ' + cities[scene.city][0], scene.title[1] + ' • ' + cities[scene.city][1])
    label(tabsEl, 'Choose a method', '切换对比方法')
    label(rail, 'Seek through the shared camera recording', '拖动三列共用的录像进度')
    label(find('.frame'), 'Pause at the decision frame', '暂停在决策帧')
    label(overhead, 'Toggle overhead paths', '显示或隐藏俯视轨迹')
    label(play, video.paused ? 'Play comparison' : 'Pause comparison', video.paused ? '播放对比' : '暂停对比')
    const isExpanded = screen.classList.contains('enlarged')
    label(expand, isExpanded ? 'Close enlarged view' : 'Enlarge comparison', isExpanded ? '收起' : '放大对比')
    displayTime()
  }
  function hideError() { find('.error').hidden = true }
  function showError() { find('.error').hidden = false }
  function togglePlay() {
    if (!video.paused) { video.pause(); return }
    if (active && active !== video) active.pause()
    active = video
    initial = false
    if (video.error) video.load()
    hideError()
    video.play().catch(err => { if (err.name !== 'AbortError') showError() })
  }
  play.onclick = togglePlay
  find('.camera').onclick = togglePlay
  video.onplay = () => {
    play.innerHTML = icon('pause')
    labels()
    cancelAnimationFrame(raf)
    animate()
  }
  video.onpause = () => {
    play.innerHTML = icon('play')
    cancelAnimationFrame(raf)
    labels()
  }
  video.onloadeddata = hideError
  video.onloadedmetadata = () => {
    if (pending === null) return
    video.currentTime = pending
    pending = null
  }
  video.onerror = showError
  video.onseeked = displayTime
  function goTo(n) {
    video.pause()
    initial = false
    if (video.readyState === 0) {
      pending = n
      if (video.preload !== 'auto') {
        video.preload = 'auto'
        video.load()
      }
    } else {
      video.currentTime = n
    }
    displayTime()
  }
  rail.oninput = () => goTo(Math.min(6.99, +rail.value))
  find('.frame').onclick = () => goTo(2.5)
  overhead.onclick = () => {
    const hide = screen.classList.toggle('hide-plan')
    overhead.setAttribute('aria-pressed', !hide)
  }
  Array.from(tabsEl.children).forEach((tab, i) => {
    tab.onclick = () => {
      for (const b of tabsEl.children) b.setAttribute('aria-pressed', tab === b)
      screen.style.setProperty('--panel', i)
    }
  })
  expand.onclick = () => {
    const show = screen.classList.toggle('enlarged')
    document.body.classList.toggle('with-overlay', show)
    expand.innerHTML = icon(show ? 'close' : 'expand')
    enlarged = show ? screen : null
    if (show) {
      screen.setAttribute('role', 'dialog')
      screen.setAttribute('aria-modal', 'true')
      screen.setAttribute('aria-labelledby', scene.id + '-title')
    } else {
      screen.removeAttribute('role')
      screen.removeAttribute('aria-modal')
      screen.removeAttribute('aria-labelledby')
    }
    expand.focus({preventScroll:true})
    labels()
  }
  players.push({video, node, scene, labels})
}
scenes.forEach(createPlayer)
setLanguage()
document.addEventListener('keydown', e => {
  if (!enlarged) return
  if (e.key === 'Escape') $('.expand', enlarged).click()
  if (e.key !== 'Tab') return
  const controls = Array.from(enlarged.querySelectorAll('button, input, a')).filter(b => b.offsetWidth)
  const first = controls[0], last = controls[controls.length - 1]
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
  if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && active) active.pause()
})
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (!entry.isIntersecting && !enlarged) entry.target.pause()
  })
  players.forEach(p => observer.observe(p.video))
}
if (scenes.some(s => '#' + s.id === location.hash)) $(location.hash).scrollIntoView()

