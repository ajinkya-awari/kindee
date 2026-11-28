// Prateek’s five-flower artwork and growth curve, ported from dc7c3b3.
import { useEffect, useId, useRef, type RefObject } from "react";

const plants = [
  {id:'orchid', x:177, y:142, stem:'M303 326Q262 274 240 219T177 142',
    leaves:'M247 241q-49-9-68-46 44 6 68 46m25 31q-8-58 37-82-7 44-37 82',
    bloom: <><path d="M-4 8C-30 7-51-5-44-25c9-19 34-6 43 20C-8-38 0-56 15-48c17 11 12 32 0 47 26-23 52-15 47 4-5 18-30 17-45 15 20 19 11 40-7 37C-2 52-4 36-7 20c-10 26-35 32-46 17-9-17 15-26 36-26Z" fill="#b98dc6" stroke="#845293" strokeWidth="2"/><path d="M1-2q-16-10-24-3m34-5 10-17m1 42 24-7M-4 20l-12 20" fill="none" stroke="#865c97" strokeWidth="1.7" opacity=".65"/><path d="M-14 7q15-10 32 2l-4 12Q5 42-8 25Z" fill="#f4d9e7" stroke="#a4598d" strokeWidth="2"/><path d="M-7 14q9-7 19 0l-9 11Z" fill="#a84279"/><circle cx="2" cy="10" r="4" fill="#edbb55"/></>},
  {id:'siam-tulip',x:269,y:110,stem:'M318 326Q287 251 270 110',
    leaves:'M291 238q-42-26-40-73 28 28 40 73m11 22q9-49 43-57-10 33-43 57',
    bloom: <><path d="M0 30Q-10 9-9-21L2-49 17-27q10 23-2 50Z" fill="#bf789d" stroke="#895771" strokeWidth="2"/><path d="M0 23Q-28 19-27-10l8-21Q-2-26 4 4 7-22 25-32q10 31-5 53Z" fill="#de9ebd" stroke="#a36083" strokeWidth="2"/><path d="M1 19Q-16 18-16-8 0-11 7 8q9-17 24-18 0 25-17 36Z" fill="#efb8d0"/><path d="M7 31q-22-10-21-22 19 5 22 13 7-14 21-18-1 18-16 29" fill="#aa7c9c"/><path d="M7 39-6 23l15 4 10-6Z" fill="#659467"/></>},
  {id:'torch-ginger',x:357,y:79,stem:'M327 326Q334 218 357 79',
    leaves:'M338 243q-32-37-21-79 29 41 21 79m9-36q25-52 63-54-20 39-63 54',
    bloom: <><path d="M-8 28q-30-8-35-30 25-13 39 5-13-23-1-38 17 3 20 24 16-13 31 1-2 22-25 32Z" fill="#ca655d" stroke="#9e4a45" strokeWidth="2"/><path d="M-33 6Q-52-9-41-18-26-14-14-3q-9-24 1-39Q5-40 9-17q13-18 29-11 3 15-9 29 17-6 22 6-16 21-43 20Z" fill="#e48f79" stroke="#b96254" strokeWidth="2"/><path d="M-19 10q-6-18 6-15L0 5q-1-25 10-28 12 4 11 27 13-10 21-2-11 18-28 21Z" fill="#f0aa91"/><path d="M-1 16 9-1l11 13-8 12Z" fill="#f3c678"/></>},
  {id:'crown-flower',x:429,y:151,stem:'M342 327Q380 277 394 222T429 151',
    leaves:'M384 256q-12-43 16-67 18 41-16 67m19-35q32-35 60-24-18 32-60 24',
    bloom: <><g transform="translate(-16 -8)"><path d="M0-8q-13-20 0-27 12 4 7 20 16-14 24-7 1 12-20 17 19 10 13 21-11 5-20-12 0 20-13 20-9-8 1-22-20 8-25-5 3-11 22-6Z" fill="#e5d5ea" stroke="#9679a8" strokeWidth="2"/><path d="m0-15 5 10 10 3-9 6-1 10-7-8-10 3 5-9-5-8Z" fill="#bd8ebd"/><circle r="4" fill="#f5e4ad"/></g><g transform="translate(20 7) scale(.65)"><path d="M0-8q-13-20 0-27 12 4 7 20 16-14 24-7 1 12-20 17 19 10 13 21-11 5-20-12 0 20-13 20-9-8 1-22-20 8-25-5 3-11 22-6Z" fill="#f1e4ee" stroke="#9679a8" strokeWidth="2"/><circle r="8" fill="#b384b6"/><circle r="3" fill="#f7e6b7"/></g></>},
  {id:'thai-lotus',x:485,y:205,stem:'M344 328Q390 289 431 259T485 205',
    leaves:'M413 276q-16-45 20-60 8 39-20 60m33-33q38-22 59 0-25 20-59 0',
    bloom: <><path d="M0 26Q-36 19-49-12-22-14-4 6 7-23 28-27 41-12 21 10 39 1 51 5 36 28 0 26Z" fill="#d986a7" stroke="#a65c7e" strokeWidth="2"/><path d="M0 20Q-22 1-12-32 5-40 15-52 35-23 13 19 31 5 45 6 26 32 0 20Z" fill="#f5b9cc" stroke="#b56688" strokeWidth="2"/><path d="M2 25Q-19 16-24-10 2-12 14 9 24-5 33-2 30 18 11 27Z" fill="#fadddf" stroke="#c889a0" strokeWidth="1.6"/><path d="M2 21q7-17 17-8l-8 11Z" fill="#e5ac53"/></>},
];

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function flowerGrowth(score: number | null) {
  const value = score !== null && Number.isFinite(score) ? score : 0;
  return plants.map(({ id }, index) => {
    const points = value - index * 20;
    return { id, stem: clamp(points / 10), bloom: clamp((points - 10) / 10) };
  });
}

export function ThaiBouquet({ score, previousHomeScoreRef }: {
  score: number | null; previousHomeScoreRef?: RefObject<number | null>;
}) {
  const key = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const growth = flowerGrowth(score);
  useEffect(() => {
    if (!previousHomeScoreRef) return;
    const previous = previousHomeScoreRef.current ?? 0;
    previousHomeScoreRef.current = score;
    if (score === null || score <= previous || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const before = flowerGrowth(previous);
    const animations: Animation[] = [];
    flowerGrowth(score).forEach(({ id, stem, bloom }, i) => {
      const distance = 335 - plants[i].y;
      const frame = (fraction: number) => ({ y: (335 - distance * fraction) + "px", height: distance * fraction + "px" });
      const rect = svg.current?.querySelector(`[data-stem="${id}"]`);
      if (rect && stem > before[i].stem) animations.push(rect.animate([frame(before[i].stem), frame(stem)], { duration: 600, easing: "ease-out" }));
      const flower = svg.current?.querySelector(`[data-bloom="${id}"]`);
      if (flower && bloom > before[i].bloom) animations.push(flower.animate(
        [{ transform: `scale(${before[i].bloom})` }, { transform: `scale(${bloom})` }],
        { duration: 500, delay: stem > before[i].stem ? 380 : 0, fill: "backwards", easing: "ease-out" }));
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [score, previousHomeScoreRef]);
  return <svg ref={svg} xmlns="http://www.w3.org/2000/svg" className="thai-bouquet" viewBox="0 0 640 430" aria-hidden="true">
    <defs>{plants.map((plant, i) => {
      const height = (335 - plant.y) * growth[i].stem;
      return <clipPath key={plant.id} id={key + plant.id}><rect data-stem={plant.id} x="0" y={335 - height} width="640" height={height} /></clipPath>;
    })}</defs>
  <ellipse cx="323" cy="230" rx="237" ry="171" fill="#ecf1dc"/>
  <path d="M110 136q9 15 24 23-15 7-24 23-8-16-24-23 16-8 24-23m411-3q6 9 16 15-10 6-16 16-5-10-15-16 10-6 15-15M97 257q10 13 22 18-12 4-22 18-7-14-20-18 13-5 20-18" fill="none" stroke="#86a483" strokeWidth="2" opacity=".55"/>
  
    {plants.map((plant, i) => <g key={plant.id} data-flower={plant.id}
      data-stage={growth[i].bloom === 1 ? "bloom" : growth[i].stem > 0 ? "growing" : "seed"}
      clipPath={`url(#${key}${plant.id})`}>
      <path d={plant.stem} stroke="#477958" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d={plant.leaves} fill={i % 2 ? "#7ea375" : "#8bac7b"} stroke="#517c57" strokeWidth="2" strokeLinejoin="round" />
    </g>)}
    {plants.map((plant, i) => <g key={plant.id} transform={`translate(${plant.x} ${plant.y})`}>
      <g data-bloom={plant.id} style={{ transform: `scale(${growth[i].bloom})`, opacity: growth[i].bloom > 0 ? 1 : 0 }}>{plant.bloom}</g>
    </g>)}
  <ellipse cx="320" cy="412" rx="152" ry="13" fill="#536e5024"/>
  <ellipse cx="320" cy="335" rx="114" ry="18" fill="#897058" stroke="#386a5c" strokeWidth="4"/>
  <path d="M213 335q107 20 214 0l-15 46q-12 28-92 29t-92-29Z" fill="#eee0bc" stroke="#386a5c" strokeWidth="4"/>
  <path d="M222 356q98 22 196 0m-190 20q92 22 184 0M248 397q72 14 144 0" fill="none" stroke="#548577" strokeWidth="3"/>
  <path d="M257 369q9 7 22 0 7 11 20 5 10 12 21 4 11 8 21-4 13 6 20-5 13 7 22 0" fill="none" stroke="#ad875c" strokeWidth="3" strokeLinecap="round"/>
  <path d="M245 344q75 15 150 0" fill="none" stroke="#fff1cc" strokeWidth="3" strokeLinecap="round"/>
    {growth[0].stem === 0 && <path d="M286 334q7-10 15-1-7 7-15 1m40 2q7-9 15-3-5 8-15 3" fill="#efd8a4" stroke="#977952" strokeWidth="2"/>}
  </svg>;
}
