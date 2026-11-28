export function elephant(accessory = false) {
  return `<svg class="elephant" viewBox="0 0 260 200" aria-hidden="true">
    <ellipse cx="134" cy="176" rx="95" ry="12" fill="#dce7ce" />
    <path d="M37 147Q17 129 35 112M221 146q22-16 16-35M26 104q15 0 9 16M244 105q-15 2-9 16" fill="none" stroke="#72956c" stroke-width="3" stroke-linecap="round"/>
    <path d="M64 114q-15 15-23 1" fill="none" stroke="#495d79" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="118" cy="119" rx="61" ry="44" fill="#a9b5d1"/>
    <path d="M73 134v32q0 10 15 10t15-10v-26m32-7v33q0 10 15 10t15-10v-35" fill="#98a8c5"/>
    <path d="M126 83q-20-41-52-26-28 13-14 47 16 35 57 19" fill="#8e9fbd" stroke="#677795" stroke-width="2"/>
    <path d="M116 84q-24-22-40-14-17 9-4 31 14 21 42 13" fill="#df9fb1"/>
    <path d="M125 65q-23 11-23 42 1 37 49 38 28 1 42-14l4 15q4 13 17 10 15-3 19-22 2-10-6-12-8-2-11 7l-4 5-5-25q-3-37-36-46-27-9-46 2Z" fill="#b9c4de" stroke="#72829e" stroke-width="2"/>
    <path d="M148 104q6-9 12 0m24 0q6-9 12 0" fill="none" stroke="#27374d" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="145" cy="118" rx="9" ry="5" fill="#e8aab7"/>
    <path d="M157 125q7 8 14 0" fill="none" stroke="#46546b" stroke-width="2" stroke-linecap="round"/>
    <path d="m138 61 13-20 9 15 10-15 13 20" fill="#e9b949" stroke="#967020" stroke-width="2" stroke-linejoin="round"/>
    ${accessory ? '<path d="M149 141q21 13 41-7l-6 19-9-7-12 8Z" fill="#df8ca7" stroke="#934669" stroke-width="2" />' : ''}
    ${accessory ? '<circle cx="160" cy="33" r="5" fill="#eba6b6" stroke="#967020" stroke-width="2"/>' : ''}
    <path d="M139 65h43" stroke="#967020" stroke-width="3" stroke-linecap="round"/>
    <path d="M48 69v16m-8-8h16m161-37v18m-9-9h18" stroke="#b1862b" stroke-width="3" stroke-linecap="round"/>
    <path d="M54 165q-12 8-18-2 10-4 18 2m154 5q10-12 21-7-4 11-21 7" fill="#6e956d"/>
  </svg>`
}

export function heart(value, tone = 'engagement', suffix = 'today') {
  const path = 'M32 54 9 32C-5 17 14 4 26 16l6 6 6-6c12-12 31 1 17 16Z'
  const fill = tone === 'score' ? '#b83243' : '#eba6b6'
  const id = 'heart-' + tone + '-' + suffix + '-' + String(value ?? 'missing').replace('.', '-')
  const clip = value === null ? '' : '<defs><clipPath id="' + id + '" clipPathUnits="objectBoundingBox"><rect width="1" x="0" y="' + (1-value) + '" height="' + value + '"/></clipPath></defs>'
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${clip}<path d="${path}" fill="${value === null ? 'none' : '#fae3ea'}" stroke="${value === null ? '#748079' : '#9b4e62'}" stroke-width="2"/>${value === null ? '' : `<path d="${path}" fill="${fill}" clip-path="url(#${id})"/>`}</svg>`
}

export function lotus(alternate = false, stage = 3) {
  if (stage === 0) return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 52q23 12 46 0" fill="none" stroke="#508364" stroke-width="2"/><ellipse cx="32" cy="45" rx="7" ry="5" fill="#e9b949"/></svg>'
  if (stage === 1) return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 49q24 16 48 0" fill="none" stroke="#508364" stroke-width="2"/><path d="M32 50Q13 34 32 15Q51 34 32 50Z" fill="#eba6b6" stroke="#a6546d"/></svg>'
  if (stage === 2) return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 49q24 16 48 0" fill="none" stroke="#508364" stroke-width="2"/><path d="M32 48Q9 47 6 26q20 1 26 22 6-21 26-22-3 21-26 22Z" fill="#f4ced8" stroke="#a6546d"/><path d="M32 49Q12 28 32 8Q52 28 32 49Z" fill="#eba6b6" stroke="#a6546d"/></svg>'
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 49q24 16 48 0M14 54q18 8 36 0" fill="none" stroke="#508364" stroke-width="2"/><path d="M32 48Q9 47 6 26q20 1 26 22 6-21 26-22-3 21-26 22Z" fill="#f4ced8" stroke="#a6546d"/><path d="M32 49Q12 28 32 8Q52 28 32 49Z" fill="${alternate ? '#c5a9e5' : '#eba6b6'}" stroke="#a6546d"/><circle cx="32" cy="35" r="5" fill="#e9b949"/></svg>`
}

export function boat(category, decorated = false) {
  const icons = ['M36 39h48q-7 16-24 16T36 39Zm15-4q-3-8 2-12m12 12q-4-8 1-12','M47 26h26l-4 28H51Zm16 0 8-11h11','M40 48q18-28 41 0l-5 8H45Zm18-14 4-8','M42 25h34l4 30H39Zm6 8h22m-22 8h22','M42 34h36l-8-7m8 7-8 7m8 5H42l8-7m-8 7 8 7']
  return `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M4 73q20-5 40 0t39 0 34 0" fill="none" stroke="#57918a" stroke-width="2"/><path d="M10 47q22 12 53 12h45q-6 12-23 12H39Q22 68 10 47Z" fill="#955736" stroke="#623922" stroke-width="2"/><path d="M17 56q38 13 85 6" fill="none" stroke="${decorated ? '#eba6b6' : '#e9b949'}" stroke-width="3"/><path d="${icons[category]}" fill="${category===4?'none':'#ffd294'}" stroke="#774528" stroke-width="2" stroke-linecap="round"/></svg>`
}
