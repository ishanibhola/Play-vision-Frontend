import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

const asset = (name: string) => `/assets/${name}`

/* ------------------------------------------------------------------ */
/* Config                                                             */
/* ------------------------------------------------------------------ */

// DRAFT scoring (team has not finalized): red-zone = sustained look at a distractor
const RED_PENALTY = 30
const RED_MS = 1500
const MEET_MS = 4000
const TURN_MS = 2000
const THINK_MS = 1200
const QUESTION_MS = 10000
const INTRO_MS = 3000
const WEBGAZER_URL =
  "https://cdn.jsdelivr.net/npm/webgazer@2.1.0/dist/webgazer.min.js"

type ObjectName =
  | "ball"
  | "kite"
  | "teddy"
  | "watering"
  | "truck"
  | "bird"
  | "apple"
  | "flower"
  | "balloon"
  | "house"
  | "butterfly"
  | "star"
  | "bee"
  | "ladybug"
  | "fish"
  | "snail"
  | "left"
  | "up"
  | "right"

type Point = [number, number]
type HeroKey = "sam" | "maya" | "leo"

type Look = {
  skin: string
  sweater: string
  patch: string
  hair: "plain" | "clip" | "puffs"
}

const HEROES: Record<
  HeroKey,
  Look & { name: string; color: string; asset: string }
> = {
  sam: {
    name: "Sam",
    skin: "#CF9570",
    sweater: "#477759",
    patch: "#FFFCF5",
    hair: "clip",
    color: "green",
    asset: "0374d.svg",
  },
  maya: {
    name: "Maya",
    skin: "#B97850",
    sweater: "#C77756",
    patch: "#EFC3A3",
    hair: "puffs",
    color: "red",
    asset: "732d2.svg",
  },
  leo: {
    name: "Leo",
    skin: "#EAB58A",
    sweater: "#E9B952",
    patch: "#FFFCF5",
    hair: "plain",
    color: "yellow",
    asset: "5cee1.svg",
  },
}

const PEOPLE: Look[] = [
  { skin: "#EAB58A", sweater: "#7399A9", patch: "#FFFCF5", hair: "plain" },
  { skin: "#B97850", sweater: "#8C6BA8", patch: "#EFC3A3", hair: "puffs" },
  { skin: "#CF9570", sweater: "#E9B952", patch: "#FFFCF5", hair: "clip" },
  { skin: "#EAB58A", sweater: "#C77756", patch: "#EFC3A3", hair: "puffs" },
]

type Level = {
  hero: HeroKey
  title: string
  subtitle: string
  look: number
  pos: Point[]
  dis: Point[]
  act?: Point[]
  people: Point[]
  scene: "meadow" | "garden" | "cartoon"
  tip: string
  order: QuestionKey[]
}

type QuestionKey = "gaze" | "color" | "rec" | "mov" | "cnt" | "kid0" | "kid1"

const LEVELS: Level[] = [
  {
    hero: "sam",
    title: "Park watch",
    subtitle: "Follow one friend’s eyes",
    look: 15000,
    pos: [
      [62, 22],
      [88, 52],
      [62, 86],
    ],
    dis: [],
    people: [
      [8, 30],
      [8, 72],
    ],
    scene: "meadow",
    tip: "Watch Sam’s eyes closely!",
    order: ["gaze", "color", "rec"],
  },
  {
    hero: "maya",
    title: "Garden wiggles",
    subtitle: "Some things will move",
    look: 18000,
    pos: [
      [56, 16],
      [88, 22],
      [88, 84],
      [58, 88],
    ],
    dis: [
      [72, 50],
      [26, 8],
    ],
    people: [
      [8, 30],
      [8, 72],
      [47, 66],
    ],
    scene: "garden",
    tip: "Some things will wiggle. Keep watching Maya’s eyes!",
    order: ["gaze", "mov", "rec", "cnt"],
  },
  {
    hero: "leo",
    title: "Busy park",
    subtitle: "Lots to notice at once",
    look: 20000,
    pos: [
      [56, 16],
      [90, 22],
      [90, 86],
      [56, 90],
    ],
    dis: [[34, 8]],
    act: [
      [9, 26],
      [74, 52],
    ],
    people: [
      [8, 72],
      [46, 68],
    ],
    scene: "cartoon",
    tip: "A busy park! Watch Leo and look around.",
    order: ["gaze", "kid0", "kid1", "mov", "cnt"],
  },
]

const POOL: [ObjectName, string][] = [
  ["bird", "bird"],
  ["ball", "ball"],
  ["kite", "kite"],
  ["teddy", "teddy bear"],
  ["watering", "watering can"],
  ["truck", "toy truck"],
  ["apple", "apple"],
  ["flower", "flower"],
  ["balloon", "balloon"],
  ["house", "house"],
]

const ACTIVITIES: [ObjectName, string][] = [
  ["kite", "flying a kite"],
  ["ball", "playing ball"],
  ["watering", "watering plants"],
  ["teddy", "hugging a teddy"],
  ["balloon", "holding a balloon"],
  ["truck", "playing with a truck"],
]

const MOVERS: [ObjectName, string][] = [
  ["butterfly", "butterfly"],
  ["star", "star"],
  ["bee", "bee"],
  ["ladybug", "ladybug"],
  ["fish", "fish"],
  ["snail", "snail"],
]

const COLORS: [string, string][] = [
  ["green", "#477759"],
  ["yellow", "#E9B952"],
  ["red", "#C77756"],
  ["blue", "#7399A9"],
  ["purple", "#8C6BA8"],
  ["brown", "#795641"],
]

const shuffle = <T,>(items: T[]) => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
const pick = <T,>(items: T[], n: number) => shuffle(items).slice(0, n)

/* ------------------------------------------------------------------ */
/* Illustrations                                                      */
/* ------------------------------------------------------------------ */

const svgIcons: Partial<Record<ObjectName, ReactNode>> = {
  bird: (
    <>
      <path d="M22 52 L4 44 L8 56 L4 66 Z" fill="#4a6f82" />
      <ellipse cx="42" cy="54" rx="24" ry="18" fill="#648ca0" />
      <ellipse cx="46" cy="60" rx="14" ry="9" fill="#f3e3c3" />
      <circle cx="62" cy="36" r="13" fill="#648ca0" />
      <path d="M73 33 L86 37 L73 41 Z" fill="#edb541" />
      <circle cx="65" cy="33" r="3" fill="#294c3f" />
      <circle cx="66" cy="32" r="1" fill="#fff7e6" />
      <path d="M24 48 Q40 34 56 48 Q42 60 24 48 Z" fill="#4a6f82" />
      <path
        d="M38 71 L36 82 M48 71 L50 82"
        stroke="#edb541"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  apple: (
    <>
      <path d="M44 24 Q46 14 52 9" stroke="#7a5541" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M48 18 Q62 6 70 16 Q60 26 48 18 Z" fill="#7fa16c" />
      <path
        d="M44 28 C30 18 12 26 13 48 C14 70 30 84 44 78 C58 84 74 70 75 48 C76 26 58 18 44 28 Z"
        fill="#c97756"
        stroke="#9f6e4e"
        strokeWidth="3"
      />
      <ellipse cx="29" cy="44" rx="5" ry="9" fill="#fff7e6" opacity=".55" />
    </>
  ),
  flower: (
    <>
      <path d="M44 48 V86" stroke="#477759" strokeWidth="5" strokeLinecap="round" />
      <path d="M44 72 Q28 58 20 68 Q30 80 44 72 Z" fill="#7fa16c" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <circle
          key={deg}
          cx={44 + 15 * Math.cos((deg * Math.PI) / 180)}
          cy={32 + 15 * Math.sin((deg * Math.PI) / 180)}
          r="11"
          fill="#c97756"
        />
      ))}
      <circle cx="44" cy="32" r="10" fill="#edb541" stroke="#9f6e4e" strokeWidth="2" />
    </>
  ),
  balloon: (
    <>
      <path d="M44 66 Q36 74 46 80 Q54 86 44 88" stroke="#9f6e4e" strokeWidth="2.5" fill="none" />
      <path d="M40 66 L48 66 L44 60 Z" fill="#9f6e4e" />
      <ellipse cx="44" cy="34" rx="24" ry="29" fill="#c97756" stroke="#9f6e4e" strokeWidth="3" />
      <ellipse cx="34" cy="24" rx="5" ry="9" fill="#fff7e6" opacity=".55" />
    </>
  ),
  house: (
    <>
      <rect x="18" y="40" width="52" height="42" rx="3" fill="#f3e3c3" stroke="#9f6e4e" strokeWidth="3" />
      <path d="M8 44 L44 12 L80 44 Z" fill="#c97756" stroke="#9f6e4e" strokeWidth="3" strokeLinejoin="round" />
      <rect x="38" y="56" width="14" height="26" rx="2" fill="#477759" />
      <rect x="24" y="50" width="10" height="10" rx="2" fill="#648ca0" />
      <rect x="56" y="50" width="10" height="10" rx="2" fill="#648ca0" />
    </>
  ),
  butterfly: (
    <>
      <ellipse cx="27" cy="32" rx="18" ry="20" fill="#edb541" stroke="#9f6e4e" strokeWidth="2.5" />
      <ellipse cx="61" cy="32" rx="18" ry="20" fill="#edb541" stroke="#9f6e4e" strokeWidth="2.5" />
      <ellipse cx="30" cy="60" rx="13" ry="14" fill="#c97756" stroke="#9f6e4e" strokeWidth="2.5" />
      <ellipse cx="58" cy="60" rx="13" ry="14" fill="#c97756" stroke="#9f6e4e" strokeWidth="2.5" />
      <circle cx="27" cy="30" r="5" fill="#fff7e6" />
      <circle cx="61" cy="30" r="5" fill="#fff7e6" />
      <rect x="40" y="22" width="8" height="52" rx="4" fill="#294c3f" />
      <path d="M42 22 Q36 10 30 8 M46 22 Q52 10 58 8" stroke="#294c3f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
  star: (
    <path
      d="M44 6 L54 32 L82 33 L60 50 L68 78 L44 62 L20 78 L28 50 L6 33 L34 32 Z"
      fill="#edb541"
      stroke="#9f6e4e"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  ),
  bee: (
    <>
      <ellipse cx="36" cy="26" rx="14" ry="18" fill="#fff7e6" stroke="#648ca0" strokeWidth="2.5" opacity=".9" />
      <ellipse cx="54" cy="26" rx="14" ry="18" fill="#fff7e6" stroke="#648ca0" strokeWidth="2.5" opacity=".9" />
      <ellipse cx="44" cy="54" rx="30" ry="20" fill="#edb541" stroke="#9f6e4e" strokeWidth="3" />
      <path d="M36 36 V72 M50 35 V73" stroke="#294c3f" strokeWidth="7" />
      <path d="M74 54 L84 54" stroke="#294c3f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="22" cy="50" r="3" fill="#294c3f" />
    </>
  ),
  ladybug: (
    <>
      <circle cx="44" cy="22" r="13" fill="#294c3f" />
      <path d="M38 12 Q32 2 26 4 M50 12 Q56 2 62 4" stroke="#294c3f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="44" cy="52" r="30" fill="#c97756" stroke="#9f6e4e" strokeWidth="3" />
      <path d="M44 24 V82" stroke="#294c3f" strokeWidth="3" />
      <circle cx="30" cy="42" r="6" fill="#294c3f" />
      <circle cx="58" cy="42" r="6" fill="#294c3f" />
      <circle cx="32" cy="64" r="5" fill="#294c3f" />
      <circle cx="56" cy="64" r="5" fill="#294c3f" />
    </>
  ),
  fish: (
    <>
      <path d="M62 44 L84 26 L80 44 L84 62 Z" fill="#4a6f82" />
      <ellipse cx="40" cy="44" rx="32" ry="22" fill="#648ca0" stroke="#4a6f82" strokeWidth="3" />
      <path d="M36 24 Q46 12 56 26 Z" fill="#4a6f82" />
      <path d="M44 34 Q52 44 44 54" stroke="#4a6f82" strokeWidth="3" fill="none" />
      <circle cx="22" cy="40" r="4" fill="#294c3f" />
      <circle cx="23" cy="39" r="1.2" fill="#fff7e6" />
    </>
  ),
  snail: (
    <>
      <path d="M8 74 Q8 64 22 64 H70 Q82 64 82 74 Z" fill="#c9936f" />
      <path d="M68 64 L66 40 M76 64 L80 42" stroke="#c9936f" strokeWidth="4" strokeLinecap="round" />
      <circle cx="66" cy="38" r="3.5" fill="#294c3f" />
      <circle cx="80" cy="40" r="3.5" fill="#294c3f" />
      <circle cx="38" cy="46" r="24" fill="#edb541" stroke="#9f6e4e" strokeWidth="3" />
      <path
        d="M38 46 m0 -3 a3 3 0 1 1 -3 3 a6 6 0 1 1 6 6 a10 10 0 1 1 -10 -10 a14 14 0 1 1 14 14"
        stroke="#9f6e4e"
        strokeWidth="3"
        fill="none"
      />
    </>
  ),
}

function ObjectIcon({ name }: { name: ObjectName }) {
  if (name === "left" || name === "up" || name === "right") {
    return (
      <span
        className={`object-icon arrow-icon arrow-${name}`}
        aria-hidden="true"
      />
    )
  }

  const svg = svgIcons[name]
  if (svg) {
    return (
      <span className={`object-icon object-${name}`} aria-hidden="true">
        <svg viewBox="0 0 88 88" width="88" height="88">
          {svg}
        </svg>
      </span>
    )
  }

  return (
    <span className={`object-icon object-${name}`} aria-hidden="true">
      <span />
      <i />
    </span>
  )
}

/** Story character drawn inline so the pupils can follow a target. */
function Character({
  look,
  gaze,
  className,
}: {
  look: Look
  gaze?: { x: number; y: number } | null
  className?: string
}) {
  const clipId = `eyes-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const pupil = gaze
    ? `translate(${gaze.x * 8}px, ${gaze.y * 5}px)`
    : "translate(0px, 0px)"

  return (
    <svg
      className={className}
      viewBox="0 0 210 330"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="110.5" cy="315.5" rx="85.5" ry="8.5" fill="#778D6C" fillOpacity="0.2" />
      <rect x="65" y="249" width="29" height="62" rx="12" fill="#7399A9" />
      <rect x="120" y="249" width="29" height="62" rx="12" fill="#7399A9" />
      <rect x="52" y="300" width="46" height="18" rx="9" fill="#795641" />
      <rect x="119" y="300" width="47" height="18" rx="9" fill="#795641" />
      <path
        d="M66 189C40.6667 209 30.3333 229 35 249M148 188C168 206.667 177.667 226 177 246"
        strokeWidth="23"
        stroke={look.skin}
      />
      <circle cx="35.5" cy="248.5" r="11.5" fill={look.skin} />
      <circle cx="176.5" cy="245.5" r="11.5" fill={look.skin} />
      <path
        d="M66 168C93.3333 160.667 120.333 161 147 169L163 259C125 269 87.6667 268.667 51 258L66 168Z"
        fill={look.sweater}
      />
      <ellipse cx="105" cy="222.5" rx="20" ry="17.5" fill={look.patch} />
      <rect x="93" y="137" width="28" height="42" rx="12" fill={look.skin} />
      {look.hair === "puffs" && (
        <>
          <ellipse cx="45" cy="59.5" rx="35" ry="37.5" fill="#523E32" />
          <ellipse cx="166" cy="60.5" rx="34" ry="37.5" fill="#523E32" />
        </>
      )}
      <ellipse cx="108" cy="85.5" rx="74" ry="75.5" fill="#523E32" />
      <ellipse cx="43" cy="110" rx="13" ry="19" fill={look.skin} />
      <ellipse cx="177" cy="110" rx="13" ry="19" fill={look.skin} />
      <rect x="45" y="42" width="130" height="124" rx="53" fill={look.skin} />
      <path
        d={
          look.hair === "puffs"
            ? "M40 77C43.3333 28.3333 68.3333 10 115 22C161.667 17.3333 183 36.6667 179 80C157 72.6667 142.333 60.3333 135 43C117 64.3333 85.3333 75.6667 40 77Z"
            : "M37 73C35 29.6667 57.3333 10.6667 104 16C153.333 8 178.667 28 180 76C163.333 74.6667 150.333 64.6667 141 46C120.333 63.3333 85.6667 72.3333 37 73Z"
        }
        fill="#523E32"
      />
      <path
        d="M65 81C75 77 84 77 92 81M117 81C128.333 77 138.333 76.6667 147 80"
        strokeWidth="4"
        stroke="#523E32"
      />
      <clipPath id={clipId}>
        <ellipse cx="79.5" cy="101.5" rx="17.5" ry="14.5" />
        <ellipse cx="131.5" cy="101.5" rx="17.5" ry="14.5" />
      </clipPath>
      <ellipse cx="79.5" cy="101.5" rx="17.5" ry="14.5" fill="white" />
      <ellipse cx="131.5" cy="101.5" rx="17.5" ry="14.5" fill="white" />
      <g clipPath={`url(#${clipId})`}>
        <g className="pf-pupils" style={{ transform: pupil }}>
          <ellipse cx="79.5" cy="103" rx="6" ry="8" fill="#523E32" />
          <ellipse cx="131.5" cy="103" rx="6" ry="8" fill="#523E32" />
          <ellipse cx="78.5" cy="99.5" rx="2" ry="2.5" fill="white" />
          <ellipse cx="130.5" cy="99.5" rx="2" ry="2.5" fill="white" />
        </g>
      </g>
      <ellipse cx="65" cy="124" rx="11" ry="6" fill="#D98D73" fillOpacity="0.56" />
      <ellipse cx="154.5" cy="124" rx="10.5" ry="6" fill="#D98D73" fillOpacity="0.56" />
      <path
        d="M112 108L119 121L110 123M96 138C106 146 116.667 145.333 128 136"
        strokeWidth="3"
        stroke="#795641"
      />
      {look.hair === "clip" && (
        <rect x="47" y="60" width="24" height="7" rx="3" fill="#E9B952" />
      )}
    </svg>
  )
}

function StarMark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 88 88" width={size} height={size} aria-hidden="true">
      {svgIcons.star}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Shared chrome                                                      */
/* ------------------------------------------------------------------ */

function Brand({ onHome }: { onHome: () => void }) {
  return (
    <button className="flow-brand" type="button" onClick={onHome}>
      <img src={asset("b7e07.svg")} alt="" />
      <span>Look &amp; Discover</span>
    </button>
  )
}

/** A draining bar; give it a new key to restart it. */
function TimeBar({ ms }: { ms: number }) {
  return (
    <div className="pf-timebar" aria-hidden="true">
      <i style={{ animationDuration: `${ms}ms` }} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Eye tracking (optional)                                            */
/* ------------------------------------------------------------------ */

type Sample = { x: number; y: number; t: number }
type GazeStore = { on: boolean; samples: Sample[] }
type Box = { l: number; r: number; t: number; b: number }

type GazeStats = {
  target: number
  face: number
  dis: number
  other: number
  n: number
  first: string
  lat: number | null
  tr: number
  score: number
  lowQ: boolean
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type WebGazer = any
const getWebGazer = (): WebGazer =>
  (window as unknown as { webgazer?: WebGazer }).webgazer

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

const loadWebGazer = () =>
  new Promise<boolean>((ok) => {
    if (getWebGazer()) return ok(true)
    const script = document.createElement("script")
    script.src = WEBGAZER_URL
    script.onload = () => ok(!!getWebGazer())
    script.onerror = () => ok(false)
    document.head.appendChild(script)
    setTimeout(() => ok(false), 10000)
  })

const showVideo = (visible: boolean) => {
  const wg = getWebGazer()
  ;[
    "showVideoPreview",
    "showVideo",
    "showFaceOverlay",
    "showFaceFeedbackBox",
  ].forEach((name) => {
    try {
      wg?.[name]?.(visible)
    } catch {
      /* not supported in this version */
    }
  })
}

/**
 * WebGazer trains on every click and mouse move by default. Keep that on
 * only while the child is tapping calibration stars; afterwards, stray
 * mouse movement would teach it the wrong thing.
 */
const setLearning = (on: boolean) => {
  try {
    const wg = getWebGazer()
    if (on) wg?.addMouseEventListeners?.()
    else wg?.removeMouseEventListeners?.()
  } catch {
    /* not supported in this version */
  }
}

/** Forget earlier calibration so a retry starts fresh. */
const resetCalibration = () => {
  try {
    getWebGazer()?.clearData?.()
  } catch {
    /* not supported in this version */
  }
}

const stopWebGazer = () => {
  try {
    getWebGazer()?.end()
  } catch {
    /* already stopped */
  }
}

async function startWebGazer(store: GazeStore) {
  try {
    if (!(await loadWebGazer())) return false
    const wg = getWebGazer()
    wg.setRegression?.("ridge")
    wg.saveDataAcrossSessions?.(false)
    wg.showPredictionPoints?.(false)
    wg.setGazeListener((d: { x: number; y: number } | null) => {
      if (d && store.on) store.samples.push({ x: d.x, y: d.y, t: performance.now() })
    })
    await Promise.race([
      wg.begin(),
      sleep(15000).then(() => {
        throw new Error("timeout")
      }),
    ])
    wg.setVideoViewerSize?.(240, 180)
    showVideo(true)
    return true
  } catch {
    stopWebGazer()
    return false
  }
}

const boxOf = (el: Element): Box => {
  const b = el.getBoundingClientRect()
  const m = 45
  return { l: b.left - m, r: b.right + m, t: b.top - m, b: b.bottom + m }
}
const inBox = (p: Sample, r: Box) =>
  p.x >= r.l && p.x <= r.r && p.y >= r.t && p.y <= r.b

function analyze(
  samples: Sample[],
  rc: { t: Box; f: Box; d: Box[] },
  t0: number,
  cue: number,
): GazeStats {
  const z = { target: 0, face: 0, dis: 0, other: 0 }
  let first: string | null = null
  let lat: number | null = null
  let tr = 0
  let prev: string | null = null
  samples.forEach((p, i) => {
    const dt = Math.min((samples[i + 1] ? samples[i + 1].t : p.t + 100) - p.t, 200)
    const k: keyof typeof z = inBox(p, rc.t)
      ? "target"
      : rc.d.some((d) => inBox(p, d))
        ? "dis"
        : inBox(p, rc.f)
          ? "face"
          : "other"
    z[k] += dt
    if (k !== "other") {
      if (!first) first = k
      if (prev && k !== prev) tr++
      prev = k
    }
    if (k === "target" && lat == null) lat = p.t - t0
  })
  let score = Math.round(Math.min(1, (z.target + z.face * 0.5) / (cue * 0.5)) * 100)
  if (z.dis >= RED_MS) score = Math.max(0, score - RED_PENALTY)
  return {
    ...z,
    n: samples.length,
    first: first || "elsewhere",
    lat,
    tr,
    score,
    lowQ: samples.length < cue / 150,
  }
}

/* ------------------------------------------------------------------ */
/* Rounds                                                             */
/* ------------------------------------------------------------------ */

type Placed = { e: ObjectName; n: string; p: Point }
type Scene = { objs: Placed[]; ti: number; dis: Placed[]; act: Placed[] }

type Choice = { id: string; label: string; icon: ReactNode }
type Question = { key: QuestionKey; q: string; choices: Choice[]; answer: string }

type QuestionResult = { k: QuestionKey; ok: boolean; rt: number | null }
type LevelLog = { li: number; qs: QuestionResult[]; g: GazeStats | null }

const objChoice = ([e, n]: [ObjectName, string]): Choice => ({
  id: e,
  label: n,
  icon: <ObjectIcon name={e} />,
})

function makeScene(li: number): Scene {
  const level = LEVELS[li]
  const act = level.act
    ? pick(ACTIVITIES, 2).map(([e, n], i) => ({ e, n, p: level.act![i] }))
    : []
  const objs = pick(
    POOL.filter(([e]) => !act.some((a) => a.e === e)),
    level.pos.length,
  ).map(([e, n], i) => ({ e, n, p: level.pos[i] }))
  const dis = level.dis.map((p, i) => {
    const [e, n] = MOVERS[i % 2]
    return { e, n, p }
  })
  return { objs, ti: Math.floor(Math.random() * objs.length), dis, act }
}

function buildQuestions(li: number, scene: Scene): Question[] {
  const level = LEVELS[li]
  const hero = HEROES[level.hero]
  const target = scene.objs[scene.ti]
  const inScene = [...scene.objs, ...scene.act].map((o) => o.e)
  const out = POOL.filter(([e]) => !inScene.includes(e))
  const others: [ObjectName, string][] = [
    ...scene.objs.filter((_, i) => i !== scene.ti).map((o) => [o.e, o.n] as [ObjectName, string]),
    ...out,
  ]

  const kid = (i: number): Question => {
    const a = scene.act[i]
    const label = ACTIVITIES.find(([e]) => e === a.e)![1]
    return {
      key: i ? "kid1" : "kid0",
      q: `What was the child on the ${i ? "right" : "left"} doing?`,
      choices: shuffle([
        objChoice([a.e, label]),
        ...pick(ACTIVITIES.filter(([e]) => e !== a.e), 5).map(objChoice),
      ]),
      answer: a.e,
    }
  }

  const build: Record<QuestionKey, () => Question> = {
    gaze: () => ({
      key: "gaze",
      q: `What was ${hero.name} looking at?`,
      choices: shuffle([objChoice([target.e, target.n]), ...pick(others, 5).map(objChoice)]),
      answer: target.e,
    }),
    color: () => ({
      key: "color",
      q: `What color was ${hero.name}’s sweater?`,
      choices: shuffle(
        COLORS.map(([name, hex]) => ({
          id: name,
          label: name,
          icon: <span className="pf-swatch" style={{ background: hex }} />,
        })),
      ),
      answer: hero.color,
    }),
    rec: () => {
      const o = pick(scene.objs, 1)[0]
      return {
        key: "rec",
        q: "Which of these was in the picture?",
        choices: shuffle([objChoice([o.e, o.n]), ...pick(out, 5).map(objChoice)]),
        answer: o.e,
      }
    },
    mov: () => {
      const mover = scene.dis[0]
      return {
        key: "mov",
        q: "What was wiggling around?",
        choices: shuffle([
          objChoice([mover.e, mover.n]),
          ...pick(
            MOVERS.filter(([e]) => !scene.dis.some((d) => d.e === e)),
            5,
          ).map(objChoice),
        ]),
        answer: mover.e,
      }
    },
    cnt: () => {
      const n = level.people.length + scene.act.length
      return {
        key: "cnt",
        q: `Not counting ${hero.name}, how many children were in the picture?`,
        choices: [1, 2, 3, 4, 5, 6].map((k) => ({
          id: String(k),
          label: String(k),
          icon: <span className="pf-number">{k}</span>,
        })),
        answer: String(n),
      }
    },
    kid0: () => kid(0),
    kid1: () => kid(1),
  }

  return level.order.map((k) => build[k]())
}

function Round({
  li,
  stars,
  onStar,
  gazeOn,
  gazeStore,
  onDone,
  onHome,
}: {
  li: number
  stars: number
  onStar: () => void
  gazeOn: boolean
  gazeStore: GazeStore
  onDone: (log: LevelLog) => void
  onHome: () => void
}) {
  const level = LEVELS[li]
  const hero = HEROES[level.hero]
  const [scene] = useState(() => makeScene(li))
  const [questions] = useState(() => buildQuestions(li, scene))
  const [phase, setPhase] = useState<"meet" | "look" | "think" | "quiz">("meet")
  const [turn, setTurn] = useState<{ x: number; y: number; rot: number } | null>(null)
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const heroRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef<HTMLSpanElement>(null)
  const disRefs = useRef<(HTMLSpanElement | null)[]>([])
  const results = useRef<QuestionResult[]>([])
  const gazeStats = useRef<GazeStats | null>(null)
  const answered = useRef(false)
  const askedAt = useRef(0)

  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const onStarRef = useRef(onStar)
  onStarRef.current = onStar

  // Meet → look (character turns after 2s) → think → questions
  useEffect(() => {
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    let rc: { t: Box; f: Box; d: Box[] } | null = null
    let t0 = 0

    at(MEET_MS, () => setPhase("look"))
    at(MEET_MS + TURN_MS, () => {
      const heroEl = heroRef.current
      const targetEl = targetRef.current
      if (!heroEl || !targetEl) return
      const hb = heroEl.getBoundingClientRect()
      const tb = targetEl.getBoundingClientRect()
      // Aim from between the eyes (about 31% down the figure).
      const dx = tb.left + tb.width / 2 - (hb.left + hb.width / 2)
      const dy = tb.top + tb.height / 2 - (hb.top + hb.height * 0.31)
      const m = Math.hypot(dx, dy) || 1
      setTurn({ x: dx / m, y: dy / m, rot: (dx / m) * 6 })

      const face = boxOf(heroEl)
      face.b -= (face.b - face.t) * 0.5
      rc = {
        t: boxOf(targetEl),
        f: face,
        d: disRefs.current.filter((el): el is HTMLSpanElement => !!el).map(boxOf),
      }
      gazeStore.samples = []
      t0 = performance.now()
      gazeStore.on = true
    })
    at(MEET_MS + level.look, () => {
      gazeStore.on = false
      if (gazeOn && rc) {
        gazeStats.current = analyze(gazeStore.samples, rc, t0, level.look - TURN_MS)
      }
      setPhase("think")
    })
    at(MEET_MS + level.look + THINK_MS, () => setPhase("quiz"))

    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      gazeStore.on = false
    }
  }, [gazeOn, gazeStore, level.look])

  const question = questions[qi]

  const answer = (i: number) => {
    if (answered.current) return
    answered.current = true
    const ok = i >= 0 && question.choices[i].id === question.answer
    if (ok) onStarRef.current()
    setPicked(i)
    setFeedback(i < 0 ? "Time’s up! On to the next one." : ok ? "Great job!" : "Good try!")
    results.current.push({
      k: question.key,
      ok,
      rt: i < 0 ? null : performance.now() - askedAt.current,
    })
    window.setTimeout(() => {
      if (qi === questions.length - 1) {
        onDoneRef.current({ li, qs: results.current, g: gazeStats.current })
      } else {
        answered.current = false
        setPicked(null)
        setFeedback(null)
        setQi(qi + 1)
      }
    }, 1000)
  }
  const answerRef = useRef(answer)
  answerRef.current = answer

  useEffect(() => {
    if (phase !== "quiz") return
    askedAt.current = performance.now()
    const timer = window.setTimeout(() => answerRef.current(-1), QUESTION_MS)
    return () => window.clearTimeout(timer)
  }, [phase, qi])

  const message =
    phase === "meet"
      ? `Look and follow ${hero.name}’s eyes!`
      : phase === "look"
        ? `Follow ${hero.name}’s eyes`
        : phase === "think"
          ? "Picture it in your mind…"
          : feedback ?? question.q

  const barKey = phase === "quiz" ? `quiz-${qi}` : phase
  const barMs =
    phase === "meet"
      ? MEET_MS
      : phase === "look"
        ? level.look
        : phase === "quiz"
          ? QUESTION_MS
          : 0

  return (
    <section className="activity-screen pf-round">
      <header className="activity-header">
        <div className="activity-title">
          <span>{li + 1}</span>
          <div>
            <strong>{level.title}</strong>
            <small>Level {li + 1} of 3</small>
          </div>
        </div>
        <div className="step-progress pf-qdots" aria-label="Question progress">
          {questions.map((_, k) => (
            <span
              key={k}
              className={
                phase !== "quiz" ? "" : k < qi ? "done" : k === qi ? "active" : ""
              }
            />
          ))}
        </div>
        <div className="round-timer pf-stars" aria-label={`${stars} stars`}>
          <StarMark size={20} />
          <span>{stars}</span>
        </div>
      </header>

      {phase === "quiz" && <p className="picture-mind">QUESTION {qi + 1} OF {questions.length}</p>}
      <h1 className={phase === "quiz" ? "pf-question" : "scene-question"} aria-live="polite">
        {message}
      </h1>
      <div className="pf-bar-wrap">{barMs > 0 && <TimeBar key={barKey} ms={barMs} />}</div>

      {(phase === "meet" || phase === "look") && (
        <div className={`pf-stage pf-${level.scene} ${level.scene === "cartoon" ? "cartoon-scene" : ""}`}>
          <div className="scene-sun" />
          <span className="cartoon-cloud pf-cloud-a" />
          <span className="cartoon-cloud pf-cloud-b" />
          <div className="scene-hills" />
          {level.scene === "garden" && <div className="pf-flowerbed" />}

          {level.people.map((p, i) => (
            <div key={i} className="pf-person" style={{ left: `${p[0]}%`, top: `${p[1]}%` }}>
              <Character look={PEOPLE[(i + li) % PEOPLE.length]} />
            </div>
          ))}

          <div className={`pf-reveal ${phase === "look" ? "shown" : ""}`}>
            {scene.objs.map((o, i) => (
              <span
                key={o.e}
                ref={i === scene.ti ? targetRef : undefined}
                className="pf-obj"
                style={{ left: `${o.p[0]}%`, top: `${o.p[1]}%` }}
              >
                <span className={li > 1 ? "pf-bob" : ""}>
                  <ObjectIcon name={o.e} />
                </span>
              </span>
            ))}
            {scene.dis.map((d, i) => (
              <span
                key={d.e}
                ref={(el) => {
                  disRefs.current[i] = el
                }}
                className="pf-obj pf-small"
                style={{ left: `${d.p[0]}%`, top: `${d.p[1]}%` }}
              >
                <span className="pf-float">
                  <ObjectIcon name={d.e} />
                </span>
              </span>
            ))}
            {scene.act.map((a, i) => (
              <div
                key={a.e}
                className="pf-person pf-kid"
                style={{ left: `${a.p[0]}%`, top: `${a.p[1]}%` }}
              >
                <Character look={PEOPLE[(i + 2) % PEOPLE.length]} />
                <span className="pf-kid-item">
                  <ObjectIcon name={a.e} />
                </span>
              </div>
            ))}
          </div>

          {phase === "meet" && <div className="pf-halo" />}
          <div
            ref={heroRef}
            className="pf-hero"
            style={{ transform: `translate(-50%, -50%) rotate(${turn?.rot ?? 0}deg)` }}
          >
            <Character look={hero} gaze={turn} />
          </div>
          {phase === "meet" && (
            <div className="pf-callout">
              <svg viewBox="0 0 120 60" width="64" aria-hidden="true">
                <path d="M0 30L45 0V20H120V40H45V60Z" fill="#edb541" />
              </svg>
              <strong>This is {hero.name}!</strong>
            </div>
          )}
        </div>
      )}

      {phase === "think" && (
        <div className="pf-think">
          <span className="pf-think-cloud" />
          <strong>Think…</strong>
        </div>
      )}

      {phase === "quiz" && (
        <div
          className={`answer-grid pf-answers ${
            question.choices.length <= 4 ? "pf-two" : ""
          }`}
        >
          {question.choices.map((c, i) => {
            const correct = picked !== null && i === picked && c.id === question.answer
            return (
              <button
                key={c.id}
                type="button"
                disabled={picked !== null}
                className={`answer-card ${correct ? "selected pf-correct" : ""} ${
                  picked !== null && i === picked && !correct ? "pf-tried" : ""
                }`}
                onClick={() => answer(i)}
              >
                {c.icon}
                <strong>{c.label}</strong>
              </button>
            )
          })}
        </div>
      )}

      <div className="activity-actions">
        <p className="observation-hint">
          {phase === "quiz"
            ? "Choose one answer before the bar runs out."
            : "Watch the face, then notice the whole scene."}
        </p>
        <button className="quiet-link" type="button" onClick={onHome}>
          Leave game
        </button>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Main flow                                                          */
/* ------------------------------------------------------------------ */

type Screen =
  | "welcome"
  | "grownups"
  | "calibrate"
  | "check"
  | "map"
  | "intro"
  | "round"
  | "complete"
  | "results"

export default function LookDiscover({ onExit }: { onExit: () => void }) {
  const [screen, setScreen] = useState<Screen>("welcome")
  const [age, setAge] = useState("6")
  const [consent, setConsent] = useState(false)
  const [cameraNote, setCameraNote] = useState("")
  const [starting, setStarting] = useState(false)
  const [gazeOn, setGazeOn] = useState(false)
  const [level, setLevel] = useState(0)
  const [stars, setStars] = useState(0)
  const [log, setLog] = useState<LevelLog[]>([])
  const [accuracy, setAccuracy] = useState<Accuracy | null>(null)
  const gazeStore = useRef<GazeStore>({ on: false, samples: [] }).current

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [screen, level])

  useEffect(() => () => stopWebGazer(), [])

  useEffect(() => {
    if (screen !== "intro") return
    const timer = window.setTimeout(() => setScreen("round"), INTRO_MS)
    return () => window.clearTimeout(timer)
  }, [screen, level])

  const goHome = () => {
    stopWebGazer()
    setGazeOn(false)
    setAccuracy(null)
    setStars(0)
    setLog([])
    setLevel(0)
    setStarting(false)
    setCameraNote("")
    setScreen("welcome")
  }

  const begin = async (camera: boolean) => {
    setStars(0)
    setLog([])
    setLevel(0)
    setGazeOn(false)
    setAccuracy(null)
    if (!camera) {
      setScreen("map")
      return
    }
    setStarting(true)
    setCameraNote("Starting camera…")
    const ok = await startWebGazer(gazeStore)
    setStarting(false)
    if (!ok) {
      setCameraNote("The camera isn’t available here, so we’ll play with taps only.")
      await sleep(2200)
      setScreen("map")
      return
    }
    setGazeOn(true)
    setScreen("calibrate")
  }

  const finishLevel = (entry: LevelLog) => {
    setLog((current) => [...current.filter((x) => x.li !== entry.li), entry])
    if (entry.li < LEVELS.length - 1) {
      setLevel(entry.li + 1)
      setScreen("intro")
    } else {
      stopWebGazer()
      setScreen("complete")
    }
  }

  return (
    <main className={`flow-app screen-${screen}`}>
      {screen === "welcome" && (
        <section className="welcome-screen">
          <header className="welcome-header">
            <div className="little-adventures">
              <img src={asset("b7e07.svg")} alt="" />
              <span>LITTLE ADVENTURES</span>
            </div>
            <div className="welcome-links">
              <button type="button" className="text-link" onClick={onExit}>
                ← All games
              </button>
              <button type="button" className="text-link" onClick={() => setScreen("grownups")}>
                Grown-ups
              </button>
            </div>
          </header>
          <div className="welcome-content">
            <div className="welcome-copy">
              <p className="flow-eyebrow">A playful attention screening activity</p>
              <h1>
                Look &amp;
                <br />
                Discover
              </h1>
              <p>
                A friend looks at something in the picture. Then the picture
                disappears. Can you remember what they were looking at?
              </p>
              <div className="screening-note">
                <strong>For families:</strong> This activity can notice patterns
                worth discussing. It does not diagnose autism, ADHD, or any
                health condition.
              </div>
              <button className="flow-button" type="button" onClick={() => setScreen("grownups")}>
                Start the screening game <span>→</span>
              </button>
              <small>For ages 4–10 · About 4 minutes · A grown-up should stay nearby</small>
            </div>
            <div className="welcome-art" aria-label="Leo playing outside">
              <div className="welcome-sun" />
              <div className="welcome-hill" />
              <ObjectIcon name="kite" />
              <img className="welcome-character" src={asset("5cee1.svg")} alt="Leo" />
              <ObjectIcon name="ball" />
            </div>
          </div>
          <footer className="welcome-values">
            <span>Follow a look</span>
            <span>Remember the picture</span>
            <span>Share results with a professional</span>
          </footer>
        </section>
      )}

      {screen === "grownups" && (
        <section className="guide-screen">
          <header className="guide-header">
            <button className="back-link" type="button" onClick={goHome}>
              ← Back to the game
            </button>
            <span className="camera-note">Camera optional · stays on this device</span>
          </header>
          <div className="guide-intro">
            <div>
              <h1>Before your little adventure</h1>
              <p>Screening concept—not a diagnostic or medical test.</p>
            </div>
            <p>
              For ages 4–10: a character looks at one object, the scene
              disappears, and your child answers what it was looking at plus a
              few memory questions. Three levels get gradually busier.
            </p>
          </div>
          <div className="guide-grid">
            <article className="guide-card">
              <h2>Set up together</h2>
              <label className="pf-age">
                Child’s age
                <select value={age} onChange={(e) => setAge(e.target.value)}>
                  {[4, 5, 6, 7, 8, 9, 10].map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  I’m the parent or guardian. I understand this is a screening
                  game, not a diagnosis. If the camera is used, video is
                  processed on this device and is not recorded or saved.
                </span>
              </label>
            </article>
            <article className="guide-card calibration">
              <h2>Three levels</h2>
              <div className="calibration-path">
                {LEVELS.map((lv, index) => (
                  <span key={lv.title} title={lv.title}>
                    {index + 1}
                  </span>
                ))}
              </div>
              <p>
                With the camera on, webcam eye tracking estimates where your
                child looks (the face, the target, or moving distractions).
                Without it, only answers and response times are recorded.
              </p>
            </article>
          </div>
          <article className="research-note">
            <strong>IMPORTANT · FOR GROWN-UPS</strong>
            <div>
              <p>
                A single game cannot identify autism or ADHD. Similar results
                can reflect age, tiredness, motor speed, language, anxiety,
                vision, or simple interest.
              </p>
              <p>
                Webcam eye tracking is far less precise than clinical
                equipment. Results stay on this device and reset when the page
                is refreshed.
              </p>
              <p>
                If you have developmental concerns, share specific everyday
                observations with your child’s pediatrician, school team, or a
                qualified specialist.
              </p>
            </div>
          </article>
          <div className="guide-footer">
            <span>{cameraNote || "Stay nearby. Follow your child’s lead."}</span>
            <div className="pf-start-buttons">
              <button
                className="flow-button pf-secondary"
                type="button"
                disabled={!consent || starting}
                onClick={() => begin(false)}
              >
                Play without camera
              </button>
              <button
                className="flow-button"
                type="button"
                disabled={!consent || starting}
                onClick={() => begin(true)}
              >
                Play with camera →
              </button>
            </div>
          </div>
        </section>
      )}

      {screen === "calibrate" && (
        <Calibration
          onDone={() => {
            setLearning(false)
            showVideo(false)
            setScreen("check")
          }}
        />
      )}

      {screen === "check" && (
        <AccuracyCheck
          gazeStore={gazeStore}
          onContinue={(result) => {
            setAccuracy(result)
            setScreen("map")
          }}
          onRecalibrate={() => {
            resetCalibration()
            setLearning(true)
            showVideo(true)
            setScreen("calibrate")
          }}
          onTapsOnly={() => {
            stopWebGazer()
            setGazeOn(false)
            setAccuracy(null)
            setScreen("map")
          }}
        />
      )}

      {screen === "map" && (
        <section className="map-screen">
          <header className="flow-header">
            <button className="back-link" type="button" onClick={goHome}>
              ← Home
            </button>
            <Brand onHome={goHome} />
            <span className="map-duration">{gazeOn ? "Camera on" : "Taps only"}</span>
          </header>
          <div className="map-heading">
            <h1>Three levels to explore</h1>
            <p>Each level gets a little busier. We’ll start with Sam.</p>
          </div>
          <div className="chapter-grid">
            {LEVELS.map((lv, i) => (
              <div key={lv.title} className={`chapter-card ${i === 0 ? "ready" : ""}`}>
                <span className="chapter-number">{i + 1}</span>
                <span className="chapter-state">{i === 0 ? "START HERE" : `LEVEL ${i + 1}`}</span>
                <span className="chapter-object">
                  <img className="pf-map-hero" src={asset(HEROES[lv.hero].asset)} alt="" />
                </span>
                <strong>{lv.title}</strong>
                <small>{lv.subtitle}</small>
                {i === 0 && <em>Meet Sam →</em>}
              </div>
            ))}
          </div>
          <button
            className="flow-button map-start"
            type="button"
            onClick={() => {
              setLevel(0)
              setScreen("intro")
            }}
          >
            Start level 1 →
          </button>
          <p className="map-footnote">Each question has a short timer. There are no wrong ways to play.</p>
        </section>
      )}

      {screen === "intro" && (
        <section className="antisaccade-screen">
          <header className="challenge-header">
            <Brand onHome={goHome} />
            <span>
              Level {level + 1} of {LEVELS.length}
            </span>
          </header>
          <div className="challenge-intro">
            <p className="picture-mind">LEVEL {level + 1}</p>
            <h1>{LEVELS[level].title}</h1>
            <img className="pf-intro-hero" src={asset(HEROES[LEVELS[level].hero].asset)} alt="" />
            <p>{LEVELS[level].tip}</p>
            <TimeBar key={`intro-${level}`} ms={INTRO_MS} />
          </div>
        </section>
      )}

      {screen === "round" && (
        <Round
          key={level}
          li={level}
          stars={stars}
          onStar={() => setStars((s) => s + 1)}
          gazeOn={gazeOn}
          gazeStore={gazeStore}
          onDone={finishLevel}
          onHome={goHome}
        />
      )}

      {screen === "complete" && (
        <Completion stars={stars} onAgain={goHome} onGrownups={() => setScreen("results")} />
      )}

      {screen === "results" && (
        <ResultsScreen
          age={age}
          gazeOn={gazeOn}
          accuracy={accuracy}
          log={log}
          stars={stars}
          onHome={goHome}
          onReplay={() => {
            setStars(0)
            setLog([])
            setLevel(0)
            setGazeOn(false)
            setScreen("map")
          }}
        />
      )}
    </main>
  )
}

function Calibration({ onDone }: { onDone: () => void }) {
  const points: Point[] = [
    [10, 14],
    [90, 14],
    [50, 50],
    [10, 88],
    [90, 88],
  ]
  const [taps, setTaps] = useState(points.map(() => 3))

  useEffect(() => {
    if (taps.every((n) => n === 0)) onDone()
  }, [taps, onDone])

  return (
    <section className="pf-calibrate">
      <p className="picture-mind">WARM-UP</p>
      <h1>Look at each star and tap it 3 times!</h1>
      <p className="pf-calibrate-note">Grown-up: keep the child’s face in the camera view.</p>
      {points.map((p, i) =>
        taps[i] > 0 ? (
          <button
            key={i}
            type="button"
            className="pf-star-btn"
            aria-label={`Calibration star ${i + 1}`}
            style={{ left: `${p[0]}%`, top: `${p[1]}%`, opacity: 0.3 + taps[i] * 0.25 }}
            onClick={() => setTaps((t) => t.map((n, k) => (k === i ? n - 1 : n)))}
          >
            <StarMark size={56} />
          </button>
        ) : null,
      )}
    </section>
  )
}

type Accuracy = { errorPx: number; rating: "good" | "fair" | "poor" }

const CHECK_MS = 3000
const CHECK_SKIP_MS = 1000 // ignore the first second while the eyes settle
const CHECK_MIN_SAMPLES = 8

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

/** After calibration: the child looks at one dot and we measure how far off the estimates land. */
function AccuracyCheck({
  gazeStore,
  onContinue,
  onRecalibrate,
  onTapsOnly,
}: {
  gazeStore: GazeStore
  onContinue: (result: Accuracy) => void
  onRecalibrate: () => void
  onTapsOnly: () => void
}) {
  const [phase, setPhase] = useState<"ready" | "measuring" | "done">("ready")
  const [result, setResult] = useState<
    (Accuracy & { x: number; y: number }) | null
  >(null)
  const dotRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (phase !== "measuring") return
    gazeStore.samples = []
    gazeStore.on = true
    const start = performance.now()
    const timer = window.setTimeout(() => {
      gazeStore.on = false
      const b = dotRef.current?.getBoundingClientRect()
      const cx = b ? b.left + b.width / 2 : window.innerWidth / 2
      const cy = b ? b.top + b.height / 2 : window.innerHeight / 2
      const samples = gazeStore.samples.filter((s) => s.t - start >= CHECK_SKIP_MS)
      if (samples.length < CHECK_MIN_SAMPLES) {
        setResult(null)
      } else {
        const errorPx = Math.round(median(samples.map((s) => Math.hypot(s.x - cx, s.y - cy))))
        const scale = Math.min(window.innerWidth, window.innerHeight)
        setResult({
          errorPx,
          rating: errorPx <= scale * 0.15 ? "good" : errorPx <= scale * 0.3 ? "fair" : "poor",
          x: median(samples.map((s) => s.x)),
          y: median(samples.map((s) => s.y)),
        })
      }
      setPhase("done")
    }, CHECK_MS)
    return () => {
      window.clearTimeout(timer)
      gazeStore.on = false
    }
  }, [phase, gazeStore])

  const heading =
    phase === "ready"
      ? "One quick check"
      : phase === "measuring"
        ? "Keep looking at the dot!"
        : !result
          ? "We couldn’t see the eyes"
          : result.rating === "good"
            ? "Eye tracking looks good"
            : result.rating === "fair"
              ? "Eye tracking is a little off"
              : "Eye tracking is quite far off"

  return (
    <section className="pf-calibrate pf-check">
      <p className="picture-mind">CAMERA CHECK</p>
      <h1>{heading}</h1>

      {phase === "ready" && (
        <>
          <p className="pf-calibrate-note">
            Look at the dot in the middle of the screen until it disappears.
            Try to keep your head still.
          </p>
          <button className="flow-button" type="button" onClick={() => setPhase("measuring")}>
            Show the dot
          </button>
        </>
      )}

      {phase === "measuring" && <span ref={dotRef} className="pf-check-dot" />}

      {phase === "done" && (
        <>
          <p className="pf-calibrate-note">
            {!result
              ? "The camera didn’t pick up enough readings. Check the lighting and that the child’s face is in view, then calibrate again."
              : `Grown-up: estimates landed about ${result.errorPx} px from the dot. ${
                  result.rating === "good"
                    ? "That’s good for a webcam."
                    : result.rating === "fair"
                      ? "Usable, but gaze numbers will be rough."
                      : "Gaze numbers would be unreliable. Calibrating again is recommended."
                }`}
          </p>
          {result && (
            <div className="pf-check-preview" aria-hidden="true">
              <span className="pf-check-target" />
              <span
                className="pf-check-estimate"
                style={{
                  left: `${Math.min(100, Math.max(0, (result.x / window.innerWidth) * 100))}%`,
                  top: `${Math.min(100, Math.max(0, (result.y / window.innerHeight) * 100))}%`,
                }}
              />
            </div>
          )}
          {result && (
            <p className="pf-calibrate-note">
              <small>Red dot: where the dot was · Green ring: where the camera thought they looked</small>
            </p>
          )}
          <div className="pf-check-actions">
            {result && result.rating !== "poor" ? (
              <>
                <button className="flow-button" type="button" onClick={() => onContinue(result)}>
                  Continue →
                </button>
                <button className="quiet-link" type="button" onClick={onRecalibrate}>
                  Calibrate again
                </button>
              </>
            ) : (
              <>
                <button className="flow-button" type="button" onClick={onRecalibrate}>
                  Calibrate again
                </button>
                {result && (
                  <button className="quiet-link" type="button" onClick={() => onContinue(result)}>
                    Continue anyway
                  </button>
                )}
              </>
            )}
            <button className="quiet-link" type="button" onClick={onTapsOnly}>
              Play without camera
            </button>
          </div>
        </>
      )}
    </section>
  )
}

function Completion({
  stars,
  onAgain,
  onGrownups,
}: {
  stars: number
  onAgain: () => void
  onGrownups: () => void
}) {
  const [gate, setGate] = useState<{ a: number; b: number } | null>(null)
  const [value, setValue] = useState("")
  const confetti = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: Math.random() * 96,
        duration: 3 + Math.random() * 3,
        delay: Math.random() * 2,
        color: ["#edb541", "#c97756", "#477759", "#7399A9", "#7fa16c"][i % 5],
        round: i % 3 === 0,
      })),
    [],
  )

  return (
    <section className="results-screen pf-complete">
      {confetti.map((c, i) => (
        <span
          key={i}
          className={`pf-confetti ${c.round ? "round" : ""}`}
          style={{
            left: `${c.left}%`,
            background: c.color,
            animationDuration: `${c.duration}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
      <div className="results-hero">
        <p className="picture-mind">ADVENTURE COMPLETE</p>
        <img className="pf-intro-hero" src={asset("5cee1.svg")} alt="" />
        <h1>You did it, superstar!</h1>
        <p className="pf-star-count">
          <StarMark size={40} /> {stars} stars
        </p>
        <p>Sam, Maya and Leo had so much fun playing with you.</p>
      </div>
      <div className="results-actions">
        <button className="flow-button" type="button" onClick={onAgain}>
          Play again
        </button>
        <button
          className="quiet-link"
          type="button"
          onClick={() =>
            setGate({
              a: 3 + Math.floor(Math.random() * 6),
              b: 4 + Math.floor(Math.random() * 5),
            })
          }
        >
          For grown-ups →
        </button>
      </div>
      {gate && (
        <form
          className="pf-gate"
          onSubmit={(e) => {
            e.preventDefault()
            if (Number(value) === gate.a + gate.b) onGrownups()
            else setValue("")
          }}
        >
          <span>
            Grown-ups: what is {gate.a} + {gate.b}?
          </span>
          <input
            type="number"
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Answer"
          />
          <button className="flow-button" type="submit">
            Open
          </button>
        </form>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Caregiver results                                                  */
/* ------------------------------------------------------------------ */

const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null)
const f1 = (x: number | null) => (x == null ? "—" : x.toFixed(1))
const pc = (x: number) => `${Math.round(x * 100)}%`

function ResultsScreen({
  age,
  gazeOn,
  accuracy,
  log,
  stars,
  onHome,
  onReplay,
}: {
  age: string
  gazeOn: boolean
  accuracy: Accuracy | null
  log: LevelLog[]
  stars: number
  onHome: () => void
  onReplay: () => void
}) {
  const lv = LEVELS.map((_, li) => {
    const e = log.find((x) => x.li === li) ?? { qs: [] as QuestionResult[], g: null }
    const qs = e.qs
    const gq = qs.filter((x) => x.k === "gaze")
    const rq = qs.filter((x) => x.k !== "gaze")
    const gs = e.g ? [e.g] : []
    const tot = gs.reduce((s, g) => s + g.target + g.face + g.dis + g.other, 0)
    return {
      n: gq.length,
      ok: gq.filter((x) => x.ok).length,
      rn: rq.length,
      bg: rq.filter((x) => x.ok).length,
      rt: avg(qs.filter((x) => x.ok && x.rt).map((x) => x.rt! / 1000)),
      tot,
      tg: gs.reduce((s, g) => s + g.target, 0),
      fc: gs.reduce((s, g) => s + g.face, 0),
      ds: gs.reduce((s, g) => s + g.dis, 0),
      lat: avg(gs.filter((g) => g.lat != null).map((g) => g.lat! / 1000)),
      sc: avg(gs.map((g) => g.score)),
      first: ["face", "target", "dis"].map((k) => gs.filter((g) => g.first === k).length),
      low: gs.filter((g) => g.lowQ).length,
    }
  })

  const T = lv.reduce(
    (a, l) => ({ tot: a.tot + l.tot, fc: a.fc + l.fc, ds: a.ds + l.ds, tg: a.tg + l.tg }),
    { tot: 0, fc: 0, ds: 0, tg: 0 },
  )
  const notes: string[] = []
  if (!gazeOn || !T.tot) {
    notes.push("Eye tracking was not active, so only answers and response times were recorded.")
  } else {
    if (accuracy)
      notes.push(
        accuracy.rating === "good"
          ? `Calibration check: estimates landed about ${accuracy.errorPx} px from the test dot, which is good for a webcam.`
          : `Calibration check: estimates landed about ${accuracy.errorPx} px from the test dot (${accuracy.rating}). Gaze zones may be mislabeled, so lean on the answers more than the gaze numbers.`,
      )
    const fs = T.fc / T.tot
    if (fs < 0.08)
      notes.push(
        `The characters’ faces received about ${pc(fs)} of estimated looking time. Attention to faces is one thing clinicians look at, but webcam estimates are rough and this alone means little.`,
      )
    if (T.ds / T.tot > 0.25)
      notes.push(
        `About ${pc(T.ds / T.tot)} of looking time went to moving distractions, mostly relevant to Levels 2 and 3.`,
      )
    if (lv.some((l) => l.low))
      notes.push(
        "Some rounds had few gaze readings (lighting, head movement or camera angle). Treat those gaze numbers with extra caution.",
      )
  }
  if (lv[0].n && lv[2].n && lv[2].ok / lv[2].n < lv[0].ok / lv[0].n - 0.3)
    notes.push(
      "Accuracy dropped noticeably from Level 1 to Level 3, which is expected as scenes get busier.",
    )

  const gazeTotal = lv.reduce((s, l) => s + l.ok, 0)
  const gazeAsked = lv.reduce((s, l) => s + l.n, 0)
  const memTotal = lv.reduce((s, l) => s + l.bg, 0)
  const memAsked = lv.reduce((s, l) => s + l.rn, 0)
  const allRt = avg(lv.map((l) => l.rt).filter((x): x is number => x != null))

  return (
    <section className="results-screen">
      <header className="results-header">
        <Brand onHome={onHome} />
        <span>Caregiver summary</span>
      </header>
      <div className="results-hero">
        <p className="picture-mind">FOR GROWN-UPS</p>
        <h1>A snapshot of today’s play</h1>
        <p>
          Age {age} · {new Date().toLocaleDateString()} ·{" "}
          {gazeOn ? "camera eye tracking on" : "taps only"}. These results describe
          this one short session. They are not a diagnosis and should never be
          used alone to label a child.
        </p>
      </div>
      <div className="results-metrics">
        <article>
          <small>FOLLOWING A LOOK</small>
          <strong>
            {gazeTotal} / {gazeAsked}
          </strong>
          <span>“what were they looking at?” answers</span>
        </article>
        <article>
          <small>MEMORY QUESTIONS</small>
          <strong>
            {memTotal} / {memAsked}
          </strong>
          <span>details remembered</span>
        </article>
        <article>
          <small>STARS EARNED</small>
          <strong>{stars}</strong>
          <span>{f1(allRt)} s average correct answer</span>
        </article>
      </div>

      <div className="pf-table-card">
        <table className="pf-table">
          <thead>
            <tr>
              <th />
              {LEVELS.map((l, i) => (
                <th key={l.title}>Level {i + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Correct gaze answers</td>
              {lv.map((l, i) => (
                <td key={i}>
                  {l.ok}/{l.n}
                </td>
              ))}
            </tr>
            <tr>
              <td>Avg answer time (s)</td>
              {lv.map((l, i) => (
                <td key={i}>{f1(l.rt)}</td>
              ))}
            </tr>
            <tr>
              <td>Memory questions</td>
              {lv.map((l, i) => (
                <td key={i}>
                  {l.bg}/{l.rn}
                </td>
              ))}
            </tr>
            {gazeOn && (
              <>
                <tr>
                  <td>Time to look at target (s)</td>
                  {lv.map((l, i) => (
                    <td key={i}>{f1(l.lat)}</td>
                  ))}
                </tr>
                <tr>
                  <td>Attention score (0–100)</td>
                  {lv.map((l, i) => (
                    <td key={i}>{l.sc == null ? "—" : Math.round(l.sc)}</td>
                  ))}
                </tr>
                <tr>
                  <td>First look: face / target / distractor</td>
                  {lv.map((l, i) => (
                    <td key={i}>{l.first.join(" / ")}</td>
                  ))}
                </tr>
              </>
            )}
          </tbody>
        </table>
        {gazeOn && T.tot > 0 && (
          <div className="pf-zones-wrap">
            <p className="result-label">LOOKING TIME ZONES (ALL LEVELS)</p>
            <div className="pf-zones">
              <i style={{ width: `${((T.fc + T.tg) / T.tot) * 100}%`, background: "#477759" }} />
              <i
                style={{
                  width: `${((T.tot - T.fc - T.ds - T.tg) / T.tot) * 100}%`,
                  background: "#edb541",
                }}
              />
              <i style={{ width: `${(T.ds / T.tot) * 100}%`, background: "#c97756" }} />
            </div>
            <small>
              Green: the character or the target · Yellow: elsewhere · Red:
              distractions (a {RED_PENALTY}-point deduction applies to a round’s
              score after {RED_MS / 1000}s on distractions; draft rule)
            </small>
          </div>
        )}
      </div>

      <div className="pf-notes">
        <p className="result-label">WHAT STOOD OUT</p>
        {(notes.length ? notes : ["Nothing unusual stood out in this session."]).map((n) => (
          <div key={n} className="concept-note">
            {n}
          </div>
        ))}
      </div>

      <ModelView lv={lv} T={T} gazeOn={gazeOn} />

      <div className="parent-synopsis">
        <article>
          <p className="result-label">WHAT THIS MAY REFLECT</p>
          <h2>Gaze-following, attention, and memory</h2>
          <p>
            The levels combine following another person’s gaze, visual
            attention, working memory, and ignoring moving distractions.
          </p>
          <p>
            Differences in these skills can occur in children with ADHD or
            autism, but they also occur in many children without either
            condition. Autism involves broader patterns in social communication
            and restricted or repetitive behaviors. ADHD involves persistent
            inattention and/or hyperactivity-impulsivity across settings. This
            game does not assess those full criteria.
          </p>
        </article>
        <article className="next-steps-card">
          <p className="result-label">SENSIBLE NEXT STEPS</p>
          <h2>Look for patterns in everyday life</h2>
          <ol>
            <li>Notice strengths and challenges across home, school, and social situations.</li>
            <li>Ask teachers or caregivers what they observe, without using this score as proof.</li>
            <li>
              If concerns persist, speak with your pediatrician or a qualified
              developmental, behavioral, or neuropsychology professional.
            </li>
            <li>
              Ask about validated screening and comprehensive assessment,
              including hearing and vision checks when appropriate.
            </li>
          </ol>
        </article>
      </div>
      <div className="results-disclaimer">
        <strong>Seek support based on real-world concerns—not a game score.</strong>
        <span>
          Webcam eye tracking is far less precise than clinical equipment.
          Results stay on this device.
        </span>
      </div>
      <div className="results-actions">
        <button className="flow-button" type="button" onClick={onReplay}>
          Play again
        </button>
        <button className="quiet-link" type="button" onClick={onHome}>
          Return home
        </button>
      </div>
    </section>
  )
}

type LevelSummary = {
  n: number
  ok: number
  rn: number
  bg: number
  rt: number | null
  lat: number | null
  sc: number | null
}

function ModelView({
  lv,
  T,
  gazeOn,
}: {
  lv: LevelSummary[]
  T: { tot: number; fc: number; ds: number }
  gazeOn: boolean
}) {
  const sm = (k: "ok" | "n" | "bg" | "rn") => lv.reduce((s, l) => s + (l[k] || 0), 0)
  const nz = (v: (number | null)[]) => v.filter((q): q is number => q != null)
  const x = {
    ga: sm("ok") / (sm("n") || 1),
    ma: sm("bg") / (sm("rn") || 1),
    rt: avg(nz(lv.map((l) => l.rt))) ?? 6,
    lat: avg(nz(lv.map((l) => l.lat))) ?? 6,
    fs: T.tot ? T.fc / T.tot : 0.2,
    ds: T.tot ? T.ds / T.tot : 0.1,
    sc: avg(nz(lv.map((l) => l.sc))) ?? 50,
  }
  type K = keyof typeof x
  const z: Record<K, number> = {
    ga: (0.9 - x.ga) / 0.2,
    ma: (0.8 - x.ma) / 0.25,
    rt: (x.rt - 4) / 2.5,
    lat: (x.lat - 2.5) / 2,
    fs: (0.15 - x.fs) / 0.1,
    ds: (x.ds - 0.15) / 0.12,
    sc: (60 - x.sc) / 25,
  }
  const NM: Record<K, string> = {
    ga: "gaze-cue accuracy",
    ma: "memory accuracy",
    rt: "answer speed",
    lat: "time to find target",
    fs: "face attention",
    ds: "distractor looking",
    sc: "attention score",
  }
  const sg = (v: number) => 1 / (1 + Math.exp(-v))
  const dot = (w: Record<K, number>) => (Object.keys(w) as K[]).map((k) => [k, w[k] * z[k]] as [K, number])
  const sum = (a: [K, number][]) => a.reduce((s, q) => s + q[1], 0)
  const top = (a: [K, number][]) => {
    const m = [...a].sort((p, q) => q[1] - p[1])[0]
    return m[1] > 0.3 ? `Biggest driver: ${NM[m[0]]}` : "No single strong driver"
  }
  const lr = dot({ ga: 0.6, ma: 0.4, rt: 0.3, lat: 0.5, fs: 0.7, ds: 0.5, sc: 0.4 })
  const sv = dot({ ga: 0.5, ma: 0.3, rt: 0.3, lat: 0.4, fs: 0.8, ds: 0.4, sc: 0.5 })
  const votes = [
    x.ga < 0.7,
    x.fs < 0.08 && x.lat > 3.5,
    x.ds > 0.3,
    x.rt > 7,
    x.ma < 0.5 && x.sc < 45,
  ].filter(Boolean).length
  const xs = (
    [
      ["ga", x.ga < 0.7, 0.8],
      ["fs", x.fs < 0.08, 0.9],
      ["lat", x.lat > 3.5, 0.6],
      ["ds", x.ds > 0.3, 0.7],
      ["rt", x.rt > 7, 0.4],
      ["sc", x.sc < 45, 0.6],
      ["ma", x.ma < 0.5, 0.4],
    ] as [K, boolean, number][]
  ).map(([k, on, w]) => [k, on ? w : 0] as [K, number])

  const models: [string, string, number, string][] = [
    ["Logistic Regression", "Adds up weighted features into one probability. Easiest to explain.", sg(-1 + sum(lr)), top(lr)],
    ["SVM", "Finds the boundary that best separates groups, then scores distance from it.", sg(1.5 * (sum(sv) - 1.2)), top(sv)],
    ["Random Forest", "Many small decision trees each vote; the score is the share of votes.", votes / 5, `${votes} of 5 trees flagged`],
    ["XGBoost", "Trees added one after another, each fixing the last one’s mistakes.", sg(-1.4 + sum(xs)), top(xs)],
  ]
  const band = (p: number): [string, string] =>
    p < 0.33 ? ["Low", "#477759"] : p < 0.66 ? ["Moderate", "#edb541"] : ["Elevated", "#c97756"]
  const ensemble = avg(models.map((m) => m[2])) ?? 0

  return (
    <article className="pf-model">
      <p className="result-label">SCREENING-MODEL VIEW (DEMO)</p>
      <p className="pf-model-note">
        Placeholder only: weights are invented and nothing is trained. Real
        models need labeled clinical data, validation and calibration before any
        score reaches a family.
        {gazeOn && T.tot ? "" : " Gaze inputs were missing, so default values were used."}
      </p>
      <div className="pf-model-grid">
        {models.map(([name, desc, p, driver]) => {
          const [label, color] = band(p)
          return (
            <div key={name} className="pf-model-row">
              <div className="pf-model-head">
                <strong>{name}</strong>
                <span>
                  {pc(p)} · {label}
                </span>
              </div>
              <div className="pf-zones">
                <i style={{ width: `${p * 100}%`, background: color }} />
                <i style={{ flex: 1, background: "rgb(105 118 103 / 18%)" }} />
              </div>
              <small>
                {desc} {driver}.
              </small>
            </div>
          )
        })}
      </div>
      <p className="pf-model-ensemble">
        <strong>Ensemble:</strong> {pc(ensemble)} average ·{" "}
        {models.filter((m) => m[2] >= 0.5).length} of 4 models at 50% or above
      </p>
    </article>
  )
}
