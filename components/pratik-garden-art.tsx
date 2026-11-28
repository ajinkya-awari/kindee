import type { Decoration, shareCardModel } from "../lib/pratik-wellness";
import type { Language } from "../lib/i18n";
import { ThaiBouquet } from "./thai-bouquet";
import { Elephant, MarketBoat } from "./dashboard-art";

// The garden uses the team's original floating-market and lotus illustrations.
function Lotus({ bloom }: { bloom: boolean }) {
  return <g strokeWidth="1.8"><path d="M6 49q24 16 48 0" fill="none" stroke="#508364" />
    {bloom && <path d="M32 48Q9 47 6 26q20 1 26 22 6-21 26-22-3 21-26 22Z" fill="#f4ced8" stroke="#a6546d" />}
    <path d="M32 49Q12 28 32 8Q52 28 32 49Z" fill="#eba6b6" stroke="#a6546d" />
    {bloom && <circle cx="32" cy="35" r="5" fill="#e9b949" />}</g>;
}

function GardenLandscape({ enabled }: { enabled: Decoration[] }) {
  return <g>
    <rect width="660" height="260" fill="#e8edda" />
    <circle cx="482" cy="58" r="26" fill="#ecc870" />
    <path d="M0 153q130-61 271-11 130 39 246-4 70-29 143-6v128H0Z" fill="#b0d0c1" />
    <path d="M0 173q142-50 331-2 131 32 329-21v110H0Z" fill="#90c8bd" />
    <path d="M0 206q120-28 270-12t390-12M28 237q143-20 270 0t323-6M197 251q88-15 216-4" fill="none" stroke="#548f85" strokeWidth="2.5" />
    <g fill="none" stroke="#527557" strokeWidth="7" strokeLinecap="round"><path d="M47 172q25-92 6-125m0 17Q26 28 7 55m45 12q31-58 58-26m485 137q-32-83-12-129m-4 28q30-57 65-23m-63 6q-33-51-59-18" /></g>
    <svg x="213" y="20" width="260" height="200"><Elephant crowned={enabled.includes("crown")} /></svg>
    {(enabled.includes("lotus") || enabled.includes("bloom")) && <g transform="translate(119 148)"><Lotus bloom={enabled.includes("bloom")} /></g>}
    {enabled.includes("boat") && <svg x="471" y="133" width="120" height="80"><MarketBoat /></svg>}
  </g>;
}

export function GardenScene({ enabled }: { enabled: Decoration[] }) {
  return <svg viewBox="0 0 660 260" width="660" height="260" aria-hidden="true"><GardenLandscape enabled={enabled} /></svg>;
}

export function HeartIcon({ count }: { count: number }) {
  const path = "M32 54 9 32C-5 17 14 4 26 16l6 6 6-6c12-12 31 1 17 16Z";
  return <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">
    <path d={path} fill={count ? "#fae3ea" : "#f3eee5"} stroke={count ? "#ab596d" : "#8e9183"} strokeWidth="2.5" />
    {count > 0 && <svg y={54 - count * 14} height={count * 14} viewBox={`0 ${54 - count * 14} 64 ${count * 14}`}>
      <path d={path} fill="#bc667b" /></svg>}
  </svg>;
}

const font = 'system-ui, "Thonburi", "Leelawadee UI", sans-serif';
export function ShareGraphic({ card, language, svgRef }: {
  card: ReturnType<typeof shareCardModel>; language: Language; svgRef: React.Ref<SVGSVGElement>;
}) {
  const { width, height, score, bouquet, day, url } = card;
  const thai = language === "th";
  const story = height === 1920;
  const top = story ? 225 : 125;
  const captionY = top + (story ? 290 : 248);
  const sceneY = height - (story ? 760 : 590);
  const date = new Intl.DateTimeFormat(thai ? "th-TH" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
  return <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={thai ? "ตัวอย่างการ์ด KinDee" : "KinDee share card preview"} fontFamily={font}>
    <rect width={width} height={height} fill="#f7f3e9" />
    <rect x="44" y="44" width="992" height={height - 88} rx="46" fill="none" stroke="#b9bda7" strokeWidth="3" />
    <g fill="#20372d" transform={`translate(96 ${top})`}><text fontSize="63" fontWeight="750" letterSpacing="-4">Kin<tspan fill="#ad462c">Dee</tspan></text>
      <text x="885" textAnchor="end" fontWeight="600" fontSize="36" fill="#506a56">กินดี</text></g>
    <path d={`M96 ${top + 45}h888`} stroke="#c7ccba" strokeWidth="3" />
    {bouquet ? <g fill="#183d30">
      <text x="96" y={top + (story ? 193 : 139)} fontSize={thai ? 64 : 72} fontWeight="750" letterSpacing={thai ? 0 : -3}>{thai ? "กินอาหารไทย กินดีขึ้น" : "Eat Thai, eat better."}</text>
      <svg x="68" y={top + (story ? 280 : 177)} width="585" height="394"><ThaiBouquet score={bouquet.value} /></svg>
      <g transform={`translate(653 ${top + (story ? 447 : 335)})`}>
        <text fontSize="32" fontWeight="650">{thai ? "โซเดียมและน้ำตาล" : "Sodium & Sugar"}</text>
        <text y="52" fontSize="30" fill="#546c57">{bouquet.value === null ? (thai ? "ยังไม่มีคะแนน" : "No score recorded") : (thai ? "คะแนนเบื้องต้น" : "Provisional score")}</text>
        {score !== null && <text y="170" fontSize="105" fontWeight="750">{score}<tspan fontSize="39" fill="#58705c"> /100</tspan></text>}
      </g>
    </g> : <g transform={`translate(97 ${captionY})`} fill="#183d30">
      <text fontSize={thai ? 82 : 94} fontWeight="750" letterSpacing={thai ? 0 : -5}>{thai ? "กินอาหารไทย" : "Eat Thai,"}</text>
      <text y="105" fontSize={thai ? 82 : 94} fontWeight="750" letterSpacing={thai ? 0 : -5} fill="#ad462c">{thai ? "กินดีขึ้น" : "eat better."}</text>
      {score !== null ? <g transform={`translate(0 ${story ? 234 : 200})`}>
        <text fontSize="34" fontWeight="600">{thai ? "คะแนนโซเดียมและน้ำตาลเบื้องต้น" : "My provisional Sodium & Sugar Score"}</text>
        <text y={story ? 195 : 135} fontSize={story ? 186 : 130} fontWeight="750" letterSpacing="-7">{score}<tspan fontSize="54" fill="#58705c" letterSpacing="-2"> /100</tspan></text>
      </g> : <text y={story ? 300 : 230} fontSize="44" fill="#506a56">{thai ? "แค่ปรับเมนูโปรดทีละนิด" : "Swap, don’t switch."}</text>}
    </g>}
    <svg x="77" y={sceneY} width="926" height="365" viewBox="0 0 660 260"><GardenLandscape enabled={["lotus", "bloom"]} /></svg>
    <text x="96" y={sceneY + 430} fill="#516057" fontSize="31" fontWeight="550">{date}</text>
    <text x="96" y={sceneY + 495} fill="#20372d" fontSize="37" fontWeight="650">{url.replace("https://", "")}</text>
  </svg>;
}
