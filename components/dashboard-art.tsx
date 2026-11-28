// Adapted from Pratik’s src/art.js on pratik-frontend.
export function Elephant({ crowned = true }: { crowned?: boolean } = {}) {
  return <svg className="elephant" viewBox="0 0 260 200" aria-hidden="true">
    <ellipse cx="134" cy="176" rx="95" ry="12" fill="#dce7ce" />
    <path d="M37 147Q17 129 35 112M221 146q22-16 16-35M26 104q15 0 9 16M244 105q-15 2-9 16" fill="none" stroke="#72956c" strokeWidth="3" strokeLinecap="round"/>
    <path d="M64 114q-15 15-23 1" fill="none" stroke="#495d79" strokeWidth="5" strokeLinecap="round"/>
    <ellipse cx="118" cy="119" rx="61" ry="44" fill="#a9b5d1"/>
    <path d="M73 134v32q0 10 15 10t15-10v-26m32-7v33q0 10 15 10t15-10v-35" fill="#98a8c5"/>
    <path d="M126 83q-20-41-52-26-28 13-14 47 16 35 57 19" fill="#8e9fbd" stroke="#677795" strokeWidth="2"/>
    <path d="M116 84q-24-22-40-14-17 9-4 31 14 21 42 13" fill="#df9fb1"/>
    <path d="M125 65q-23 11-23 42 1 37 49 38 28 1 42-14l4 15q4 13 17 10 15-3 19-22 2-10-6-12-8-2-11 7l-4 5-5-25q-3-37-36-46-27-9-46 2Z" fill="#b9c4de" stroke="#72829e" strokeWidth="2"/>
    <path d="M148 104q6-9 12 0m24 0q6-9 12 0" fill="none" stroke="#27374d" strokeWidth="3" strokeLinecap="round"/>
    <ellipse cx="145" cy="118" rx="9" ry="5" fill="#e8aab7"/>
    <path d="M157 125q7 8 14 0" fill="none" stroke="#46546b" strokeWidth="2" strokeLinecap="round"/>
    {crowned && <g><path d="m138 61 13-20 9 15 10-15 13 20" fill="#e9b949" stroke="#967020" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M139 65h43" stroke="#967020" strokeWidth="3" strokeLinecap="round"/></g>}
    <path d="M48 69v16m-8-8h16m161-37v18m-9-9h18" stroke="#b1862b" strokeWidth="3" strokeLinecap="round"/>
    <path d="M54 165q-12 8-18-2 10-4 18 2m154 5q10-12 21-7-4 11-21 7" fill="#6e956d"/>
  </svg>;
}

export function MarketBoat({ grocery = false }: { grocery?: boolean }) {
  return <svg viewBox="0 0 120 80" aria-hidden="true"><path d="M4 73q20-5 40 0t39 0 34 0" fill="none" stroke="#57918a" strokeWidth="2"/><path d="M10 47q22 12 53 12h45q-6 12-23 12H39Q22 68 10 47Z" fill="#955736" stroke="#623922" strokeWidth="2"/><path d="M17 56q38 13 85 6" fill="none" stroke="#e9b949" strokeWidth="3"/><path d={grocery ? "M42 25h34l4 30H39Zm6 8h22m-22 8h22" : "M36 39h48q-7 16-24 16T36 39Zm15-4q-3-8 2-12m12 12q-4-8 1-12"} fill="#ffd294" stroke="#774528" strokeWidth="2" strokeLinecap="round"/></svg>;
}
