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
  filmLabels()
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
// Film controls share the active player with the six camera comparisons.
const movie = $('#research-film')
const premiere = $('.start-film')
const filmShell = $('.movie')
const bar = $('.filmbar')
const roll = $('.roll')
const scrub = $('.scrub')
const volumeSwitch = $('.sound')
const largeScreen = $('.full')
const captionLine = $('.legible')
const filmCaptions = [[0.35, 3.28, "Watch the arrow in the left lane."], [3.43, 7.79, "The planner’s first choice, in red, veers to the right."], [7.99, 12.14, "Yet the left turn is already among the alternatives."], [12.34, 16.57, "Can we change that choice without retraining the planner?"], [17.17, 19.44, "That’s the idea behind TabPlan."], [19.57, 22.34, "A frozen tabular foundation model"], [22.35, 26.35, "reads a small table of driving examples from other cities."], [26.52, 30.64, "It estimates what we might gain or lose by switching paths,"], [30.77, 34.68, "including how that choice affects the next decision."], [35.12, 37.21, "The tabular model needs"], [37.22, 39.78, "no driving-specific pre-training."], [39.97, 43.19, "A new planner needs no fine-tuning."], [43.3, 46.81, "At deployment, there are no gradient updates."], [47.18, 50.85, "We tested 18 planners across three families."], [50.98, 54.93, "End-to-end models turn sensor data into driving paths."], [55.09, 57.49, "Vision-language-action models"], [57.5, 60.08, "combine visual information with language."], [60.19, 63.0, "World-action models anticipate"], [63.01, 65.62, "how the scene might change as the car moves."], [66.14, 69.51, "The coloured lines show four-second plans."], [69.54, 72.97, "In Singapore, TabPlan switches to the left lane."], [73.12, 77.24, "At another junction, the original plan already turns left,"], [77.32, 79.48, "so TabPlan keeps it."], [80.12, 83.07, "In Las Vegas, traffic slows."], [83.12, 86.67, "The shorter plan leaves more room ahead."], [87.1, 91.31, "In Pittsburgh, the two shorter paths end before the turn."], [91.34, 93.87, "TabPlan follows the curve."], [94.06, 96.03, "At this crossing in Boston,"], [96.04, 99.61, "its endpoint is closer to where the car actually went."], [101.06, 103.83, "On this bend, the planned distance falls"], [103.84, 107.82, "from 34.3 to 20.9 metres."], [108.14, 111.82, "Across four cities, all 18 planners improved."], [112.0, 115.91, "The average gain was 5.06 points."], [116.09, 118.63, "In a separate test with six planners,"], [118.69, 122.06, "TabPlan scored slightly higher than CatBoost"], [122.12, 124.88, "with just a quarter as many examples."], [125.1, 128.38, "The score rose even when we held out"], [128.39, 131.87, "both the city and the planner family."], [132.2, 134.92, "In 26 closed-loop scenarios,"], [134.93, 137.25, "a simpler version raised the mean score"], [137.26, 140.76, "by 7.35 points."]]
const timeMark = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
icons.audible = '<path d="M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>'
icons.silent = '<path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6"/>'
function controlLabels() {
  roll.innerHTML = icon(movie.paused ? 'play' : 'pause')
  label(roll, movie.paused ? 'Play film' : 'Pause film', movie.paused ? '继续播放短片' : '暂停短片')
  label(scrub, 'Seek in film', '调整短片进度')
  volumeSwitch.innerHTML = icon(movie.muted ? 'silent' : 'audible')
  label(volumeSwitch, movie.muted ? 'Unmute' : 'Mute', movie.muted ? '开启声音' : '静音')
  largeScreen.innerHTML = icon(document.fullscreenElement ? 'close' : 'expand')
  label(largeScreen, document.fullscreenElement ? 'Exit full screen' : 'Full screen', document.fullscreenElement ? '退出全屏' : '全屏播放')
}
function clockDisplay() {
  const t = movie.currentTime
  $('.elapsed').textContent = timeMark(t)
  scrub.value = t
  scrub.setAttribute('aria-valuetext',timeMark(t)+' / 2:26')
  const cue = filmCaptions.find(([a,b])=>t>=a && t<b)
  captionLine.hidden = t >= 141 || premiere.hidden === false
  if (captionLine.textContent !== (cue?.[2] || '')) captionLine.textContent = cue?.[2] || ''
}
roll.onclick = () => movie.paused ? playFilm(movie.ended ? 0 : movie.currentTime) : movie.pause()
movie.onclick = () => roll.click()
movie.onpause = controlLabels
scrub.oninput = () => { movie.currentTime = Number(scrub.value); clockDisplay() }
volumeSwitch.onclick = () => { movie.muted = !movie.muted }
movie.onvolumechange = controlLabels
largeScreen.hidden = !document.fullscreenEnabled && !movie.webkitEnterFullscreen
largeScreen.onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen()
  else if (document.fullscreenEnabled) filmShell.requestFullscreen()
  else if (movie.webkitEnterFullscreen) movie.webkitEnterFullscreen()
}
document.addEventListener('fullscreenchange', controlLabels)
movie.onseeked = clockDisplay
const chapters = [...document.querySelectorAll('.chapters button')]
const points = [...document.querySelectorAll('.plot button')]
movie.controls = false
premiere.hidden = false
function playFilm(time) {
  if (active && active !== movie) active.pause()
  active = movie
  premiere.hidden = true
  bar.hidden = false
  if (movie.error) movie.load()
  movie.currentTime = time
  movie.play().catch(error => {
    if (error.name !== 'AbortError') $('.movie-error').hidden = false
  })
}
premiere.onclick = () => {playFilm(0); roll.focus({preventScroll:true})}
movie.onplay = () => {
  controlLabels()
  clockDisplay()
  if (active && active !== movie) active.pause()
  active = movie
  $('.movie-error').hidden = true
}
movie.onended = () => {
  clockDisplay()
  controlLabels()
  label(roll, 'Replay film', '重播短片')
}
movie.onerror = () => { $('.movie-error').hidden = false }
movie.ontimeupdate = () => {
  clockDisplay()
  for (const [i,btn] of chapters.entries()) {
    const end = Number(chapters[i+1]?.dataset.at || 141)
    if (movie.currentTime >= Number(btn.dataset.at) && movie.currentTime < end) btn.setAttribute('aria-current','true')
    else btn.removeAttribute('aria-current')
  }
}
for (const btn of chapters) btn.onclick = () => {
  const bounds = movie.getBoundingClientRect()
  if (bounds.top < 0 || bounds.bottom > innerHeight) movie.scrollIntoView({block:'center',behavior:'instant'})
  playFilm(Number(btn.dataset.at))
}

const cohorts = [...document.querySelectorAll('.cohorts button')]
for (const b of cohorts) b.onclick = () => {
  for (const item of cohorts) item.setAttribute('aria-pressed',String(item===b))
  for (const item of document.querySelectorAll('[data-study]')) item.hidden = item.dataset.study !== b.dataset.group
  const budget = b.dataset.group === '5' ? '64' : '128'
  showBudget(points.find(p=>!p.parentElement.hidden && p.dataset.n===budget))
}
function showBudget(btn) {
  for (const x of points) x.setAttribute('aria-pressed', String(x===btn))
  $('#tab-score').textContent = btn.dataset.tab
  $('#cb-score').textContent = btn.dataset.cb
  $('#selected-n').textContent = btn.dataset.n
}
for (const btn of points) {
  btn.onclick = () => showBudget(btn)
  btn.onkeydown = evt => {
    const k = evt.key
    if (k !== 'ArrowRight' && k !== 'ArrowLeft') return
    evt.preventDefault()
    const activePoints = points.filter(p=>!p.parentElement.hidden)
    const i=activePoints.indexOf(btn)
    const next = activePoints[Math.max(0,Math.min(activePoints.length-1,i+(k==='ArrowRight'?1:-1)))]
    next.focus({preventScroll:true})
    showBudget(next)
  }
}
function filmLabels() {
  controlLabels()
  label(movie, 'TabPlan research film with English narration and captions', 'TabPlan 研究短片，英语旁白与英文字幕')
  $('.chapters').setAttribute('aria-label', lang ? '短片章节' : 'Film chapters')
  $('.cohorts').setAttribute('aria-label',lang?'规划器分组':'Planner group')
  for (const btn of points) {
    const {n,tab,cb} = btn.dataset
    label(btn,n+' scenes, TabPlan '+tab+', CatBoost '+cb,n+' 个场景，TabPlan '+tab+'，CatBoost '+cb)
  }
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
  observer.observe(movie)
}
if (scenes.some(s => '#' + s.id === location.hash)) $(location.hash).scrollIntoView()
