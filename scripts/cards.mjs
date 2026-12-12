// Run with node scripts/cards.mjs. Previews are embedded because GitHub serves
// the SVGs as isolated images. The album links to the full-resolution originals.
import { readFileSync, writeFileSync } from 'node:fs'

const assets = new URL('../assets/', import.meta.url)
const projects = [
  {
    id: 'prompt', name: 'dsh-prompt-optimizer',
    zh: '在输入框里改写提示词，支持一键撤回。',
    en: 'Rewrite prompts with one-click undo.',
    sky: ['#312960','#8372c7','#f6a8ab','#413461'],
    icon: ['......x..','...x..x..','.....xxx.','....x.x..','...x.....','..x....x.','.x.......','x........'],
    delay: 0
  },
  {
    id: 'wallpaper', name: 'we-for-vscode',
    zh: '让桌面上的动态壁纸在 VS Code 里继续播放。',
    en: 'Play live wallpapers in VS Code.',
    sky: ['#442348','#a44566','#ffac79','#4d264b'],
    icon: ['.xxxxxxx.','x.......x','x.....x.x','x..x....x','x.x.x.x.x','xx...x.xx','x.......x','.xxxxxxx.'],
    delay: 1.7
  },
  {
    id: 'offer', name: 'OfferCoach',
    zh: '根据简历和岗位要求模拟面试，逐题复盘。',
    en: 'Practice interviews based on your résumé.',
    sky: ['#995b70','#f2a883','#ffe2a5','#a76056'],
    icon: ['...xxx...','..x...x..','..x...x..','x.x...x.x','x..xxx..x','.x.....x.','..xxxxx..','....x....'],
    delay: 2.6
  },
  {
    id: 'media', name: 'MediaDesk',
    zh: '选题、写口播稿，再把素材导出成剪映草稿。',
    en: 'Turn a video idea into a Jianying draft.',
    sky: ['#364877','#6d9fd2','#edbfca','#3b5377'],
    icon: ['xxxxxxxxx','x.xx.xx.x','xxxxxxxxx','x.......x','x..xx...x','x..xxx..x','x..xx...x','xxxxxxxxx'],
    delay: 3.4
  }
]

function pixels(rows) {
  return rows.map((row,y) => [...row].map((pix,x) =>
    pix === 'x' ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')
}

// Use a fixed star field so regenerating the images produces a stable diff.
function scenery(index) {
  let seed = 31415 + index * 7919
  const next = n => Math.floor((seed = seed * 16807 % 2147483647) * n / 2147483647)
  const stars = []
  for (let i = 0; i < 49; ++i) stars.push(`M${next(205)} ${2+next(25)}h1v1h-1z`)
  const roofs = [], lights = []
  for (let x=0; x<207;) {
    const width = 4+next(7), y = 76+next(20)
    roofs.push(`M${x} 104V${y}h${width}V104zM${x+1} ${y}v-2h2v2z`)
    for (let j=y+2; j<104; j+=3) {
      for (let k=x+1; k<x+width-1; k+=3) {
        if (next(3) === 0) lights.push(`M${k} ${j}h1v1h-1z`)
      }
    }
    x += width + 1
  }
  return `<g transform="scale(2)" clip-path="url(#sky)">
      <path fill="#fff2d6" opacity=".58" d="${stars.join('')}"/>
      <g fill="#fff6dc">
        <path class="glint" d="M37 4h1v5h-1zM35 6h5v1h-5z"/>
        <path class="glint late" d="M186 3h1v5h-1zM184 5h5v1h-5z"/>
        <path opacity=".3" d="M128 7h9V6h11v1h5v1h-25zM0 51h5v-1h12v4H0zM196 61h4v-1h4v-1h5v4h-13z"/>
      </g>
      <g class="meteor"><path fill="#fffadd" d="M0 5h2V4h2V3h2V2h2v1H6v1H4v1H2v1H0z"/><path fill="#ffe1bb" opacity=".45" d="M8 2V1h2V0h2v1h-2v1z"/></g>
      <path fill="var(--roofs)" opacity=".9" d="${roofs.join('')}"/>
      <path fill="#ffe2ae" opacity=".9" d="${lights.join('')}"/>
    </g>`
}

function render(project, i, lang) {
  const { id, name, sky, icon, delay } = project
  const image = readFileSync(new URL(`work/preview/${id}.webp`, assets)).toString('base64')
  const description = project[lang]
  return `<svg id="still" xmlns="http://www.w3.org/2000/svg" width="424" height="298" viewBox="-5 0 424 298">
  <title>${name} · ${description}</title>
  <style>
    :root {--fg:#20212c;--bg:#fff;--dim:#535a6b;--line:#d8dbe4;--roofs:${sky[3]};--accent:${sky[3]}}
    @media(prefers-color-scheme:dark){
      :root {--fg:#f5f3fd;--bg:#161b24;--dim:#bfc6d6;--line:#363c4b;--accent:${sky[2]}}
    }
    text {font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,"PingFang SC","Microsoft YaHei",sans-serif}
    .meteor {opacity:0}
    @media(prefers-reduced-motion:no-preference) {
      .glint {animation:pulse 4s ${-delay}s ease-in-out infinite}
      .late {animation-delay:${-(delay+2)}s}
      .meteor {animation:fall 14s ${-delay*3}s steps(20) infinite}
    }
    @keyframes pulse {0%,100% {opacity:.22} 42% {opacity:1}}
    @keyframes fall {
      0%,85% {transform:translate(92px,-5px);opacity:0}
      88% {opacity:1}
      94%,100% {transform:translate(64px,10px);opacity:0}
    }
    @media(max-width:340px) {
      .name {font-size:21px}
      .description {font-size:17px}
    }
    :target * {animation:none!important}
  </style>
  <defs>
    <linearGradient id="horizon" x2="0" y2="1">
      <stop stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/>
    </linearGradient>
    <clipPath id="card"><rect x=".5" y=".5" width="413" height="287" rx="11"/></clipPath>
    <clipPath id="sky"><rect width="207" height="104"/></clipPath>
    <clipPath id="frame"><rect x="18" y="23" width="378" height="197" rx="5"/></clipPath>
  </defs>
  <g clip-path="url(#card)">
    <rect width="414" height="288" fill="var(--bg)"/>
    <rect width="414" height="208" fill="url(#horizon)"/>
    ${scenery(i)}
    <rect x="16" y="22" width="382" height="196" rx="7" fill="#14122b" opacity=".25"/>
    <image x="18" y="23" width="378" height="185" clip-path="url(#frame)" preserveAspectRatio="xMidYMin slice" href="data:image/webp;base64,${image}"/>
    <rect x="17.5" y="22.5" width="379" height="195" rx="5.5" fill="none" stroke="#fff" stroke-opacity=".35"/>
    <rect y="208" width="414" height="80" fill="var(--bg)"/>
    <path transform="translate(18 227) scale(2)" d="${pixels(icon)}" fill="var(--accent)"/>
    <text class="name" x="47" y="241" font-size="18" font-weight="650" fill="var(--fg)">${name}</text>
    <path d="M383 241l11-11m-10 0h10v10" fill="none" stroke="var(--dim)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    <text class="description" x="18" y="268" font-size="15" fill="var(--dim)">${description}</text>
  </g>
  <rect x=".5" y=".5" width="413" height="287" rx="11" stroke="var(--line)" fill="none"/>
</svg>\n`
}

for (const [i,project] of projects.entries()) {
  for (const lang of ['zh','en']) {
    writeFileSync(new URL(`cards/${project.id}-${lang}.svg`,assets),render(project,i,lang))
  }
}
