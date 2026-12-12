import { readFileSync, writeFileSync } from 'node:fs'

// The profile image proxy cannot load resources from inside an SVG.
// Package each original screenshot with the frame, with a stacked layout for phones.
const assets = new URL('../assets/', import.meta.url)
const projects = [
  {
    name: 'dsh-prompt-optimizer', file: 'prompt.png', category: 'AI PLUGIN',
    tools: 'DeepSeek Harness   /   TypeScript   /   SSE',
    flow: [['draft','Draft'], ['scan','Analyze'], ['wand','Rewrite']]
  },
  {
    name: 'we-for-vscode', file: 'wallpaper.jpg', category: 'EDITOR EXTENSION',
    tools: 'VS Code API   /   JavaScript   /   WebGL',
    flow: [['folder','Library'], ['layers','Render'], ['code','Editor']]
  },
  {
    name: 'OfferCoach', file: 'offer.png', category: 'INTERVIEW PRACTICE',
    tools: 'Vue 3   /   Spring Boot   /   PostgreSQL',
    flow: [['profile','Résumé'], ['chat','Interview'], ['plot','Feedback']]
  },
  {
    name: 'MediaDesk', file: 'media.png', category: 'DESKTOP APP',
    tools: 'Electron   /   React   /   TypeScript   /   SQLite',
    flow: [['bulb','Idea'], ['draft','Script'], ['film','Export']]
  }
]

const symbols = {
  draft: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5',
  scan: 'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M4 12h16',
  wand: 'm3 18 12-12 3 3L6 21ZM12 9l3 3M6 3v5M3.5 5.5h5M18 15v6m-3-3h6M20 2v2m-1-1h2',
  folder: 'M2 18V6q0-2 2-2h6l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM3 10h18',
  layers: 'm2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  code: 'm7 7-5 5 5 5M17 7l5 5-5 5M14 3l-4 18',
  profile: 'M4 3h16v18H4ZM9 9a3 3 0 1 1 6 0 3 3 0 1 1-6 0ZM7 17q5-6 10 0',
  chat: 'M3 6q0-2 2-2h14q2 0 2 2v9q0 2-2 2h-9l-6 4v-4H3ZM8 10h.1M12 10h.1M16 10h.1',
  plot: 'M3 3v18h18M8 16v-6M13 16V5M18 16v-3',
  bulb: 'M9 18v-2a7 7 0 1 1 6 0v2ZM10 21h4M12 18v-6m-2-2 2 2 2-2',
  film: 'M2 4h20v16H2ZM7 4v16m10-16v16M2 9h5m-5 6h5M17 9h5m-5 6h5'
}

export const styles = `
  :root {
    --paper:#f6f5f0; --ink:#191d25; --blue:#204ed8; --muted:#515963;
    --line:#d0d4da; --face:#fff; --stage:#e3e8f3; --mark:#8096bc;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --paper:#10151e; --ink:#f3f4ee; --blue:#a9c0ff; --muted:#bec9d9;
      --line:#354154; --face:#1d2736; --stage:#1a2231; --mark:#7389af;
    }
  }
  text{font-family:Inter,"Segoe UI",Arial,sans-serif;fill:var(--ink)}
  .mono{font-family:"SFMono-Regular",Consolas,"Liberation Mono",monospace}
  .muted{fill:var(--muted)}
  .accent{fill:var(--blue)}
`

function panel(p, i, compact) {
  const w = compact ? 480 : 960, h = compact ? 402 : 302
  const right = i%2 === 1
  const textX = compact ? 21 : (right ? 34 : 514)
  const stageX = compact ? 0 : (right ? 480 : 0)
  const stageY = compact ? 112 : 0
  const stageH = h - stageY
  const shot = readFileSync(new URL('work/'+p.file,assets)).toString('base64')
  const mime = p.file.endsWith('jpg') ? 'jpeg' : 'png'
  const pipeline = p.flow.map(([symbol,label],j) => `
    <g transform="translate(${j*143} 0)">
      <circle cx="23" cy="23" r="22.5" fill="var(--face)" stroke="var(--line)"/>
      <path transform="translate(11 11)" d="${symbols[symbol]}" fill="none" stroke="var(--blue)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      ${j < 2 ? '<path d="M57 23h72" stroke="var(--mark)" stroke-dasharray="3 4"/><path d="m125 19 4 4-4 4" stroke="var(--blue)" fill="none"/>' : ''}
      <text x="23" y="73" font-size="17" text-anchor="middle">${label}</text>
    </g>`).join('')
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <title>${p.name} · ${p.tools}</title>
  <style>${styles}</style>
  <defs>
    <clipPath id="frame"><rect width="${w}" height="${h}" rx="16"/></clipPath>
    <clipPath id="screen"><rect width="404" height="260" rx="6"/></clipPath>
    <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="7" cy="7" r="1.05" fill="var(--mark)" opacity=".45"/>
    </pattern>
    <filter id="shadow" x="-15%" y="-40%" width="130%" height="190%">
      <feGaussianBlur stdDeviation="9"/>
    </filter>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${w}" height="${h}" fill="var(--paper)"/>
    <g transform="translate(${stageX} ${stageY})">
      <rect width="480" height="${stageH}" fill="var(--stage)"/>
      <rect width="480" height="${stageH}" fill="url(#dots)"/>
      <path d="M17 29V17h12m422 0h12v12M17 ${stageH-29}v12h12m422 0h12v-12" stroke="var(--mark)" stroke-width="1.5" fill="none"/>
      <g transform="translate(38 ${(stageH-260)/2})">
        <rect x="6" y="21" width="392" height="239" rx="8" fill="#0e1834" opacity=".32" filter="url(#shadow)"/>
        <image width="404" height="260" preserveAspectRatio="xMidYMid slice" clip-path="url(#screen)" href="data:image/${mime};base64,${shot}"/>
        <rect x=".5" y=".5" width="403" height="259" rx="6" stroke="#191d25" stroke-opacity=".14" fill="none"/>
      </g>
    </g>
    <g transform="translate(${textX} ${compact?0:15})">
      <text class="mono accent" font-size="${compact?16:15}" letter-spacing="1" y="${compact?28:37}">FIG. 0${i+1}  /  ${p.category}</text>
      <path transform="translate(${compact?413:384} ${compact?13:20})" d="M1 18 18 1M2 1h16v16" stroke="var(--blue)" stroke-width="2.35" fill="none"/>
      <text font-size="${i===0?32:36}" font-weight="700" letter-spacing="-1.3" y="${compact?66:93}">${p.name}</text>
      <text class="muted" xml:space="preserve" font-size="${compact?17:16}" y="${compact?94:128}">${p.tools}</text>
      ${compact ? '' : `<g transform="translate(33 168)">${pipeline}</g>`}
    </g>
  </g>
  <rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="16" fill="none" stroke="var(--line)"/>
</svg>
`
}

for (const [i,p] of projects.entries()) {
  for (const compact of [false,true]) {
    const name = p.file.split('.')[0] + (compact ? '-small' : '')
    writeFileSync(new URL('work/'+name+'.svg', assets), panel(p,i,compact))
  }
}
