import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// Actions uses the profile repository's GITHUB_TOKEN. No personal access token is needed.
const query = `query {
  user(login:"Y1X1n") {
    contributionsCollection {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
  upstream:search(query:"is:pr is:merged is:public author:Y1X1n -user:Y1X1n",type:ISSUE) { issueCount }
}`

export function collect() {
  const api = (...args) => JSON.parse(execFileSync('gh', ['api', ...args], {encoding:'utf8', maxBuffer: 16*1024*1024}))
  const {data, errors} = api('graphql', '-f', 'query=' + query)
  if (errors) throw new Error(JSON.stringify(errors))
  const repos = api('users/Y1X1n/repos?type=owner&per_page=100','--paginate','--slurp').flat()
  if (!repos.length || repos.some(r => r.private !== false)) throw new Error('Invalid public repository list')
  return {
    repos: repos.length,
    stars: repos.filter(r => !r.fork).reduce((n,r) => n + r.stargazers_count, 0),
    merged: data.upstream.issueCount,
    days: data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays).slice(-84)
  }
}

const glyphs = [
  'M5 20V5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1 0-4h12M9 3v8l3-2 3 2V3',
  'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1Z',
  'M6 8v8m0-8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 7q1 10 10 10m5 0a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z',
  'M2 12h5l3-9 4 18 3-9h5'
]

export function render({repos, stars, merged, days}, compact = false) {
  if (days.length !== 84 || days.some(({date, contributionCount}, i) =>
    !/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isInteger(contributionCount) || contributionCount < 0 ||
    (i > 0 && Date.parse(date) - Date.parse(days[i-1].date) !== 86400000)
  )) throw new Error('Expected 84 consecutive calendar days')
  const counts = days.map(d => d.contributionCount)
  const total = counts.reduce((sum, value) => sum + value, 0)
  const metrics = [[repos, 'Public repos'], [stars, 'Stars · non-forks'], [merged, 'Upstream PRs'], [total, 'Contributions · 12w']]
  if (metrics.some(([n]) => !Number.isSafeInteger(n) || n < 0)) throw new Error('Invalid GitHub counts')
  const w = compact ? 480 : 960, h = compact ? 338 : 240
  const pad = compact ? 22 : 32, bottom = h - 50
  const peak = Math.max(1, ...counts)
  const labelWidth = 16 + 10*String(peak).length
  const bw = w - pad*2 - labelWidth
  const title = metrics.map(([n,k]) => k + ' ' + n).join(' / ')
  const groups = metrics.map(([n,k], i) => {
    const x = pad + (compact ? (i%2)*224 : i*228)
    const y = 22 + (compact && i > 1 ? 95 : 0)
    return `<g transform="translate(${x} ${y})">
      <path d="${glyphs[i]}" stroke="var(--accent)" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="32" y="18" font-size="${compact?17:16}">${k}</text>
      <text y="67" font-weight="650" font-size="43" fill="var(--ink)" class="mono">${n}</text>
    </g>`
  })
  const bars = counts.map((n,i) => {
    const height = n ? Math.max(3, 74*n/peak) : 2
    return `<rect x="${(pad + bw*i/84).toFixed(1)}" y="${(bottom-height).toFixed(2)}" width="${compact?3.6:7.6}" height="${height.toFixed(2)}" fill="${n?'url(#dusk)':'var(--line)'}"><title>${days[i].date} · ${n}</title></rect>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <title>${title}</title>
  <desc>Public GitHub activity for Y1X1n from ${days[0].date} through ${days.at(-1).date}. Stars exclude forks. Upstream PRs count merges outside Y1X1n.</desc>
  <style>
    :root{--bg:#faf8ff;--ink:#231932;--accent:#75409b;--sky:#6651b2;--sun:#dc647f;--sub:#5a516a;--line:#dcd6ec}
    @media(prefers-color-scheme:dark){:root{--bg:#161425;--ink:#fff1d8;--accent:#d6b4ff;--sky:#a794ff;--sun:#ff998d;--sub:#cbc3e1;--line:#3b344f}}
    text{font-family:Inter,"Segoe UI",Arial,sans-serif}
    .mono{font-family:"SFMono-Regular",Consolas,"Liberation Mono",monospace;letter-spacing:-.04em}
    @media(prefers-reduced-motion:no-preference){.bars{transform-origin:0 ${bottom}px;animation:show .9s ease-out}}
    @keyframes show{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
  </style>
  <defs>
    <linearGradient id="dusk" gradientUnits="userSpaceOnUse" x1="0" y1="${bottom}" x2="0" y2="${bottom-74}">
      <stop stop-color="var(--sky)"/><stop offset="1" stop-color="var(--sun)"/>
    </linearGradient>
  </defs>
  <rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="9" fill="var(--bg)" stroke="var(--line)"/>
  <g fill="var(--sub)">${groups.join('\n    ')}</g>
  <path d="${compact?'M232 24v64m0 28v68M22 102h436':'M235 27v60m228-60v60m228-60v60'}" stroke="var(--line)"/>
  <path d="M${pad} ${bottom-74}h${bw}M${pad} ${bottom-37}h${bw}" stroke="var(--line)" stroke-dasharray="2 5"/>
  <g class="mono" text-anchor="end" fill="var(--sub)" font-size="15">
    <text class="mono" x="${w-pad}" y="${bottom-69}">${peak}</text>
    <text class="mono" x="${w-pad}" y="${bottom+3}">0</text>
  </g>
  <g class="bars">${bars.join('\n    ')}</g>
  <g font-size="${compact?16:15}" fill="var(--sub)">
    <text x="${pad}" y="${h-18}" class="mono">DAILY ACTIVITY</text>
    <text x="${w-pad}" text-anchor="end" y="${h-18}" class="mono">${days[0].date} — ${days.at(-1).date}</text>
  </g>
</svg>\n`
}

// The collapsed footer and the full chart share the same public snapshot.
export function summary({repos, stars, merged}, lang) {
  const en = lang === 'en'
  const label = en ? `${repos} repos · ${stars} stars · ${merged} upstream PRs`
                   : `${repos} 仓库 · ${stars} Stars · ${merged} 上游 PR`
  const digits = [repos, stars, merged].join('').length
  const width = (en ? 192 : 158) + 8 * digits
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="24" viewBox="0 0 ${width} 24">
  <title>${label}</title>
  <style>:root{color:#59636e}@media(prefers-color-scheme:dark){:root{color:#a2aebb}}</style>
  <text x="100%" y="17" text-anchor="end" fill="currentColor" font-family="-apple-system,Segoe UI,Arial,sans-serif" font-size="13">${label}</text>
</svg>\n`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const snapshot = collect()
  const files = {
    wide: render(snapshot),
    small: render(snapshot, true),
    zh: summary(snapshot, 'zh'),
    en: summary(snapshot, 'en'),
  }
  for (const [name, contents] of Object.entries(files)) {
    writeFileSync(new URL(`../assets/metrics/${name}.svg`, import.meta.url), contents)
  }
}
