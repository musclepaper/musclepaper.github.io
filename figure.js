// 種目の動きを見せる3Dの人形。画像は使わず、関節の位置から毎回かく（使う筋肉は赤）
// 向き：x=左右 y=上 z=体の正面。長さはメートル。種目ごとに「始めの形 a」と「終わりの形 b」だけを決め、ひじとひざは計算で出す

const V = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(a[0], a[1], a[2]), mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
V.unit = a => { const l = V.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const BONE = { sw: .185, hw: .095, ua: .29, fa: .27, th: .43, sn: .42 };
const FC = { skin: "#c6ced9", wear: "#3d4656", hot: "#e63b2a", warm: "#f2a48f", steel: "#8d95a3", dark: "#2c313b", plate: "#1a5fd0", gold: "#f2c51c", rope: "#5c6472" };

// ===== 形の部品 =====
// p:[腰の高さ, 前後] t:体の傾き（0=まっすぐ 90=うつぶせ -90=あお向け） u:胸から上の傾き foot:足首 hand:手 e/k:ひじ・ひざの向き hs:肩から見た手の位置 hp:腰から見た手の位置
const UPPOSE = { p: [.93, 0], t: 0, foot: [.12, .09, 0], hand: [.25, .87, .05], e: [.2, -.3, -1], k: [.1, .1, 1], toe: [.2, -.12, 1] };
const LIE = { p: [.57, .25], t: -90, foot: [.24, .09, .62], k: [.2, 1, .7], e: [1, -.7, .3], toe: [.2, -.12, 1] };
const INC = { p: [.52, .15], t: -58, foot: [.24, .09, .62], k: [.2, 1, .7], e: [1, -.7, .3], toe: [.2, -.12, 1] };
const SIT = { p: [.55, 0], t: -4, foot: [.14, .09, .45], hand: [.25, .5, .05], k: [.1, 1, .7], e: [.4, -1, -.4], toe: [.1, -.12, 1] };
const FLOOR = { p: [.12, .2], t: -90, foot: [.12, .09, .62], hand: [.3, .05, .1], k: [.05, 1, .5], e: [1, .2, 0], toe: [.1, -.12, 1] };
const PUSH = { p: [.42, -.147], t: 69, foot: [.09, .12, -.95], hand: [.3, .03, .34], e: [.7, .4, -1], k: [0, -1, .2], toe: [0, -1, .5] };
const BENT = { p: [.84, -.2], t: 62, foot: [.14, .09, 0], hand: [.24, .54, .25], e: [.35, .6, -1], k: [.1, .1, 1], toe: [.2, -.12, 1] };
const HANG = { p: [1.07, 0], t: 0, foot: [.08, .33, -.25], hand: [.3, 2.12, .04], e: [1, -.6, .1], k: [0, .1, 1], toe: [0, -1, .3] };
const KNEEL = { p: [.52, -.1], t: 12, foot: [.11, .07, -.5], k: [0, -1, .8], toe: [0, -.2, -1], hs: [.09, .13, .15], e: [.5, -.6, .8] };

// ===== 種目の動き。y=見る角度、m=おもに使う筋肉、w=手伝う筋肉、q=道具 =====
const FIG = {
  bench: { a: { ...LIE, hand: [.3, 1.1, -.25] }, b: { hand: [.38, .73, -.17] }, q: ["pad", "bb"], y: 48, m: ["chest"], w: ["triceps", "fdelt"] },
  benchnarrow: { a: { ...LIE, hand: [.17, 1.1, -.25], e: [.5, -.6, .9] }, b: { hand: [.17, .73, -.1] }, q: ["pad", "bb"], y: 48, m: ["triceps"], w: ["chest", "fdelt"] },
  incbench: { a: { ...INC, hand: [.3, 1.3, -.24] }, b: { hand: [.38, .95, -.08] }, q: ["pad", "bb"], y: 55, m: ["chest"], w: ["fdelt", "triceps"] },
  dbbench: { a: { ...LIE, hand: [.2, 1.1, -.25] }, b: { hand: [.42, .74, -.18] }, q: ["pad", "db"], y: 48, m: ["chest"], w: ["triceps", "fdelt"] },
  incdb: { a: { ...INC, hand: [.18, 1.3, -.24] }, b: { hand: [.42, .95, -.1] }, q: ["pad", "db"], y: 55, m: ["chest"], w: ["fdelt", "triceps"] },
  fly: { a: { ...LIE, hand: [.1, 1.09, -.25], e: [.6, -1, 0] }, b: { hand: [.69, .66, -.22] }, q: ["pad", "dbz"], y: 35, m: ["chest"], w: ["fdelt"] },
  incfly: { a: { ...INC, hand: [.1, 1.3, -.24], e: [.6, -1, 0] }, b: { hand: [.69, .86, -.16] }, q: ["pad", "dbz"], y: 40, m: ["chest"], w: ["fdelt"] },
  chestpress: { a: { ...SIT, hand: [.32, .93, .2], e: [1, -.2, -.6] }, b: { hand: [.24, .95, .53] }, q: ["pad", "lever"], y: 55, m: ["chest"], w: ["triceps", "fdelt"] },
  pecfly: { a: { ...SIT, hand: [.7, 1, .14], e: [1, -.2, -1] }, b: { hand: [.07, 1, .56] }, q: ["pad", "leverup"], y: 38, m: ["chest"], w: ["fdelt"] },
  cablefly: { a: { ...UPPOSE, t: 10, foot: [.12, .09, .16], lf: [-.12, .11, -.2], hand: [.66, 1.32, .22], e: [1, 0, -1] }, b: { hand: [.06, 1.12, .6] }, q: [["cable2", [1.1, 1.75, -.15]]], y: 32, m: ["chest"], w: ["fdelt"] },
  dips: { a: { p: [1.15, -.07], t: 10, foot: [.08, .52, -.4], hand: [.29, 1.1, .02], e: [.4, 0, -1], k: [0, -.2, 1], toe: [0, -1, -.3] }, b: { p: [.9, -.12], t: 28, foot: [.08, .3, -.5] }, q: ["dipbars"], y: 55, m: ["chest", "triceps"], w: ["fdelt"] },
  pushup: { a: PUSH, b: { p: [.2, -.1], t: 85, hand: [.3, .03, .34] }, q: [], y: 62, m: ["chest"], w: ["triceps", "fdelt", "abs"] },
  pushnarrow: { a: { ...PUSH, hand: [.1, .03, .34], e: [.6, .3, -1] }, b: { p: [.2, -.1], t: 85 }, q: [], y: 55, m: ["triceps", "chest"], w: ["fdelt", "abs"] },
  pushknee: { a: { ...PUSH, p: [.32, -.09], t: 57, foot: [.1, .2, -.86], hand: [.3, .03, .36], toe: [0, .3, -1] }, b: { p: [.17, -.05], t: 80 }, q: [], y: 62, m: ["chest"], w: ["triceps", "fdelt"] },
  pushfeet: { a: { ...PUSH, p: [.52, -.03], t: 85, foot: [.09, .48, -.86], hand: [.3, .03, .47] }, b: { p: [.36, -.03], t: 101 }, q: [["box", [0, .19, -.98], [.3, .19, .2]]], y: 62, m: ["chest"], w: ["fdelt", "triceps"] },
  pike: { a: { ...PUSH, p: [.84, -.13], t: 140, foot: [.12, .11, -.52], hand: [.28, .03, .5], k: [0, -.2, 1], e: [.9, .1, -.4] }, b: { p: [.77, -.05], t: 152 }, q: [], y: 68, m: ["fdelt", "sdelt"], w: ["triceps"] },

  pulldown: { a: { ...SIT, t: -6, hand: [.38, 1.5, .08], e: [.8, -1, 0] }, b: { t: -16, hand: [.36, 1.1, .12] }, q: ["seat", "thighpad", ["cable", [0, 2.15, .12], "lat"]], y: 150, m: ["lat"], w: ["biceps", "rdelt", "trap"] },
  pullup: { a: HANG, b: { p: [1.37, -.09], t: -10, foot: [.08, .62, -.32] }, q: [["fixbar"]], y: 150, m: ["lat"], w: ["biceps", "rdelt", "trap"] },
  seatrow: { a: { ...SIT, t: 14, foot: [.12, .38, .8], hand: [.07, .92, .66], e: [.3, -1, -.6], toe: [0, 1, .25] }, b: { t: -6, hand: [.1, .78, .2] }, q: ["seat", ["cable", [0, .8, 1.35], "grip"], ["box", [0, .3, .95], [.3, .22, .03]]], y: 118, m: ["lat", "trap"], w: ["biceps", "rdelt"] },
  onerow: { a: { p: [.8, -.2], t: 74, hand: [.24, .42, .26], lh: [-.16, .47, .38], foot: [.2, .09, -.22], lf: [-.14, .53, -.62], e: [.2, 1, -1], le: [-.6, -.2, -1], k: [.1, .1, 1], lk: [0, -1, .7], toe: [.2, -.12, 1], lt: [0, 0, -1] }, b: { hand: [.26, .8, -.03] }, q: [["box", [-.17, .4, -.05], [.14, .05, .62]], "dbzr"], y: 62, m: ["lat"], w: ["trap", "rdelt", "biceps"] },
  chestrow: { a: { p: [.72, -.17], t: 45, foot: [.17, .09, -.5], hand: [.26, .53, .28], e: [.5, .5, -1], k: [.1, .1, 1], toe: [.2, -.12, 1] }, b: { hand: [.3, .93, .02] }, q: ["padfront", "dbz"], y: 118, m: ["trap", "lat"], w: ["rdelt", "biceps"] },
  bentrow: { a: BENT, b: { hand: [.26, .87, .02] }, q: ["bb"], y: 62, m: ["lat", "trap"], w: ["biceps", "rdelt", "lower"] },
  tbar: { a: { ...BENT, hand: [.09, .55, .25] }, b: { hand: [.11, .86, .08] }, q: ["land"], y: 65, m: ["lat", "trap"], w: ["biceps", "rdelt", "lower"] },
  sackrow: { a: { ...BENT, hand: [.13, .55, .25] }, b: { hand: [.17, .86, .02] }, q: ["sack"], y: 62, m: ["lat", "trap"], w: ["biceps", "rdelt"] },
  deadlift: { a: { p: [.6, -.27], t: 58, foot: [.13, .09, 0], hand: [.25, .3, .14], e: [.3, -.2, -1], k: [.2, .1, 1], toe: [.2, -.12, 1] }, b: { p: [.93, 0], t: -2, hand: [.25, .85, .13] }, q: ["bb"], y: 58, m: ["glute", "ham", "lower"], w: ["quad", "lat", "trap"] },
  backext: { a: { p: [.82, .05], t: 122, foot: [.1, .26, -.55], hs: [.07, -.13, .16], e: [.5, -.6, .6], k: [0, -.3, 1], toe: [0, -.3, 1] }, b: { t: 48 }, q: [["box", [0, .66, .06], [.2, .06, .14]], ["box", [0, .3, .06], [.04, .3, .04]], ["box", [0, .1, -.55], [.24, .1, .12]]], y: 72, m: ["lower", "glute"], w: ["ham"] },
  shrug: { a: { ...UPPOSE, hand: [.27, .85, .02], sh: -.02 }, b: { sh: .07, hand: [.27, .94, .02] }, q: ["dbz"], y: 28, m: ["trap"], w: ["forearm"] },
  armpull: { a: { ...UPPOSE, p: [.9, -.14], t: 24, hand: [.17, 1.56, .5], e: [1, .2, -.2] }, b: { t: 16, hand: [.17, .87, .16] }, q: [["cable", [0, 2.1, .95], "short"]], y: 70, m: ["lat"], w: ["triceps", "rdelt"] },
  bandpull: { a: { ...UPPOSE, hand: [.2, 1.93, .2], e: [.8, -1, 0] }, b: { hand: [.34, 1.42, .16] }, q: [["band2", [.06, 2.3, .3]]], y: 145, m: ["lat"], w: ["biceps", "trap"] },

  sideraise: { a: { ...UPPOSE, hand: [.25, .88, .07], e: [.2, -.2, -1] }, b: { hand: [.72, 1.43, .12], e: [.2, .2, -1] }, q: ["dbz"], y: 22, m: ["sdelt"], w: ["trap"] },
  cableside: { a: { ...UPPOSE, hand: [.04, .87, .2], e: [.4, -.2, -1], lh: [-.24, 1, .06], le: [-1, 0, -.6] }, b: { hand: [.72, 1.42, .14] }, q: [["cabler", [-.75, .12, .12]]], y: 20, m: ["sdelt"], w: ["trap"] },
  dbpress: { a: { ...SIT, t: -8, hand: [.36, 1.13, .05], e: [.7, -1, .1] }, b: { hand: [.19, 1.58, -.04] }, q: ["pad", "db"], y: 32, m: ["fdelt", "sdelt"], w: ["triceps"] },
  arnold: { a: { ...SIT, t: -8, hand: [.12, 1.12, .24], e: [.2, -1, .3] }, b: { hand: [.19, 1.58, -.04], e: [.9, -1, .1] }, q: ["pad", "db"], y: 32, m: ["fdelt", "sdelt"], w: ["triceps"] },
  bbpress: { a: { ...UPPOSE, hand: [.28, 1.46, .16], e: [.5, -1, .3] }, b: { hand: [.28, 1.96, .02] }, q: ["bb"], y: 32, m: ["fdelt", "sdelt"], w: ["triceps", "abs"] },
  pressmachine: { a: { ...SIT, hand: [.32, 1.12, .1], e: [.7, -1, .1] }, b: { hand: [.28, 1.55, .06] }, q: ["pad", "leverup2"], y: 42, m: ["fdelt", "sdelt"], w: ["triceps"] },
  frontraise: { a: { ...UPPOSE, hand: [.2, .88, .14] }, b: { hand: [.18, 1.44, .55] }, q: ["db"], y: 55, m: ["fdelt"], w: ["chest"] },
  rearraise: { a: { ...BENT, t: 74, hand: [.14, .46, .28], e: [.3, .3, -1] }, b: { hand: [.72, .96, .2], e: [.2, 1, -.6] }, q: ["dbz"], y: 25, m: ["rdelt"], w: ["trap"] },
  facepull: { a: { ...UPPOSE, hand: [.06, 1.5, .56], e: [1, -.2, 0] }, b: { t: -4, hand: [.26, 1.57, .13], e: [1, 0, -.3] }, q: [["cable2m", [0, 1.65, 1.25]]], y: 58, m: ["rdelt"], w: ["trap"] },
  bandface: { a: { ...UPPOSE, hand: [.06, 1.5, .56], e: [1, -.2, 0] }, b: { t: -4, hand: [.26, 1.57, .13], e: [1, 0, -.3] }, q: [["band2", [0, 1.55, 1.2]]], y: 58, m: ["rdelt"], w: ["trap"] },
  upright: { a: { ...UPPOSE, hand: [.17, .87, .13], e: [1, .2, 0] }, b: { hand: [.17, 1.32, .15], e: [1, .7, 0] }, q: ["bb"], y: 28, m: ["sdelt", "trap"], w: ["biceps"] },
  rotator: { a: { ...UPPOSE, hand: [.02, 1.13, .24], e: [.1, -1, -.2], lh: [-.24, 1, .06], le: [-1, 0, -.6] }, b: { hand: [.46, 1.13, .2] }, q: [["bandr", [-.8, 1.1, .2]]], y: 15, m: ["rdelt"], w: [] },

  squat: { a: { ...UPPOSE, t: 4, foot: [.17, .09, 0], hs: [.36, .0, -.1], e: [.3, -1, -.2], k: [.35, .1, 1] }, b: { p: [.5, -.24], t: 40 }, q: ["bbback"], y: 52, m: ["quad", "glute"], w: ["ham", "lower"] },
  frontsquat: { a: { ...UPPOSE, t: 2, foot: [.17, .09, 0], hs: [.2, .02, .15], e: [.2, .1, 1], k: [.35, .1, 1] }, b: { p: [.48, -.2], t: 22 }, q: ["bbfront"], y: 52, m: ["quad"], w: ["glute", "abs"] },
  airsquat: { a: { ...UPPOSE, foot: [.17, .09, 0], hand: [.24, .9, .1], k: [.35, .1, 1], e: [.6, -.6, -.6] }, b: { p: [.46, -.25], t: 36, hand: [.12, 1.02, .58] }, q: [], y: 52, m: ["quad", "glute"], w: ["ham"] },
  jumpsquat: { a: { ...UPPOSE, p: [.55, -.22], t: 38, foot: [.15, .09, 0], hand: [.28, .55, -.25], k: [.35, .1, 1], toe: [.2, -.12, 1] }, b: { p: [1.17, 0], t: 0, foot: [.13, .33, -.02], hand: [.27, 1.9, .1], e: [1, .1, .4], toe: [.1, -1, .6] }, q: [], y: 52, m: ["quad", "glute"], w: ["calf"] },
  legpress: { a: { ...SIT, p: [.42, 0], t: -48, foot: [.14, 1.0, .57], hand: [.27, .4, .08], k: [.3, 1, -1], toe: [0, .75, -.7] }, b: { foot: [.14, .72, .28] }, q: ["pad", "sled"], y: 62, m: ["quad", "glute"], w: ["ham"] },
  hack: { a: { ...UPPOSE, p: [.9, -.18], t: -14, foot: [.15, .09, .06], hs: [.24, .02, .12], e: [.4, -1, .6], k: [.3, .2, 1] }, b: { p: [.5, -.28] }, q: ["padonly"], y: 58, m: ["quad"], w: ["glute"] },
  rdl: { a: { ...UPPOSE, hand: [.24, .85, .13] }, b: { p: [.87, -.22], t: 76, hand: [.24, .46, .17] }, q: ["bb"], y: 66, m: ["ham", "glute"], w: ["lower"] },
  legext: { a: { ...SIT, foot: [.1, .13, .42], toe: [0, .1, 1] }, b: { foot: [.1, .62, .84], toe: [0, 1, .4] }, q: ["pad", "rollfront"], y: 62, m: ["quad"], w: [] },
  seatcurl: { a: { ...SIT, foot: [.1, .52, .84], toe: [0, 1, .3] }, b: { foot: [.1, .17, .24], toe: [0, .1, 1] }, q: ["pad", "rollback", "thighpad"], y: 66, m: ["ham"], w: ["calf"] },
  liecurl: { a: { p: [.57, 0], t: 90, foot: [.1, .53, -.84], hand: [.26, .38, .62], e: [1, -.2, 0], k: [0, -1, 0], toe: [0, -1, -.4] }, b: { foot: [.1, .96, -.5], toe: [0, .2, -1] }, q: ["padunder", "rollback"], y: 66, m: ["ham"], w: ["calf"] },
  lunge: { a: { p: [.87, .02], t: 4, foot: [.1, .09, .42], lf: [-.1, .13, -.42], hs: [.25, -.54, 0], e: [.2, 0, -1], k: [.05, .2, 1], lk: [0, -.6, 1], toe: [.1, -.12, 1], lt: [0, -.8, 1] }, b: { p: [.52, .02], lf: [-.1, .17, -.44] }, q: ["dbz"], y: 62, m: ["quad", "glute"], w: ["ham"] },
  calfraise: { a: { ...UPPOSE, p: [1.01, 0], foot: [.1, .17, 0], hand: [.27, .95, .05], toe: [.05, .12, 1] }, b: { p: [1.13, .02], foot: [.1, .29, .02], hand: [.27, 1.07, .05], toe: [.05, -1, 1] }, q: [["box", [0, .07, .17], [.28, .07, .13]]], y: 70, m: ["calf"], w: [] },
  seatcalf: { a: { ...SIT, foot: [.1, .11, .42], toe: [0, .1, 1], hand: [.12, .66, .35] }, b: { foot: [.1, .22, .43], toe: [0, -.8, 1] }, q: ["seat", "kneepad", ["box", [0, .04, .6], [.24, .04, .1]]], y: 62, m: ["calf"], w: [] },

  hipthrust: { a: { p: [.27, .02], t: -62, foot: [.17, .09, .55], hp: [.3, 0, .14], e: [1, .4, 0], k: [.2, 1, .4], toe: [.2, -.12, 1] }, b: { p: [.53, .08], t: -93 }, q: [["box", [0, .2, -.58], [.5, .2, .15]], "bbhip"], y: 80, m: ["glute"], w: ["ham"] },
  bridge: { a: FLOOR, b: { p: [.42, .17], t: -125 }, q: [], y: 66, m: ["glute"], w: ["ham"] },
  bridge1: { a: { ...FLOOR, foot: [.1, .09, .6], lf: [-.1, .42, .94], lt: [0, 1, .4] }, b: { p: [.42, .17], t: -125, lf: [-.1, .82, .86] }, q: [], y: 66, m: ["glute"], w: ["ham"] },
  bulgarian: { a: { p: [.86, 0], t: 8, foot: [.1, .09, .32], lf: [-.1, .5, -.6], hs: [.25, -.54, 0], e: [.2, 0, -1], k: [.05, .2, 1], lk: [0, -1, .6], toe: [.1, -.12, 1], lt: [0, -.4, -1] }, b: { p: [.52, -.06], t: 22 }, q: [["box", [0, .21, -.72], [.4, .21, .16]], "dbz"], y: 62, m: ["glute", "quad"], w: ["ham"] },
  splitback: { a: { p: [.86, 0], t: 8, foot: [.1, .09, .32], lf: [-.1, .5, -.6], hp: [.17, .03, .08], e: [1, .2, -.6], k: [.05, .2, 1], lk: [0, -1, .6], toe: [.1, -.12, 1], lt: [0, -.4, -1] }, b: { p: [.52, -.06], t: 22 }, q: [["box", [0, .21, -.72], [.4, .21, .16]]], y: 62, m: ["glute", "quad"], w: ["ham"] },
  abduct: { a: { ...SIT, foot: [.09, .09, .44], k: [.05, 1, .5] }, b: { foot: [.42, .09, .34], k: [.75, 1, .4] }, q: ["pad", "kneeout"], y: 30, m: ["gmed"], w: ["glute"] },
  kickback: { a: { ...UPPOSE, p: [.92, -.05], t: 24, hand: [.14, 1.16, .62], e: [.6, -1, 0], foot: [.1, .14, .1], lf: [-.1, .09, 0], toe: [.1, -.2, 1] }, b: { foot: [.1, .42, -.62], toe: [.1, -1, .2] }, q: [["cablefoot", [.1, .12, .95]], ["box", [0, .6, .68], [.03, .6, .03]], ["box", [0, 1.16, .66], [.26, .02, .02]]], y: 68, m: ["glute"], w: ["ham"] },
  sidelie: { a: { ...UPPOSE, hand: [.22, .98, .14], lh: [-.12, 1.75, .05], le: [-1, .4, .4], lift: .2, side: 4, toe: [0, -.2, 1], lf: [-.12, .09, .02] }, b: { foot: [.55, .2, 0] }, q: [], y: 200, m: ["gmed"], w: ["glute"] },

  curl: { a: { ...UPPOSE, hand: [.24, .88, .1], e: [.05, -1, -.35] }, b: { hand: [.23, 1.34, .22] }, q: ["db"], y: 40, m: ["biceps"], w: ["forearm"] },
  hammer: { a: { ...UPPOSE, hand: [.24, .88, .1], e: [.05, -1, -.35] }, b: { hand: [.23, 1.34, .22] }, q: ["dbz"], y: 40, m: ["biceps", "forearm"], w: [] },
  bbcurl: { a: { ...UPPOSE, hand: [.21, .88, .13], e: [.05, -1, -.35] }, b: { hand: [.21, 1.34, .24] }, q: ["bbs"], y: 40, m: ["biceps"], w: ["forearm"] },
  revcurl: { a: { ...UPPOSE, hand: [.21, .88, .13], e: [.05, -1, -.35] }, b: { hand: [.21, 1.3, .26] }, q: ["bbs"], y: 40, m: ["forearm"], w: ["biceps"] },
  cablecurl: { a: { ...UPPOSE, hand: [.18, .9, .17], e: [.05, -1, -.35] }, b: { hand: [.18, 1.34, .24] }, q: [["cable", [0, .1, .7], "short"]], y: 52, m: ["biceps"], w: ["forearm"] },
  sackcurl: { a: { ...UPPOSE, hand: [.13, .88, .15], e: [.05, -1, -.35] }, b: { hand: [.13, 1.32, .25] }, q: ["sack"], y: 40, m: ["biceps"], w: ["forearm"] },
  inccurl: { a: { ...INC, t: -48, hand: [.27, .33, -.2], e: [.05, -1, -.2] }, b: { hand: [.26, .83, -.02] }, q: ["pad", "db"], y: 58, m: ["biceps"], w: ["forearm"] },
  preacher: { a: { ...SIT, t: 10, hand: [.17, .66, .52], e: [0, -1, .4] }, b: { hand: [.17, 1.12, .28] }, q: ["seat", ["slant", [0, .93, .22], [0, .58, .5]], "bbs"], y: 62, m: ["biceps"], w: ["forearm"] },
  pressdown: { a: { ...UPPOSE, t: 8, hand: [.12, 1.27, .32], e: [.1, -1, -.7] }, b: { hand: [.14, .89, .2] }, q: [["cable", [0, 2.1, .42], "short"]], y: 55, m: ["triceps"], w: [] },
  overhead: { a: { ...UPPOSE, hand: [.06, 1.55, -.2], e: [.25, 1, .35] }, b: { hand: [.06, 1.98, -.02] }, q: ["db1"], y: 62, m: ["triceps"], w: [] },
  sackover: { a: { ...UPPOSE, hand: [.09, 1.55, -.2], e: [.25, 1, .35] }, b: { hand: [.09, 1.98, -.02] }, q: ["sack"], y: 62, m: ["triceps"], w: [] },
  skull: { a: { ...LIE, hand: [.15, 1.11, -.28], e: [.1, 1, .3] }, b: { hand: [.15, .82, -.5] }, q: ["pad", "bbs"], y: 62, m: ["triceps"], w: [] },

  cablecrunch: { a: KNEEL, b: { t: 42, u: 92 }, q: [["cable", [0, 2.1, .5], "none"]], y: 66, m: ["abs"], w: ["oblique"] },
  hangraise: { a: { ...HANG, foot: [.07, .22, .04], k: [0, .3, 1] }, b: { t: -14, foot: [.07, 1.2, .82], toe: [0, .3, 1] }, q: [["fixbar"]], y: 62, m: ["abs"], w: ["oblique"] },
  plank: { a: { p: [.29, -.08], t: 83, foot: [.09, .12, -.93], hand: [.14, .04, .68], e: [0, -1, -.2], k: [0, -1, .2], toe: [0, -1, .5] }, b: { p: [.31, -.08], t: 85 }, q: [], y: 66, m: ["abs"], w: ["oblique", "glute"], hold: 1 },
  sideplank: { a: { ...UPPOSE, foot: [.05, .09, 0], hand: [.23, 1, .06], e: [1, 0, -.6], lh: [-.44, 1.35, .3], le: [-1, 0, -.4], side: 16, lift: .4, toe: [0, -.3, 1] }, b: { lift: .41 }, q: [], y: 14, m: ["oblique"], w: ["abs", "glute"], hold: 1 },
  crunch: { a: { ...FLOOR, hs: [.13, .16, .03], e: [1, .2, .3] }, b: { t: -84, u: -42 }, q: [], y: 66, m: ["abs"], w: ["oblique"] },
  legraise: { a: { ...FLOOR, foot: [.07, .16, 1.04], toe: [0, 1, .4] }, b: { foot: [.07, .96, .34], toe: [0, .6, 1] }, q: [], y: 66, m: ["abs"], w: [] },
  wheel: { a: { p: [.5, -.12], t: 80, foot: [.1, .09, -.75], hand: [.12, .11, .42], e: [.6, 0, -1], k: [0, -1, .2], toe: [0, 0, -1] }, b: { p: [.34, .04], t: 92, hand: [.12, .11, 1.02] }, q: ["wheel"], y: 68, m: ["abs"], w: ["lat"] },
  twist: { a: { ...FLOOR, p: [.12, 0], t: -35, foot: [.1, .2, .6], hand: [.46, .32, .16], lh: [.34, .34, .2], e: [.6, -1, 0], le: [-.4, -1, .4] }, b: { hand: [-.34, .34, .2], lh: [-.46, .32, .16], e: [.4, -1, .4], le: [-.6, -1, 0] }, q: ["db1"], y: 24, m: ["oblique"], w: ["abs"] },
  bicycle: { a: { ...FLOOR, u: -55, hs: [.13, .16, .03], e: [1, .1, .5], foot: [.09, .42, .35], lf: [-.09, .28, 1.02], toe: [0, .3, 1] }, b: { foot: [.09, .28, 1.02], lf: [-.09, .42, .35] }, q: [], y: 60, m: ["abs", "oblique"], w: [] },
  abmachine: { a: { ...SIT, hs: [.24, .06, .1], e: [.6, -1, .3] }, b: { t: 8, u: 55 }, q: ["seat", "backpost"], y: 62, m: ["abs"], w: ["oblique"] },
};
const MUS = { chest: "胸", fdelt: "肩の前", sdelt: "肩の横", rdelt: "肩の後ろ", lat: "背中（広背筋）", trap: "背中の上（僧帽筋）", biceps: "力こぶ（二頭筋）", triceps: "二の腕（三頭筋）", forearm: "前腕", abs: "腹筋", oblique: "わき腹", lower: "腰まわり（脊柱起立筋）", glute: "お尻（大臀筋）", gmed: "お尻の横（中臀筋）", quad: "前もも（四頭筋）", ham: "もも裏（ハムストリングス）", add: "内もも（内転筋）", calf: "ふくらはぎ" };

// ===== 形を計算する =====
const lerp = (a, b, t) => typeof a === "number" ? a + (b - a) * t : a.map((x, i) => x + (b[i] - x) * t);
// mid があるときは a → mid → b の3段階。spin があるときは、足をぐるぐる回す（歩く・こぐ・とぶ）
function poseAt(f, t) {
  if (f.spin) {
    const q = f.spin, w = t * Math.PI * 2, o = { ...f.a }, up = q.both ? Math.max(0, -Math.cos(w)) * q.jump : 0, ft = (s, h) => [s * (q.x || .1), q.y + (q.walk ? Math.max(0, Math.sin(h)) : Math.sin(h)) * q.ry, q.z - Math.cos(h) * q.rz];
    if (q.both) { o.foot = [q.x || .1, q.y + up, 0]; o.p = [f.a.p[0] + up, f.a.p[1]]; o.hand = [f.a.hand[0], f.a.hand[1] + up * .5, f.a.hand[2]]; o.toe = [.1, -.12 - up * 5, 1]; return o; }
    o.foot = ft(1, w); o.lf = ft(-1, w + Math.PI); if (q.walk) o.p = [f.a.p[0] + Math.abs(Math.sin(w)) * (q.bob || 0), f.a.p[1]]; if (q.arm) { const h = f.a.hand, m = Math.cos(w) * q.arm; o.hand = [h[0], h[1] + Math.abs(m) * .15, h[2] + m]; o.lh = [-h[0], h[1] + Math.abs(m) * .15, h[2] - m]; } return o;
  }
  if (f.mid) { const A = { ...f.a }, M = { ...A, ...f.mid }, Z = { ...M, ...f.b }, [p, q, k] = t < .5 ? [A, M, t * 2] : [M, Z, t * 2 - 1], o = {}; for (const i in Z) o[i] = p[i] === undefined ? q[i] : lerp(p[i], q[i], k); return o; }
  const o = {}; for (const k in f.a) o[k] = f.b[k] === undefined ? f.a[k] : lerp(f.a[k], f.b[k], t); if (f.b.u !== undefined && f.a.u === undefined) o.u = lerp(f.a.t, f.b.u, t); return o;
}
const flip = v => [-v[0], v[1], v[2]];
function bend(s, h, l1, l2, pole) {
  const d = V.sub(h, s), L = Math.min(Math.max(V.len(d), .08), l1 + l2 - .003), n = V.unit(d), c = Math.min(1, Math.max(-1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L)));
  let p = V.add(pole, n, -V.dot(pole, n)); if (V.len(p) < 1e-3) p = [0, 0, 1]; p = V.unit(p);
  return { j: V.add(V.add(s, n, l1 * c), p, l1 * Math.sqrt(1 - c * c)), end: V.add(s, n, L), out: p };
}
function body(o) {
  const R = Math.PI / 180, fr = a => ({ u: [0, Math.cos(a * R), Math.sin(a * R)], f: [0, -Math.sin(a * R), Math.cos(a * R)] }), X = [1, 0, 0];
  const lo = fr(o.t), up = fr(o.u === undefined ? o.t : o.u); if (o.lat) { const c = Math.cos(o.lat * R), s = Math.sin(o.lat * R), u = up.u; up.u = [s, u[1] * c, u[2] * c]; up.x = [c, -u[1] * s, -u[2] * s]; }
  const P = [0, ...o.p], W = V.add(P, lo.u, .2), S = V.add(W, up.u, .3), at = (c, F, x, u, f) => V.add(V.add(V.add(c, F.x || X, x), F.u, u), F.f, f);
  const arm = (s, h, pole) => { const sh = at(S, up, s * BONE.sw, o.sh || 0, 0); return { sh, ...bend(sh, h, BONE.ua, BONE.fa, pole) }; }, leg = (s, h, pole) => { const hip = at(P, lo, s * BONE.hw, -.03, 0); return { hip, ...bend(hip, h, BONE.th, BONE.sn, pole) }; };
  const hr = o.hs ? at(S, up, ...o.hs) : o.hp ? at(P, lo, ...o.hp) : o.hand;
  const B = { P, W, S, lo, up, at, arms: [arm(1, hr, o.e), arm(-1, o.lh || flip(hr), o.le || flip(o.e))], legs: [leg(1, o.foot, o.k), leg(-1, o.lf || flip(o.foot), o.lk || flip(o.k))], toes: [V.unit(o.toe), V.unit(o.lt || flip(o.toe))] };
  if (o.side === undefined) B.w = v => v; else { const c = Math.cos(o.side * R), s = Math.sin(o.side * R); B.w = v => [(v[1] - 1) * c - v[0] * s, (v[1] - 1) * s + v[0] * c + o.lift, v[2]]; }
  return B;
}

// ===== かく =====
const TINT = new Map();
function tint(c, k) { const id = c + k; let r = TINT.get(id); if (r) return r; const n = parseInt(c.slice(1), 16), q = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))); r = `rgb(${q})`; TINT.set(id, r); return r; }
function hull(ps) { ps = ps.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = q => { const r = []; q.forEach(p => { while (r.length > 1 && c(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); }); r.pop(); return r; }; return [...h(ps), ...h(ps.reverse())]; }
// 1回分の絵を、奥から順にならべた部品の一覧にする
function scene(f, t, yaw) {
  const o = poseAt(f, t), B = body(o), a = yaw * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), pt = .17, cp = Math.cos(pt), sp = Math.sin(pt), items = [];
  const pj = v => { const d = v[0] * sa + (v[2] - .05) * ca, x = v[0] * ca - (v[2] - .05) * sa, z = d * cp + (v[1] - .8) * sp, k = 5 / (5 - z); return [x * k, -((v[1] - .8) * cp - d * sp) * k, z, k]; };
  const cap = (p, q, r1, r2, c, bias = 0, raw) => { const A = pj(raw ? p : B.w(p)), Q = pj(raw ? q : B.w(q)); items.push({ z: (A[2] + Q[2]) / 2 + bias, k: 0, a: A, b: Q, r1: r1 * A[3], r2: r2 * Q[3], c }); };
  const poly = (vs, c, z) => items.push({ z, k: 1, p: vs.map(pj), c });
  // 箱：c=中心、ax/ay/az=3方向の半分の長さ（ベクトル）
  const box = (c, ax, ay, az, col, bias = 0) => { const ctr = pj(c)[2]; [[ax, ay, az], [ay, az, ax], [az, ax, ay]].forEach(([n, u, v]) => [1, -1].forEach(s => { const fc = V.add(c, n, s), nn = V.unit(V.mul(n, s)), d = (nn[0] * sa + nn[2] * ca) * cp + nn[1] * sp; if (d <= .02) return; const l = nn[1] * .28 + (nn[0] * ca - nn[2] * sa) * -.16; poly([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => V.add(V.add(fc, u, i), v, j)), tint(col, l), ctr + bias + d * .001); })); };
  const plain = (c, h, col, bias) => box(c, [h[0], 0, 0], [0, h[1], 0], [0, 0, h[2]], col, bias);
  const board = (p, q, wd, th, col, bias) => { const m = V.mix(p, q, .5), d = V.mul(V.sub(q, p), .5), n = V.unit(V.cross([1, 0, 0], d)); box(m, [wd, 0, 0], d, V.mul(n, th), col, bias); };
  const disc = (c, ax, r, th, col, bias = .01) => { const n = V.unit(ax), u = V.unit(V.cross(n, Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = V.cross(n, u), ring = (k, rr) => Array.from({ length: 18 }, (_, i) => { const q = i / 9 * Math.PI; return pj(V.add(V.add(V.add(c, n, k * th), u, Math.cos(q) * rr), v, Math.sin(q) * rr)); }), near = (n[0] * sa + n[2] * ca) * cp + n[1] * sp > 0 ? 1 : -1, z = pj(c)[2] + bias;
    items.push({ z, k: 1, p: hull([...ring(1, r), ...ring(-1, r)]), c: tint(col, -.45) }, { z: z + 1e-4, k: 1, p: ring(near, r), c: col }, { z: z + 2e-4, k: 1, p: ring(near, r * .72), c: tint(col, .14) }, { z: z + 3e-4, k: 1, p: ring(near, r * .24), c: FC.steel }); };
  const hot = new Set(f.m), warm = new Set(f.w), col = (m, d = FC.skin) => f.cm ? f.cm[m] || d : hot.has(m) ? FC.hot : warm.has(m) ? FC.warm : d;
  const { P, W, S, lo, up, at } = B, H = B.arms.map(x => x.end), mid = V.mix(H[0], H[1], .5);

  // 体
  cap(at(S, up, 0, -.1, -.005), at(S, up, 0, -.02, -.01), .115, .09, FC.skin); [1, -1].forEach(s => { cap(at(S, up, s * .075, -.13, 0), at(S, up, s * .09, -.03, 0), .098, .075, FC.skin); cap(at(W, lo, s * .045, .03, 0), at(P, lo, s * .06, .02, 0), .088, .1, s && FC.skin); cap(at(P, lo, s * .06, .05, 0), at(P, lo, s * .075, -.05, 0), .104, .095, FC.wear, .004); });
  cap(at(S, up, 0, .02, -.01), at(S, up, 0, .15, .01), .055, .05, FC.skin); cap(at(S, up, 0, .24, .01), at(S, up, 0, .19, .035), .098, .068, FC.skin, .01);
  [1, -1].forEach((s, i) => {
    cap(at(S, up, s * .045, -.095, .075), at(S, up, s * .125, -.06, .055), .06, .052, col("chest"), .012);
    for (let q = 0; q < 3; q++) cap(at(q ? W : S, q ? lo : up, s * .034, q ? .05 - q * .075 : -.215, q ? .07 : .062), at(q ? W : S, q ? lo : up, s * .034, q ? .03 - q * .075 : -.235, q ? .07 : .062), .036, .036, col("abs"), .012);
    cap(at(W, lo, s * .1, .05, .02), at(W, lo, s * .1, -.09, .02), .038, .036, col("oblique"), .004);
    cap(at(S, up, s * .125, -.11, -.045), at(W, lo, s * .065, .02, -.05), .066, .036, col("lat"), .008);
    cap(at(S, up, s * .045, .08, -.03), at(S, up, s * .14, .035, -.02), .036, .032, col("trap"), .004); cap(at(S, up, s * .05, -.02, -.075), at(S, up, s * .035, -.15, -.075), .05, .034, col("trap"), .01);
    cap(at(W, lo, s * .035, .03, -.07), at(P, lo, s * .035, .06, -.07), .036, .036, col("lower"), .012);
    cap(at(P, lo, s * .072, .01, -.065), at(P, lo, s * .075, -.05, -.06), .082, .08, col("glute", FC.wear), .012);
    const A = B.arms[i], L = B.legs[i], toe = B.toes[i], un = V.unit(V.sub(A.j, A.sh)), side = V.unit(V.add([s, 0, 0], un, -s * un[0])), g = [[.026, "fdelt"], [-.03, "rdelt"]];
    g.forEach(([k, m]) => cap(V.add(V.add(A.sh, up.f, k), un, -.005), V.add(V.add(A.sh, up.f, k * .8), un, .06), .052, .04, col(m), .012)); cap(V.add(A.sh, side, .02), V.add(V.add(A.sh, side, .014), un, .085), .053, .034, col("sdelt"), .013);
    const l = (k, off) => V.add(V.add(A.sh, un, k * BONE.ua), A.out, off); cap(l(.1, 0), A.j, .044, .036, FC.skin); cap(l(.38, -.016), l(.76, -.013), .039, .034, col("biceps"), .006); cap(l(.3, .018), l(.7, .013), .041, .034, col("triceps"), .006);
    cap(A.j, V.mix(A.j, A.end, .5), .04, .037, col("forearm")); cap(V.mix(A.j, A.end, .5), A.end, .037, .025, FC.skin); cap(V.mix(A.j, A.end, .97), V.mix(A.j, A.end, 1.1), .036, .033, FC.skin, .02);
    const th = (k, off) => V.add(V.mix(L.hip, L.j, k), L.out, off); cap(L.hip, L.j, .082, .052, FC.skin); cap(th(.12, .024), th(.86, .012), .066, .047, col("quad"), .008); cap(th(.18, -.028), th(.86, -.014), .062, .04, col("ham"), .008); cap(th(-.02, 0), th(.26, 0), .097, .09, FC.wear, .014);
    if (hot.has("add") || warm.has("add") || f.cm && f.cm.add) cap(V.add(th(.08, 0), [-s * .05, 0, 0]), V.add(th(.66, 0), [-s * .034, 0, 0]), .05, .036, col("add"), .016);
    if (hot.has("gmed") || warm.has("gmed") || f.cm && f.cm.gmed) cap(at(P, lo, s * .128, .07, -.03), at(P, lo, s * .15, -.01, -.02), .056, .062, col("gmed"), .03);
    const nk = V.unit(V.sub(L.end, L.j)), bk = V.unit(V.add(V.mul(toe, -1), nk, V.dot(toe, nk))), sn = (k, off) => V.add(V.mix(L.j, L.end, k), bk, off); cap(L.j, L.end, .05, .031, FC.skin); cap(sn(.12, .018), sn(.52, .012), .046, .033, col("calf"), .006);
    const heel = V.add(L.end, bk, .025); cap(V.add(heel, nk, .035), V.add(V.add(L.end, toe, .13), nk, .042), .034, .026, FC.wear, .004);
  });

  // 道具
  const bar = (c, half, r, bias) => { [-1, 1].forEach(s => cap(c, V.add(c, [s * half, 0, 0]), .014, .014, FC.steel, bias, 1)); if (r) [-1, 1].forEach(s => { disc(V.add(c, [s * (half - .1), 0, 0]), [1, 0, 0], r, .026, FC.plate); disc(V.add(c, [s * (half - .045), 0, 0]), [1, 0, 0], r * .72, .02, FC.gold); }); };
  const dumb = (c, ax) => { cap(V.add(c, ax, -.09), V.add(c, ax, .09), .015, .015, FC.steel, .01, 1); [-1, 1].forEach(s => disc(V.add(c, ax, s * .1), ax, .062, .034, FC.dark, .02)); };
  const rope = (p, q, c = FC.rope, r = .008) => cap(p, q, r, r, c, 0, 1);
  const post = (x, z) => { const n = items.length; plain([x, 1.1, z], [.05, 1.1, .05], "#7d8594", -.3); for (let i = n; i < items.length; i++) items[i].out = 1; };
  const T = body(poseAt(f, 0)), faces = V.mul(T.lo.f, -1), back = (faces[0] * sa + faces[2] * ca) * cp + faces[1] * sp < 0 ? -3 : 1, tl = (F, c, u, k) => V.add(V.add(c, F.u, u), F.f, k);
  const legsOf = (z, y) => [-.12, .12].forEach(x => plain([x, y / 2, z], [.018, y / 2, .018], "#7d8594", -4));
  (f.q || []).forEach(q => {
    const [k, ...v] = Array.isArray(q) ? q : [q];
    if (k === "bb") bar(mid, .78, .2); else if (k === "bbs") bar(mid, .46, .1);
    else if (k === "bbback") bar(at(S, up, 0, .035, -.115), .8, .2, -.02); else if (k === "bbfront") bar(at(S, up, 0, .02, .135), .8, .2); else if (k === "bbhip") bar(at(P, lo, 0, 0, .14), .78, .15);
    else if (k === "db" || k === "dbz") H.forEach(h => dumb(h, k === "db" ? [1, 0, 0] : [0, 0, 1])); else if (k === "dbzr") dumb(H[0], [0, 0, 1]);
    else if (k === "db1") dumb(V.add(mid, [0, -.03, 0]), [0, 1, 0]);
    else if (k === "sack") { const c = V.add(mid, [0, -.21, 0]); plain(c, [.14, .17, .09], "#3f6f5a", .02); plain(V.add(c, [0, -.04, .1]), [.09, .08, .02], "#4f8a70", .05); H.forEach(h => rope(h, V.add(c, [h[0] * .6, .17, 0]), "#2f5343", .014)); }
    else if (k === "pad" || k === "padonly") {
      const F = k === "pad" ? T : B, u = F.lo, flat = o.t < -80, p0 = tl(u, F.P, flat ? -.12 : -.05, -.135), p1 = tl(u, F.P, .74, -.135); board(p0, p1, .15, .03, FC.dark, back);
      if (k === "pad") { const y = F.P[1] - .125; if (!flat) board([0, y, F.P[2] - .12], [0, y, F.P[2] + .32], .16, .03, FC.dark, -3); legsOf(F.P[2] + (flat ? .02 : .2), y - .03); legsOf(flat ? p1[2] + .1 : F.P[2] - .1, y - .03); if (!flat) cap(V.mix(p0, p1, .55), [0, .04, Math.min(p1[2], F.P[2] - .25)], .025, .025, "#7d8594", -4, 1); }
    }
    else if (k === "seat") { const y = T.P[1] - .125; board([0, y, T.P[2] - .2], [0, y, T.P[2] + .28], .17, .03, FC.dark, -3); legsOf(T.P[2], y - .03); }
    else if (k === "backpost") { board([0, .7, -.17], [0, 1.15, -.19], .12, .03, FC.dark, back); }
    else if (k === "padfront") { const p0 = tl(T.lo, T.P, .1, .15), p1 = tl(T.lo, T.P, .52, .15); board(p0, p1, .13, .03, FC.dark, -back - 2); cap(V.mix(p0, p1, .3), [0, .04, p0[2] + .12], .025, .025, "#7d8594", -3, 1); }
    else if (k === "padunder") { const y = T.P[1] - .14; board([0, y, -.42], [0, y, .72], .18, .03, FC.dark, -3); legsOf(-.3, y - .03); legsOf(.6, y - .03); }
    else if (k === "thighpad") cap([-.24, .695, .3], [.24, .695, .3], .05, .05, FC.dark, .02, 1);
    else if (k === "kneepad") { const y = B.legs[0].j[1] + .09, z = B.legs[0].j[2] - .03; cap([-.22, y, z], [.22, y, z], .045, .045, FC.dark, .05, 1); }
    else if (k === "kneeout") B.legs.forEach((L, i) => { const s = i ? -1 : 1; cap(V.add(L.j, [s * .085, .02, 0]), V.add(L.j, [s * .085, -.12, 0]), .04, .04, FC.dark, .02, 1); });
    else if (k === "rollfront" || k === "rollback") { const L = B.legs[0], n = V.unit(V.sub(L.end, L.j)), t2 = B.toes[0], fw = V.unit(V.add(t2, n, -V.dot(t2, n))), c = V.add(V.add(L.end, fw, k === "rollfront" ? .075 : -.08), n, -.05); cap([-.2, c[1], c[2]], [.2, c[1], c[2]], .045, .045, FC.dark, .03, 1); if (f.a.t < 0) cap([.24, B.legs[0].j[1], B.legs[0].j[2]], [.24, c[1], c[2]], .018, .018, FC.steel, .03, 1); }
    else if (k === "sled") { const L = B.legs[0], n = [0, .7, .72], c = V.add([0, L.end[1], L.end[2]], n, .075); box(c, [.3, 0, 0], [0, .2, -.195], V.mul(n, .022), "#7d8594", .02); [-1, 1].forEach(s => disc(V.add(V.add(c, n, .12), [s * .3, 0, 0]), [1, 0, 0], .18, .035, FC.plate)); }
    else if (k === "fixbar") { const h = f.a.hand; cap([-.62, h[1], h[2]], [.62, h[1], h[2]], .018, .018, FC.steel, .01, 1); [-.62, .62].forEach(x => cap([x, 0, h[2]], [x, h[1], h[2]], .024, .024, "#7d8594", 0, 1)); }
    else if (k === "dipbars") [-.29, .29].forEach(x => { cap([x, 1.08, -.42], [x, 1.08, .32], .02, .02, FC.steel, 0, 1); [-.4, .3].forEach(z => cap([x, 0, z], [x, 1.08, z], .02, .02, "#7d8594", 0, 1)); });
    else if (k === "land") { const g = V.add(mid, [0, -.02, 0]), b0 = [0, .05, -1.05], d = V.unit(V.sub(g, b0)); cap(b0, V.add(g, d, .3), .016, .016, FC.steel, 0, 1); disc(V.add(g, d, .2), d, .19, .03, FC.plate); cap([-.12, g[1], g[2]], [.12, g[1], g[2]], .015, .015, FC.steel, .02, 1); }
    else if (k === "lever") H.forEach((h, i) => { const s = i ? -1 : 1; cap(V.add(h, [0, -.07, 0]), V.add(h, [0, .07, 0]), .017, .017, FC.dark, .02, 1); cap(V.add(h, [0, -.07, 0]), [s * .4, .5, -.1], .02, .02, "#7d8594", 0, 1); });
    else if (k === "leverup") H.forEach((h, i) => { const s = i ? -1 : 1; cap(V.add(h, [0, -.1, 0]), V.add(h, [0, .16, 0]), .02, .02, FC.dark, .02, 1); cap(V.add(h, [0, .16, 0]), [s * .22, 1.62, -.2], .022, .022, "#7d8594", 0, 1); });
    else if (k === "leverup2") H.forEach((h, i) => { const s = i ? -1 : 1; cap(V.add(h, [-.06, 0, 0]), V.add(h, [.06, 0, 0]), .018, .018, FC.dark, .02, 1); cap(V.add(h, [s * .06, 0, 0]), [s * .42, .95, -.42], .02, .02, "#7d8594", 0, 1); });
    else if (k === "cable") { const [an, ty] = v; post(0, an[2] + .12); cap(an, V.add(an, [0, 0, .1]), .035, .035, FC.dark, 0, 1); rope(an, mid); if (ty === "lat") cap([-.5, mid[1], mid[2]], [.5, mid[1], mid[2]], .015, .015, FC.steel, .02, 1); else if (ty !== "none") cap(V.add(H[0], [.04, 0, 0]), V.add(H[1], [-.04, 0, 0]), .015, .015, FC.steel, .02, 1); }
    else if (k === "cable2") H.forEach((h, i) => { const an = i ? flip(v[0]) : v[0]; post(an[0], an[2]); rope(an, h); });
    else if (k === "cable2m") { post(0, v[0][2] + .1); H.forEach(h => rope(v[0], h)); }
    else if (k === "cabler") { post(v[0][0] - .08, v[0][2]); rope(v[0], H[0]); }
    else if (k === "cablefoot") { rope(v[0], B.legs[0].end); }
    else if (k === "band2") H.forEach((h, i) => rope(i ? flip(v[0]) : v[0], h, "#d9822b", .012)); else if (k === "bandr") rope(v[0], H[0], "#d9822b", .012);
    else if (k === "wheel") { disc([0, .11, mid[2]], [1, 0, 0], .11, .03, FC.plate); cap(H[0], H[1], .014, .014, FC.steel, 0, 1); }
    else if (k === "stick") cap(v[0], v[1], v[2] || .02, v[2] || .02, v[3] || "#7d8594", v[4] || 0, 1);
    else if (k === "disc") disc(v[0], [1, 0, 0], v[1], v[2] || .03, v[3] || FC.dark);
    else if (k === "rails") [-1, 1].forEach(s => { cap([s * .7, 0, v[0]], [s * .7, 2.05, v[0]], .022, .022, "#7d8594", -.02, 1); });
    else if (k === "dbr") dumb(H[0], v[0] || [1, 0, 0]);
    else if (k === "kb1") { const d = v[0] ? V.unit(V.sub(mid, S)) : [0, -1, 0], c = V.add(mid, d, .15); [.05, -.05].forEach(x => cap(V.add(mid, [x, 0, 0]), V.add(V.add(mid, d, .1), [x, 0, 0]), .014, .014, FC.steel, .02, 1)); cap(V.add(c, d, -.012), V.add(c, d, .012), .095, .095, FC.dark, .02, 1); }
    else if (k === "plate1") disc(V.add(mid, up.f, .02), up.f, .13, .02, FC.plate, .04);
    else if (k === "kneeunder") { const c = B.legs[0].j; plain([0, c[1] - .085, c[2] - .1], [.2, .03, .2], FC.dark, -.02); cap([0, c[1] - .1, c[2] - .1], [0, .05, c[2] - .1], .025, .025, "#7d8594", -.05, 1); }
    else if (k === "kneein") B.legs.forEach((L, i) => { const s = i ? -1 : 1; cap(V.add(L.j, [-s * .08, .02, 0]), V.add(L.j, [-s * .08, -.12, 0]), .04, .04, FC.dark, .02, 1); });
    else if (k === "armpad") B.arms.forEach((A, i) => { const s = i ? -1 : 1, m = V.mix(A.sh, A.j, .85); cap(V.add(m, [s * .07, .03, -.02]), V.add(m, [s * .07, -.03, .1]), .042, .042, FC.dark, .02, 1); });
    else if (k === "hippad") { const c = at(P, lo, 0, 0, .15); cap(V.add(c, [-.26, 0, 0]), V.add(c, [.26, 0, 0]), .05, .05, FC.dark, .02, 1); [-1, 1].forEach(s => cap(V.add(c, [s * .27, 0, 0]), [s * .3, .15, -.5], .02, .02, "#7d8594", 0, 1)); }
    else if (k === "seatmov") plain([0, P[1] - .14, P[2]], [.15, .03, .13], FC.dark, -.04);
    else if (k === "pull") { rope(v[0], mid); cap(V.add(H[0], [.06, 0, 0]), V.add(H[1], [-.06, 0, 0]), .015, .015, FC.steel, .02, 1); }
    else if (k === "pull1") rope(v[0], H[0]);
    else if (k === "feet") B.legs.forEach(L => plain([L.end[0], L.end[1] - .11, L.end[2] + .06], [.07, .018, .17], FC.dark, -.03));
    else if (k === "arms2") H.forEach((h, i) => cap(V.add(h, [0, .06, 0]), i ? flip(v[0]) : v[0], .018, .018, "#7d8594", 0, 1));
    else if (k === "ropes") H.forEach((h, i) => { const s = i ? -1 : 1, far = [s * .12, .05, 2.1]; let a = h; for (let n = 1; n <= 12; n++) { const u = n / 12, b = V.mix(h, far, u); b[1] = Math.max(.04, b[1] * (1 - u * .4) + Math.sin(u * 13 - t * 6 * s) * .13 * (1 - u)); cap(a, b, .02, .02, FC.rope, 0, 1); a = b; } });
    else if (k === "jrope") { const w = t * Math.PI * 2, n = 16, pt = i => { const u = i / n, r = Math.sin(Math.PI * u) * 1.02; return [H[0][0] + (H[1][0] - H[0][0]) * u, mid[1] + Math.cos(w) * r, mid[2] + Math.sin(w) * r]; }; for (let i = 0; i < n; i++) cap(pt(i), pt(i + 1), .01, .01, "#d9822b", 0, 1); }
    else if (k === "box") plain(v[0], v[1], v[0][1] > .55 ? FC.dark : "#59616f", -.05);
    else if (k === "slant") board(v[0], v[1], .24, .035, FC.dark, -.04);
  });
  // 足もとの影
  const zs = [...H, P, S, ...B.legs.map(l => l.end)].map(B.w), x0 = Math.min(...zs.map(p => p[0])), x1 = Math.max(...zs.map(p => p[0])), z0 = Math.min(...zs.map(p => p[2])), z1 = Math.max(...zs.map(p => p[2]));
  const sh = Array.from({ length: 28 }, (_, i) => { const q = i / 14 * Math.PI; return [(x0 + x1) / 2 + Math.cos(q) * ((x1 - x0) / 2 + .14), 0, (z0 + z1) / 2 + Math.sin(q) * ((z1 - z0) / 2 + .14)]; });
  items.push({ z: -99, k: 2, p: sh.map(pj) });
  return items.sort((a, b) => a.z - b.z);
}
const FIT = new Map();
function fitOf(key) {
  let r = FIT.get(key); if (r) return r; const f = FIG[key]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const g = (x, y, q) => { x0 = Math.min(x0, x - q); x1 = Math.max(x1, x + q); y0 = Math.min(y0, y - q); y1 = Math.max(y1, y + q); };
  [0, .5, 1].forEach(t => scene(f, t, f.y).filter(i => !i.out).forEach(i => i.k ? i.p.forEach(p => g(p[0], p[1], 0)) : (g(i.a[0], i.a[1], i.r1), g(i.b[0], i.b[1], i.r2)))); g((x0 + x1) / 2, -(-.8), 0);
  r = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; FIT.set(key, r); return r;
}
function paint(cv, key, t, yaw) {
  const f = FIG[key]; if (!f) return; const box = cv.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1), w = Math.round((cv.clientWidth || box.width) * dpr), h = Math.round((cv.clientHeight || box.height) * dpr); if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext("2d"), F = fitOf(key), k = Math.min(w * .92 / F.w, h * .92 / F.h), X = x => w / 2 + (x - (yaw === undefined ? F.cx : 0)) * k, Y = y => h / 2 + (y - F.cy) * k; g.clearRect(0, 0, w, h);
  for (const i of scene(f, t, yaw === undefined ? f.y : yaw)) {
    if (i.k) { g.beginPath(); i.p.forEach((p, n) => n ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.fillStyle = i.k === 2 ? "rgba(20,24,32,.13)" : i.c; g.fill(); continue; }
    const ax = X(i.a[0]), ay = Y(i.a[1]), bx = X(i.b[0]), by = Y(i.b[1]), r1 = i.r1 * k, r2 = i.r2 * k, dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); let G;
    if (d < Math.max(r1, r2) * .7) { const r = Math.max(r1, r2) + d / 2, mx = (ax + bx) / 2, my = (ay + by) / 2; G = g.createRadialGradient(mx - r * .35, my - r * .45, r * .05, mx, my, r); G.addColorStop(0, tint(i.c, .42)); G.addColorStop(.5, i.c); G.addColorStop(1, tint(i.c, -.34)); }
    else { let nx = -dy / d, ny = dx / d; if (nx * -.5 + ny * -.86 < 0) { nx = -nx; ny = -ny; } const r = Math.max(r1, r2), mx = (ax + bx) / 2, my = (ay + by) / 2, up = Math.max(0, nx * -.5 + ny * -.86); G = g.createLinearGradient(mx + nx * r, my + ny * r, mx - nx * r, my - ny * r); G.addColorStop(0, tint(i.c, .1 + .12 * up)); G.addColorStop(.3, tint(i.c, .26 + .12 * up)); G.addColorStop(.62, i.c); G.addColorStop(1, tint(i.c, -.36)); }
    g.fillStyle = G; g.beginPath();
    if (d <= Math.abs(r1 - r2)) g.arc(r1 > r2 ? ax : bx, r1 > r2 ? ay : by, Math.max(r1, r2), 0, 7);
    else { const th = Math.atan2(dy, dx), q = Math.acos((r1 - r2) / d); g.arc(ax, ay, r1, th + q, th - q + Math.PI * 2); g.arc(bx, by, r2, th - q, th + q); g.closePath(); }
    g.fill();
  }
}

// ===== 動かす：見えている絵だけ。一覧はゆっくりのコマ数、スクロール中は止める =====
const calm = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
let figAt = 0, figRun = 0, figScroll = 0, figSeen = new Set();
const figEye = "IntersectionObserver" in window ? new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { figSeen.add(e.target); if (!e.target.dataset.on) { e.target.dataset.on = "1"; paint(e.target, e.target.dataset.fig, .5); } } else figSeen.delete(e.target); }); figGo(); }, { rootMargin: "80px" }) : null;
// 始めの形で少し止まる → 動く → 少し止まる → ゆっくり戻る
function beat(ms, f) { if (f.spin) return ms / f.spin.ms % 1; if (f.fast) return .5 - .5 * Math.cos(ms / f.fast); if (f.hold) return .5 + .5 * Math.sin(ms / 700); const q = ms % 3400, s = x => x * x * (3 - 2 * x); return q < 350 ? 0 : q < 1450 ? s((q - 350) / 1100) : q < 1800 ? 1 : q < 3200 ? 1 - s((q - 1800) / 1400) : 0; }
const fig = (key, big, label) => `<canvas class="fig${big ? " figbig" : ""}" data-fig="${key}"${big ? ' data-big3d="1"' : ""} role="img" aria-label="${label || "種目の動き"}"></canvas>`;
function figs() { document.querySelectorAll("canvas[data-fig]").forEach(c => { if (c.dataset.eye) return; c.dataset.eye = "1"; if (figEye) figEye.observe(c); else { figSeen.add(c); paint(c, c.dataset.fig, .5); } }); figGo(); }
function figGo() { if (!figRun && figSeen.size && !document.hidden) figRun = requestAnimationFrame(figStep); }
function figStep(now) {
  figRun = 0; const small = now - figAt >= 95 && now - figScroll > 160; let n = 0; if (small) figAt = now;
  figSeen.forEach(c => { if (!c.isConnected) { figSeen.delete(c); figEye && figEye.unobserve(c); return; } const big = c.dataset.big3d; if (calm.matches && !c.dataset.turn) return; n++; if (big || small) paint(c, c.dataset.fig, calm.matches ? .5 : beat(now, FIG[c.dataset.fig]), c.dataset.yaw === undefined ? undefined : +c.dataset.yaw); });
  if (n) figGo();
}
addEventListener("scroll", () => { figScroll = performance.now(); }, { passive: true, capture: true });
document.addEventListener("visibilitychange", figGo);
// 大きい絵は、横になぞると回る
let figHold = null;
document.addEventListener("pointerdown", e => { const c = e.target.closest && e.target.closest("canvas[data-big3d]"); if (c) figHold = [c, e.clientX, +(c.dataset.yaw || FIG[c.dataset.fig].y)]; });
document.addEventListener("pointermove", e => { if (!figHold) return; const [c, x, y] = figHold; if (Math.abs(e.clientX - x) < 4) return; c.dataset.yaw = y - (e.clientX - x) * .7; c.dataset.turn = "1"; if (calm.matches) paint(c, c.dataset.fig, .5, +c.dataset.yaw); });
["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, () => { figHold = null; }));
