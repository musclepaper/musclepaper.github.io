// 手書きの読み取り（note.js から使う）。端末の中だけで計算し、通信はしない。
// 字の骨組みの見本 INKTPL は Noto Sans JP の形から計算で作った線：Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'.
// この見本は SIL Open Font License, Version 1.1 で使う： http://scripts.sil.org/OFL　数字と記号の見本 INKHAND は自分で作ったもの

// 文字＋線。1文字が0〜63の数。「|」で字、「,」で線を分ける
const INKTPL = "ア00i0e8UH,5gDcHWLLLA,YEcA|イ0PQFg0,QFQj|ウ0Q0BfBbSXZLjCm,K0KB|エ0YmY,40j0,O0OY|オ0dBXTFU0,FTOK,JkTkUiTF,1BkB|カ0CfCeTciYkOk,1k8eFUJCJ0|キ0XjP,1Fe8,SlI0|ク0OCEG8J0,6mJgUWcJfAG8|ケ0PBBnB,BCF0,DlPZTQVC|コ0ZdZdc,10d0dZ|サ0EoE,E1ET,LlVeZXb0|シ0EBK,3iHeRYjG,A0K7,YTdN|ス0eAYQLa2a040,PLhd|セ0JkBiFYT,G0GgMjji|ソ018G,8gJbTPZFc0|タ0ODCK0,4LAF,5mFiQbZPfCf8G8,GMba|チ0JlJ,64e0,AjKcNWPOP3|ツ045J,AiMcXSdIh3,H0ME|テ0FlF,80e0,BiLZOSPF|ト001l,0HRQ|ナ0FmF,8kJdNVPKP0|ニ0WkW,60e0|ヌ0fBaOOWCZ110,6ELNMQOPaZ|ネ0aORdCdA3A,O0OA,OROm,ULcE,YTlb|ノ0gCZMPUDY0|ハ0cAJF1,W0lc|ヒ001f7iYh,0KHGWA|フ00d1aEUPJZ7d|ヘ0KH0L0mT,T7XB|ホ0BjB,1bAO,bOkc,ElMlNjN0|マ00k0dBMR9H,MRXe|ミ0ZFcYi,4HWN,70Z6|ム0gjbmj,AfM0,bMib|メ0i9dMQTHb0,7AMLRLPNfc|モ0HkH,40e0,J0JbQehe|ヤ0Gl8,XQgHl8,C0HEOjQm|ユ0XoX,70e1ZX|ヨ0cdcde,10d0dc,3IdI|ラ0FfFYWPdBi,60c0|リ010Q,AkKfQXTKT0|ル0i6cATC1,S0ShccoR|レ001hLZbM|ロ0d00e0ed,0ZeZ|ワ0H00f1cJXRMbCf|ン0fBcQUbKhA,20FA|ガ0EfEcjZmPm,b2f8,i0l6,1mAfFVJEJ3|ギ0bjU,1JdD,e3h8,k0n6,RqI5|グ0SDGJ4,5OAJ,6pJkWYfFeCGC,OgTb,e2i8,l0p6|ゲ0SBFmF,BFF3,DoPdTUVF,g3i8,m0p6|ゴ0mdmdp,1DdDdm,Y1c7,g0k6|ザ0FoF,i2l8,p0r6,E2EV,LmSjZZbQb1|ジ0GBM,3kIfTYgMjG,92K9,YUcQ,Z2dA,i0l7|ズ0pAkQWbCbB4B,PXip,TZbh,d2g9,j0n7|ゼ0NkFZW,g2k8,n0q6,G4GkMnjm|ゾ0B8Q,8qIlRdYQcD,Z2c8,g0k6|ダ0SEGK3,4PBJ,6qHlUbaSgFgBHB,e2i8,l0p6,GPUYUZWYce|ヂ0JmJ,64P3f0,e6iD,l4pB,AkFhNXPNP3|ヅ0C6R,ArJnWdePhF,H9MM,c2g8,k0n6|デ0MlM,87b7,BpLgOZPM,GmKi,g1k8,o0q6|ド000k,0HRR,J4MA,Q1U8|バ0kATF9,V8eRkk,d2h8,l0o6|ビ041i7mZl,1OWE,V3Y8,b0f7|ブ0BdBaPUbKk7p,b1e8,i0l6|ベ0SFAK7kZ,M9TG,Z2dA,i0m7|ボ0fBQ,1EkE,cQle,e2h8,k0o7,EoMoOmO3|パ0kASF8,V8eQkj,d5gAmAp8p3m0h0e4|ピ031i7lZk,1OWE,W4ZBeAh7h3e0Z0W4|プ0AdAlBo8o3k0d3eBWYMh8o|ペ0OBBE7H7kc,W6aCfCi8i3g1a0X5|ポ0hBT,1GkG,cTlh,c4gBlBo8o3l1g0d4,EqMqOoO5|ヴ0T1EfEdOYbMlCp,K3KE,b2e8,h0l6|ー00k0|あ28G9d6,JkGYGFI0,WJSTKdHeHg7k2k0h0b3UCMGMGKQIbKiQiddkRo|い001M6bBeFdLS,Z2fEjU|う0IEEPEVGYLZTWaOhAl,70U2|え0lJTOXRhUlil,3GVF,6fEX,A0W3,JTTHUF,KRTH|お1CECSA,b8lF,E0Dl6l0g1b8UETERWOcQgUhccjPm|か0FQDWGXUTiPlGl,gAoS,2lEKH0|き0KNKdH,17N8a5,3X1e5kEmVm,MWXWSKQKK0|くO00M0PPl|け310J0Y3k,7U4e,HElC,OmWgZZZ0|こ2O0X7eRfcd,40X0|さ0BRCe8,4U2e6kFmYl,N0PBZSZUOT|し100d2h9mLlTiba|す0AmA,EnKlSeUUUORJLIENDTHZPaTX,T0SK|せ0HpE,TUbUcTd0,E2EcGgLjii|そ0MCLZ0,A1Y1,akTkKhGcGXPKiJ,MLDK|た0BS9,OYNeRklk,RKkJ,3mBPG0|ち09CAc7,6YFQPNZOeTgbbiPmDm,8UE0|つ08T0c1k8lKeTWXHa|て04l0,W1LFJSLYQdfh,P9S6|と20BK0W1e3hCkZj,BKX8|な0BFBQ9,XKXbki,XbJbFeFkKoUnXkYc,aAmH,2bDHH0|に2k0L40,2e4d7U,IUHbLgjg,L6h6|ぬ468JIYPLS0,qhjckbZXUYQdQgUkbkhfkbkJiFb9S8HB6K0Y2g6iBhHbHY|ね1BEAEK,CODl,EAF0,0dFJX8d9jFkZhgdkUkQhQbWXiZjbod|のQgdciXlRkCb3M0D33C1J0Q6bAcFYMGP0|は2l0a0M40,2g4e7V,IClB,mgaZaXUXKYGfKkNlUlZhZ1|ひ03K0,G26H3Y8gEiMiTfZWcBZ0,bCdClP|ふ0gEW,HjUjYeWWLJ,L0Y8UC,MLRP,hOrg|へ0LF3K0oW,M2P5,cKgN|ほ2l0M40,7V3d,IIlH,J3j3,mfYXOXHbHgNkUkYhY3|ま07c7,0KKLcK,K0KiHm8m4l0h1d4ZGYQbdi|みA1S0LJgOpV,LJJKDZ8d1b0W2S7MJJ,RkdahQiE|む08P7,AbBiElWmeigY,c8lG,fAkF,D0DYAb5b1W2P6KDK|めDeHb,JYNc,JWRJW0,74JYCg5h1c0W3NBEKAV9dCkKlVjcciRm|も0PARTQ,29TB,H0DUFhNmXmejieiYhSbM|や0MPBd9lElPeTSS,M0R3,64CHEGOm|ゆ2d0K24,CUIcPeZdhXiSiIcBX9N9ED7J2S,O0QCQXMiGn|よLDeC,L0LjHmAm4l0g4ZHXSZfi|ら0W3A,1UCNLLUMbSbZWhLl8l,80T4|り0W0D20,7mGlRdVTVIS9O4I3C62J,7BB7|る0SDJW060,DJTHdOeZYgQiFiAeAaEXMXQbSh,Zfcc|れ0eFKPCa9eCgGdikksg,1CFB,DmCO,ELF0|ろ0UEKW2W071,BiOjVhbefXePZKSHEJ,Q8T4|わ0eFKQEdCmIoMoWgfUi,FAF0,1CFACNEn|を07F8a6,1TAKBLKJPMQc,AKE8G7H0,elHmCiBdGWQSQPiI|ん0kM0,oWlcejXkSgQOMLCPBO|が0JQGWJXXTlPpGo,fDoW,h3k8,n0r7,2pDPH4|ぎ0OOOeL,1BNBZ8,3a1i5oDqWp,c3e9,h0l7,L3QMXZMZ|ぐO06G0OQm,2K6G,PESK,WBZH|げ3n0P33,7X4h,HHlG,g2i8,m0o6,OpWiZbZ3|ご2X0g7nOpcm,4AXA,b3e8,h0k6|ざ0GQGeD,4Z2i7pFrYq,b3e8,h0k6,M4PFZYOY|じ001h6lKlRiaa,K5PD,S2XA|ず0BmA,EoLlSfUURKLJEODUHaPbTY,d1g7,l0n4,T1SL|ぜ0KqG,k2n9,q0t7,TXbXcWd3,E4EeGjLmil|ぞ0MiJ,A1Z0,EKEHY0,d7gC,j4mA,PKOMMKOMIRGXGcMibk|だ0BS9,OYOfQjWlmk,SJkJ,f2j9,m0q7,3mBSH1|で04l0,W1LFJSLYQdfh,cCgI,kAmF|ど32BL2U0Z1gBlbk,BLXA,a2d8,h0k5|ば2o0Q43,7Z3i,IGlF,g2j9,m0p7,mjZbUaKcGiKnNoUoZlZ4|び0AK7,F85O2e8nKpTlZcbIZ6,bJdJlW,g3i9,l0p7|ぶ0fAY,GiSjXfXXNK,L0X7XAUB,i6lC,iPrf,o3sA|べ0SEAJ7od,ZOdS,Z2eB,i0m7|ぼ2o0d0P34,2j4h7Y,JMkL,J7j7kA,h2i7,o0q7,mjYbTaKcGiKmNoUoYkY7|ぱ2p0S44,7a3j,IHlG,f4iAoAq3n0h1g4,mkadacUbKdGkKoNpUpZmZ5|ぴ0AL7,G96P3e9oLqSoXiZccJZ7,bJdKlW,f4f8hBnBq8q3l0g3|ぷ0fDW,GiSjXgXXQO,L0X7XAUC,hOrf,h7lEqDtAt6q3l2h7|ぺ0REAJ6oc,ZOdS,Z6cBiCl8l3j1d0Z5|ぽ2r0h0T38,2m4l7c,JPkP,JBpBr8r3m0h3iA,mmYeTdKfGlKqNrUrYoYB|腕0r4X41G1Gr9r,4GGG,4WGW,KXQE,LDM6r6rD,MTWZPo,QJZJWZ,b0b6,kcqbqHeIepgrrrsk|立0prp,2DpD,BKGi,Q0QD,WpfK|伏0O7GE1,7G8s,FsPjUYYOX0,WPZPghrs,h3mB,GJrJ|懸0q6l7h,1b7T,252OQO,EOEc,GhGpHqcqdl,LdVi,NVPY,T3q0,TNpMrO,UAdHaN,VZYT,YCe2,aEeGjA,fNfc,ihrp,lIoM,mSra,81M1MJ8J82,87M7,8CMC|垂0PrP,1pqp,3cpc,3DoD,53l0,Q2Qp,CEBc,gEgc|腹0s4Y43H2HsAt,4HHH,4XHX,LtWqcmorts,MFV0,MiWZYToToEOC,QEQTYU,QLoL,S6r6,Tdcm,Wgbk,Wanbem,gkle|筋0r4d4JKIKrCs,1C70,4SKS,4dKd,56N6,C6EE,PAV0,POoOmqcr,T6p6,b6eE,ToYbZG|背0IIFI0,26I6,ArBOiOirZs,AYiY,Ahih,IFIJ,W0XIpJrE,W8n3|胸0s4Y42G2Gr9s,4WGW,NLNl,Ngjgjk,Q8s8reprcr,SdZTdG,jLjg,UNZQZTeY,4HGHGJJJR7T0|肩0n6X77l7mH6H,20q0,EpEPmPmpdp,EXmX,Efmf|足0p4lAZBQ,8bBbMmXoro,FgIj,QmQIkHk0707IQI,QWmW|脚0r3a32E2Er8s,3HEH,3XEX,IObO,JlZjam,KAZA,WaYj,ese3r2rglg,LkROR0|尻0p6U61o0oFQFOXKgEm8p,6FQF,BRgRhprptg|逆0O8P8kEoPrsq,0r8k,22AA,4488,GBrB,KIKYnYnI,N0R7,f8k1,NmSkXcYB|手0WrW,4HoH,54l0,ErQqQ3|片0r5k8V82,8UdUdr,9GpG,V0VG|自0s1ododr,1p18d9do,1MdM,1bdb,G8J0|重0prp,1ArA,4gng,63k0,QY6Y7HlHlYQY,6PlP,QpQ2|縄0SJQKU,0m4Z,2C3C8J4R,3CA0,8JAIG7,ARAs,GKIQ,HZJi,OmPRrRrjOj,Oara,PBqB,c2P3PKqKq2c2cqetttuo|跳0oJi,3R3m,BkAJHJH3232JAJ,BUHU,JsSlVeW0,LbWW,M8SJ,NqQm,g0gphrrrtl,gTpY,kKr8|相0ELE,9LBNBs,BOJV,QrR3p3pr,QJpJ,QYpY,Qopo,0eAKB0|撲0X9U9r2s,1DHD,ATHR,HsTmadbOLO,LDtC,N2Q8,SGUO,TmXj,X1XC,bOrO,dekour,g1gC,hOlGkC,mAq2,909U,Jdtd,MWqW|斜0J7CF0RC,2SSS,2m6a,4G6HOH,H1O7,OaSk,UeuY,WLcO,8tFsFH,n1nt|00H1V3d8iGhKdNVNDK5G071271H|10gKg,21A0Af|20iFRLFK7F16013,2hMi|30e6iEjJhNdOVMQFL9L,2471F0L4MCGK|40TRT,2T2PL0,K1Lg|50d5hDiIgMcOXMMFG3I40L0|6M3H0722A0K1W4e9iIiOZOSKLHJBJ0O|700O0DMBh|80X1d8iFjLgOcOWHN8L2S1X,9L3F3772G0L4N8MFHO|91g7iFhLZNQNEL6F061081L6PBQNK|×00ZZ,0ZZ0|.00|k000k,1bATKF,9TLl|gQ180342F6KCLIJLEL7J1,6K2O2S5VNWQaQdKl5l0e5V|K020i,Q0CFCIRi,CI1R|GJOTOTfKj8g3b0U1B73C1M0T4|回0p10o1op,0mom,EFZEZYEYEF|秒06J2,0HKH,ANBt,BQHV,MsVqclkeoV,MSTA,VZcYc0,dlig,lAsQ,0eBMB4|分0MBBH0,3qBmHgOMjMgoeqSq,8MNM,BmGh,b0kDsL|T00T0,F0Fh|V00EgGeT0|D010hChKePaSTSGQBH110|U001X6fChLgRYS0|P0h00H0N4P8OHKLDN0N|H000g,0KSKSg,SKS0|I000g|W00AgCdL4N1Yebgk0";
function inkGlyphs() { const o = {}, A = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"; INKTPL.split("|").forEach(g => { o[g[0]] = g.slice(1).split(",").map(s => { const p = []; for (let i = 0; i < s.length; i += 2) p.push([A.indexOf(s[i]), A.indexOf(s[i + 1])]); return p; }); }); return o; }

// ===== 線の形をくらべる =====
const INKSZ = 8, INKD = INKSZ * INKSZ * 4;
// 折れ線 → 向き4つ×8×8の特徴。書き順・画数・書く向きには左右されない
function inkFeat(st) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of st) for (const [x, y] of s) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0, h = y1 - y0, m = Math.max(w, h, 1), r = Math.min(w, h) / m, k = Math.sqrt(Math.sin(Math.PI / 2 * r)), W = w >= h ? 1 : k, H = h >= w ? 1 : k, sx = w > m * .02 ? W / w : 0, sy = h > m * .02 ? H / h : 0, ox = (1 - (sx ? W : 0)) / 2, oy = (1 - (sy ? H : 0)) / 2, f = new Float32Array(INKD);
  for (const s of st) for (let i = 1; i < s.length || i === 1 && s.length === 1; i++) {
    const a = s[i - 1], b = s[i] || a, ax = (a[0] - x0) * sx + ox, ay = (a[1] - y0) * sy + oy, bx = (b[0] - x0) * sx + ox, by = (b[1] - y0) * sy + oy, L = Math.hypot(bx - ax, by - ay); if (!(L > 0)) continue;
    const n = Math.max(1, Math.ceil(L * 24)), t = ((Math.atan2(by - ay, bx - ax) / Math.PI * 4) % 4 + 4) % 4, o = Math.floor(t), q = t - o, dl = L / n;
    for (let j = 0; j < n; j++) { const p = (j + .5) / n, gx = (ax + (bx - ax) * p) * (INKSZ - 1), gy = (ay + (by - ay) * p) * (INKSZ - 1), ix = Math.min(INKSZ - 2, Math.max(0, Math.floor(gx))), iy = Math.min(INKSZ - 2, Math.max(0, Math.floor(gy))), u = gx - ix, v = gy - iy;
      for (const [c, d, z] of [[ix, iy, (1 - u) * (1 - v)], [ix + 1, iy, u * (1 - v)], [ix, iy + 1, (1 - u) * v], [ix + 1, iy + 1, u * v]]) { const e = (d * INKSZ + c) * 4; f[e + o % 4] += z * dl * (1 - q); f[e + (o + 1) % 4] += z * dl * q; } }
  }
  // ぼかして、平方根でならす
  const g = new Float32Array(INKD); let z = 0;
  for (let o = 0; o < 4; o++) for (let y = 0; y < INKSZ; y++) for (let x = 0; x < INKSZ; x++) { let a = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < INKSZ && Y < INKSZ) a += f[(Y * INKSZ + X) * 4 + o] * (dx && dy ? .25 : dx || dy ? .5 : 1); } a = Math.sqrt(a); g[(y * INKSZ + x) * 4 + o] = a; z += a * a; }
  z = Math.sqrt(z) || 1; for (let i = 0; i < INKD; i++) g[i] /= z; return { f: g, r: Math.log((w + m * .08) / (h + m * .08)) };
}
const inkDist = (a, b) => { let s = 0; for (let i = 0; i < INKD; i++) s += a.f[i] * b.f[i]; const d = a.r - b.r; return 1 - s + Math.min(.25, .05 * d * d); };

// ===== 数字と記号の、手で書くときの形（0〜60のマス） =====
const INKHAND = {
  "0": ["30,2 12,10 6,30 12,52 28,58 44,50 50,30 44,10 30,2", "34,4 18,4 8,24 10,48 24,58 42,52 50,32 46,12 32,3 22,8"],
  "1": ["30,2 30,58", "36,2 24,58", "16,16 32,2 32,58", "24,2 34,58", "14,16 32,2 32,58 / 14,58 48,58"],
  "2": ["8,16 18,4 34,2 44,12 42,24 26,40 6,56 / 6,56 50,56", "8,14 24,2 42,8 42,22 24,42 8,56 16,50 30,52 50,58", "10,12 26,2 44,10 40,28 10,56 52,55"],
  "3": ["8,8 24,2 42,8 40,22 22,28 44,34 48,48 30,58 8,50", "8,4 44,4 / 44,4 24,24 / 24,24 44,30 48,46 32,58 8,52", "10,10 28,2 44,12 34,24 20,27 38,30 48,42 38,56 20,58 6,50"],
  "4": ["30,2 6,38 / 6,38 54,38 / 38,18 38,58", "14,4 10,32 / 10,32 50,32 / 40,4 38,58", "36,2 6,40 / 6,40 52,40 / 36,2 36,58", "34,2 20,22 6,36 52,36 / 40,22 34,58"],
  "5": ["14,4 10,26 / 10,26 26,20 44,28 46,44 32,58 8,52 / 14,4 46,4", "46,4 16,4 / 16,4 12,26 30,22 46,34 42,52 24,58 8,50", "44,2 18,6 14,24 34,26 44,40 34,56 10,56"],
  "6": ["38,2 18,18 8,40 16,56 34,58 46,46 36,32 20,34 10,44", "28,2 12,26 8,44 20,58 40,54 42,38 26,32 10,42", "44,4 24,10 10,32 10,48 24,58 42,52 44,38 28,32 12,42"],
  "7": ["6,6 48,6 / 48,6 34,28 24,58", "8,4 8,20 / 8,4 48,4 / 48,4 32,30 26,58", "6,4 50,4 30,30 22,58", "8,6 46,4 28,58 / 18,30 46,30"],
  "8": ["42,10 28,2 14,10 18,22 34,30 46,44 34,58 16,56 10,44 22,32 40,20 42,10", "30,28 14,18 18,4 38,4 42,18 28,28 10,42 18,58 40,56 44,40 30,28", "44,8 24,2 14,14 40,38 40,54 20,58 10,44 42,12"],
  "9": ["44,14 28,2 12,10 12,26 28,30 44,14 / 44,14 42,40 36,58", "42,12 24,2 10,16 20,30 38,24 42,12 42,34 32,54 14,58", "44,10 24,4 12,18 22,30 42,16 38,58"],
  "×": ["6,6 52,54 / 52,6 6,54", "8,12 50,48 / 48,8 10,54", "4,14 54,44 / 46,6 14,56", "10,8 44,52 / 50,14 4,50"],
  "k": ["10,2 10,58 / 40,22 12,40 / 18,36 42,58", "12,2 12,58 / 40,20 14,38 42,58"], "g": ["40,6 24,2 10,14 20,28 38,20 40,6 / 40,6 40,44 28,58 10,52", "40,8 22,2 12,16 24,26 40,10 38,50 20,58 8,48"],
  "K": ["12,2 12,58 / 46,4 12,34 / 20,28 48,58"], "G": ["46,12 28,2 10,18 10,44 28,58 46,48 46,34 / 46,34 30,34"],
  "回": ["6,4 6,56 / 6,4 54,4 54,56 / 20,20 20,40 / 20,20 40,20 40,40 / 20,40 40,40 / 6,56 54,56"], ".": ["28,28 31,31"],
};
const inkCurve = s => { const p = s.trim().split(" ").map(q => q.split(",").map(Number)); if (p.length < 3) return p; const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (let t = .25; t <= 1; t += .25) o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } return o; };
const inkTilt = (st, a) => st.map(s => s.map(([x, y]) => [x - (y - 30) * a, y]));
const INKC = new Map(), INKN = new Map(); // 文字 → 見本の特徴、文字 → 画数の目安
const inkPut = (c, st, mine) => { const f = inkFeat(st); f.mine = !!mine; INKC.has(c) ? INKC.get(c).push(f) : INKC.set(c, [f]); };
// tpl は inkGlyphs()、mine は使う人が教えた字 [[文字, 線], …]
function inkInit(tpl, mine) {
  INKC.clear(); for (const [c, st] of Object.entries(tpl)) { if (INKHAND[c]) continue; INKN.set(c, st.length); for (const a of [-.12, .12]) inkPut(c, inkTilt(st, a)); }
  for (const [c, xs] of Object.entries(INKHAND)) for (const x of xs) { const st = x.split("/").map(inkCurve); for (const a of c === "1" || c === "." ? [0] : [-.14, .06, .26]) inkPut(c, inkTilt(st, a)); }
  for(const c of ["0","1","2","3","6","8","9","×"])if(tpl[c])inkPut(c,tpl[c]);
  for(const a of [-.18,0,.18]){
    inkPut("1",inkTilt([[[30,2],[30,58]]],a));
    inkPut("0",inkTilt([Array.from({length:25},(_,i)=>[30+17*Math.sin(i*Math.PI/12),30-27*Math.cos(i*Math.PI/12)])],a));
  }
  for (const [c, st] of mine || []) inkPut(c, st, 1);
}
const INKSMALL = { "ァ": "ア", "ィ": "イ", "ゥ": "ウ", "ェ": "エ", "ォ": "オ", "ャ": "ヤ", "ュ": "ユ", "ョ": "ヨ", "ッ": "ツ", "ゃ": "や", "ゅ": "ゆ", "ょ": "よ", "っ": "つ" };
const inkKey = w => [...w].map(c => INKSMALL[c] || c).join("");

// ===== 1行を、かたまりに分ける。st は線、H は行の高さ =====
function inkSpans(st, H) {
  const S = st.filter(s => s.length).map(s => { let a = 1e9, b = -1e9, t = 1e9, u = -1e9, L = 0; s.forEach(([x, y], i) => { a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y); u = Math.max(u, y); if (i) L += Math.hypot(x - s[i - 1][0], y - s[i - 1][1]); }); return { s, a, b, t, u, c: (a + b) / 2, L: L + H * .04, tiny: Math.max(b - a, u - t) < H * .14 }; }).sort((p, q) => p.c - q.c), n = S.length, sp = [];
  for (let i = 0; i < n; i++) { let a = 1e9, b = -1e9, t = 1e9, u = -1e9, L = 0; sp[i] = []; for (let j = i; j < Math.min(n, i + 30); j++) { const s = S[j]; if (j > i && s.a - b > H * .42) break; a = Math.min(a, s.a); b = Math.max(b, s.b); t = Math.min(t, s.t); u = Math.max(u, s.u); L += s.L; if (b - a > H * 1.35 && j > i) break; sp[i][j - i] = { a, b, t, u, L }; } }
  const pre = [0]; S.forEach((s, i) => pre.push(pre[i] + s.L)); return { S, n, sp, pre, H, gap: i => i ? S[i].a - Math.max(...S.slice(Math.max(0, i - 6), i).map(s => s.b)) : 9e9 };
}
// 実際に書いた字の高さと、その真ん中
function inkFit(G) { const t = Math.min(...G.S.map(s => s.t)), u = Math.max(...G.S.map(s => s.u)); G.mid = (t + u) / 2; G.lh = Math.max(G.H * .3, u - t); return G; }
const INKP = .16, inkMax = c => c === "回" ? 6 : c === "×" ? 2 : /[0-9.kKgG]/.test(c) ? 3 : (INKN.get(c) || 6) * 1.6 + 2, inkMin = c => c === "回" ? 3 : /[一-龠]/.test(c) ? (INKN.get(c) || 0) * .45 : 1; // 画数の幅
// 細い1は、わずかな横ぶれでも拡大すると別の数字に見える。
// 原寸の高さを基準に、下ろし線がまっすぐか、頭があるなら左下からの斜線かを見る。
function inkStem73(s,lh){
 const h=s.u-s.t,w=s.b-s.a;
 if(h<.57*lh||w>h*.76||s.s.length<2)return false;
 const p=s.s[0][1]<s.s.at(-1)[1]?s.s:s.s.slice().reverse();
 const a=p[0],b=p.at(-1),k=p.findIndex(q=>q[1]===s.t),tip=p[k];
 if(b[1]<s.u-h*.12||Math.abs(b[0]-tip[0])>h*.74)return false;
 const head=(a[1]-s.t)/h,lead=(tip[0]-a[0])/h;
 if(head>.47||Math.abs(lead)>.48||lead<-.09)return false;
 if(lead>.10&&(head<.1||head<lead*.44))return false;
 let lastY=s.t,err=0;
 for(let i=0;i<p.length;i++){
   const [x,y]=p[i];
   if(i<k){
     if(x<Math.min(a[0],tip[0])-h*.08||x>Math.max(a[0],tip[0])+h*.08||y>a[1]+h*.08)return false;
     continue;
   }
   if(y<lastY-h*.10)return false;
   lastY=Math.max(y,lastY);
   const d=(x-tip[0]-(y-s.t)*(b[0]-tip[0])/(b[1]-s.t))/h;
   if(Math.abs(d)>.13)return false;
   err+=d*d;
 }
 return err<.0045*(p.length-k);
}
// 互いに離れた縦長の画を1桁に結合しない。4の縦線や9の輪など、重なりには余裕を残す。
function inkMerge73(G,i,j){
 let m=0;
 for(let a=i;a<j-1;a++){
   const l=G.S[a],h=l.u-l.t;
   if(h<G.lh*.61)continue;
   for(let b=a+1;b<j;b++){
     const r=G.S[b],height=Math.max(h,r.u-r.t);
     if(r.u-r.t<G.lh*.61)continue;
     const sep=r.c-l.c, overlap=l.b-r.a;
     if(sep>height*.25&&overlap<height*.13)m=Math.max(m,.42);
   }
 }
 return m*G.lh;
}
// 一周して始点に戻る0。上下の輪が逆向きの8では符号付き面積が相殺される。
function inkOval73(s){
 const p=s.s,h=s.u-s.t,w=s.b-s.a;
 if(p.length<5||w<h*.22||w>h*1.3||Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])>h*.23)return false;
 let area=0;
 for(let i=0;i<p.length;i++){
  const [x,y]=p[i],[a,b]=p[(i+1)%p.length];
  area+=x*b-a*y;
 }
 return Math.abs(area)>w*h*.94;
}
// 運指の小さな揺れだけをならす。画の端点は保ち、短い角や小数点は動かさない。
function inkClean73(s,h){
 if(s.length<6)return s;
 const lim=h*.23;
 return s.map(([x,y],i)=>{
  const a=s[i-1],b=s[i+1];
  if(!a||!b||Math.hypot(x-a[0],y-a[1])>lim||Math.hypot(x-b[0],y-b[1])>lim)return [x,y];
  return [x*.5+(a[0]+b[0])*.25,y*.5+(a[1]+b[1])*.25];
 });
}
// 数字だけの行には、同じ筆跡を別の数字と読める場合の候補を添える。
// 重量・回数・組数の区切りと画数は変えず、ほぼ同じ確からしさなら選択待ちにする。
function inkRanks73(xs,G,B,top){
 const first=xs[0];
 if(!first||first.n||first.v>.45||!first.t||first.t.includes(" ")||first.t.length>20)return xs;
 const more=[],total=G.pre[G.n];
 let state="S",i=0;
 for(let k=0;k<first.t.length;k++){
   const row=B[i]?.[state];
   if(!row||row.length<4)break;
   const [,ch,j,to]=row;
   if(ch==="."&&(G.S[i].t+G.S[i].u)/2<G.mid+G.lh*.10)first.soft73=true;
   if(/[0-9]/.test(ch)){
    const base=inkCost(G,i,j,ch),len=G.pre[j]-G.pre[i];
    for(const other of INKDG){
     if(other===ch)continue;
     const delta=inkCost(G,i,j,other)-base;
     if(delta<-.001||delta>len*.072||delta>total*.075)continue;
     const t=first.t.slice(0,k)+other+first.t.slice(k+1);
     if(/^(?:0\d)|×0/.test(t))continue;
     const v=inkParse(t)[0];
     if(!v||v.w>600||v.r<1||v.r>999)continue;
     if(delta<len*.022)first.soft73=true;
     more.push({n:"",v:first.v+Math.max(0,delta)/total,t,start41:0});
    }
   }
   state=to;i=j;
 }
 // 数字が明瞭な場合は離れた種目名やアップ・ドロップの候補を抑える。
 const filter=first.t.includes("×")&&first.v<.24;
 return [first,...xs.slice(1).filter(x=>!filter||x.v-first.v<.04)
   .concat(more.sort((a,b)=>a.v-b.v).slice(0,3)).sort((a,b)=>a.v-b.v)].slice(0,top);
}

// i本目からj本目の手前までを、文字cと読むときの費用（小さいほど似ている）
function inkCost(G, i, j, c) {
  const e = G.sp[i] && G.sp[i][j - i - 1]; if (!e || j - i > inkMax(c) || j - i < inkMin(c) || (/[0-9kKgG回]/.test(c) ? .25 : c === "×" ? .18 : 0) > (e.u - e.t) / G.lh) return 1e9; if (!e.f) { e.f = inkFeat(G.S.slice(i, j).map(s => s.s)); e.c = new Map(); } if (e.c.has(c)) return e.c.get(c);
  let m = 9; for (const t of INKC.get(c) || []) { const d = inkDist(e.f, t) * (t.mine ? .8 : 1); if (d < m) m = d; }
  const w = (e.b - e.a) / G.H, h = (e.u - e.t) / G.H, z = Math.max(w, h);
  if (c === "."){
    const y=(e.t+e.u)/2;
    // 指で打った点が桁の中ほどにずれても、左右の桁の間なら候補に残す。
    const between=j===i+1&&i>0&&j<G.n&&G.S[i].c-G.S[i-1].c>G.lh*.12&&G.S[j].c-G.S[i].c>G.lh*.12;
    m=z<.16&&y>G.mid-G.lh*(between ? .24 : .05) ? .12 : 9;
  } else if (c === "ー") m += h > w * .45 ? .6 : 0; else if (z < .13) m += .5; else if (z < .22) m += .12;
  const digit=/^[0-9]$/.test(c);
  if(digit&&m>.055){
    const clean=e.clean73??=inkFeat(G.S.slice(i,j).map(s=>inkClean73(s.s,G.lh)));
    for(const t of INKC.get(c)||[])m=Math.min(m,inkDist(clean,t)*(t.mine ? .8 : 1)+.008);
  }
  if(c==="0"&&j===i+1&&inkOval73(G.S[i]))m=Math.min(m,.078);
  if(digit&&j===i+1&&(e.stem73??=inkStem73(G.S[i],G.lh)))
    m=c==="1"?Math.min(m,.037):m+Math.min(.065,m*.5);
  if (c === "K" || c === "G") m += .05;
  if (c === "回"){
    m += .06 + Math.max(0, .5 - w) * .8;
    // 前の縦線がこの字の左端に重なるなら、分けて「1回」と読むより「回」を優先。
    const left=G.S[i-1];
    if(left&&j-i<6&&left.u-left.t>G.lh*.56&&Math.abs(left.c-e.a)<G.lh*.15&&left.b-left.a<G.lh*.37)m+=.20;
  }
  const rh = (e.u - e.t) / G.lh, rm = Math.max(rh, (e.b - e.a) / G.lh); if (/[0-9kKG回秒分]/.test(c)) m += Math.max(0, .62 - rh) * 1.6; else if (c === "×") m += Math.max(0, .4 - rh) * 1.2; else if (c !== "." && c !== "ー") m += Math.max(0, .42 - rm) * 1.2;
  m = m * e.L + G.H * (c === "." ? .04 : c==="1"&&e.stem73 ? .095 : INKP);
  if(j===i+2&&digit)m+=e.merge73??=inkMerge73(G,i,j);
  if (/[0-9×kKgG回]/.test(c)) { let r = G.S[i].b; for (let q = i; q < j; q++) { const x = G.S[q]; if (x.tiny) m += G.H * .2; if (x.a > r) m += G.H * .25; r = Math.max(r, x.b); } } e.c.set(c, m); return m;
}

// ===== 種目の名前：文字を左から順に当てはめる。D[i] は「i本目まで使ったときの費用」 =====
function inkWord(G, w, lim = 1e9) {
  let D = new Float64Array(G.n + 1).fill(1e9); D[0] = 0; const bk = [];
  for (const c of w) { const N = new Float64Array(G.n + 1).fill(1e9), b = []; for (let i = 0; i < G.n; i++) { if (D[i] >= 1e9) continue; const mx = Math.min(G.sp[i].length, inkMax(c)); for (let k = 0; k < mx; k++) { const v = D[i] + inkCost(G, i, i + k + 1, c); if (v < N[i + k + 1]) { N[i + k + 1] = v; b[i + k + 1] = i; } } } D = N; bk.push(b); let lo = 1e9; for (const v of D) if (v < lo) lo = v; if (lo > lim) return null; } return { D, bk };
}
const inkPath = (r, e) => { const o = []; for (let k = r.bk.length - 1; k >= 0; k--) { const b = r.bk[k][e]; if (b === undefined) return null; o.unshift([b, e]); e = b; } return o; };

// ===== 重さ×回数。状態ごとの [書く文字, 次の状態] =====
const INKDG = [..."0123456789"], INKD1 = INKDG.slice(1), inkTo = (xs, to) => xs.map(c => [c, to]), INKKX = [["k", "K"], ["K", "K"], ["×", "X"]];
const INKG = {
  Zero:[[".","F"],...INKKX], S: [["0","Zero"], ...inkTo(["1", "2", "3", "4"], "A"), ...inkTo(["5", "6", "7", "8", "9"], "A2"), ...inkTo(INKD1, "P")], A2: [...inkTo(INKDG, "C"), [".", "F"], ...INKKX], A: [...inkTo(INKDG, "B"), [".", "F"], ...INKKX], B: [...inkTo(INKDG, "C"), [".", "F"], ...INKKX], C: [[".", "F"], ...INKKX], F: inkTo(INKDG, "E"), E: [...inkTo(INKDG, "E2"), ...INKKX], E2: INKKX,
  K: [["g", "Y"], ["G", "Y"]], Y: [["×", "X"], ...inkTo(INKD1, "R")], X: inkTo(INKD1, "R"), R: [...inkTo(INKDG, "T"), ["回", "Z"], ["×", "Q"]], T: [["回", "Z"], ["×", "Q"]], Z: [["×", "Q"]], Q: inkTo(INKD1, "V"), V: [],
  P: [...inkTo(INKDG, "O"), ["回", "Z"]], O: [["回", "Z"]],
};
const INKEND = { R: 0, T: 0, Z: 0, V: 0, P: .1, O: .1 }; // 終わってよい状態。回数だけの数字は少し不利にする
function inkSet(G) {
  const best = Array.from({ length: G.n + 1 }, () => ({})); for (const s in INKEND) best[G.n][s] = [INKEND[s] * G.H];
  for (let i = G.n - 1; i >= 0; i--) { const g = G.gap(i) > G.H * .28;
    for (const s in INKG) { let m = null; for (const [c, to] of INKG[s]) for (let k = 0; k < Math.min(G.sp[i].length, inkMax(c)); k++) { const nx = best[i + k + 1][to]; if (!nx) continue; const v = inkCost(G, i, i + k + 1, c) + nx[0]; if (!m || v < m[0]) m = [v, c, i + k + 1, to]; } best[i][s] = m; }
    if (g && best[i].S && best[i].S[0] < 9e8) for (const s in INKEND) { const v = best[i].S[0] + G.H * (.02 + INKEND[s]); if (!best[i][s] || v < best[i][s][0]) best[i][s] = [v, " ", i, "S"]; }
  }
  return best;
}
function inkSetText(best, i) { let s = "S", o = ""; for (let n = 0; n < 60; n++) { const b = best[i] && best[i][s]; if (!b || b.length < 2) return o; o += b[1]; i = b[2]; s = b[3]; } return o; }
const inkParse = t => t.split(" ").map(x => { const m = /^(?:(\d+(?:\.\d+)?)(?:[kK][gG])?×?)?(\d+)(回|秒|分)?(?:×(\d))?$/.exec(x.replace(/([kK][gG])(?=\d)/, "$1×")), n = /^\d+[回秒分]?$/.test(x); return m && { w: n ? 0 : +m[1] || 0, r: n ? parseInt(x, 10) : +m[2], q: +m[4] || 1, u: m[3] || "" }; }).filter(Boolean);

// ===== 1行を読む =====
// words: [[書く形, 正式な名前, 好み]]、whole: 形をまるごと覚えた名前 [{n, k: 画数, f: 特徴}]。戻り値は、よい順の候補（v は1に近いほど似ていない）
function inkLine(st, H, words, top = 6, whole = []) {
  const G = inkSpans(st, H); if (!G.n) return null; inkFit(G); const all = G.pre[G.n], B = inkSet(G), out = new Map(), S = B[0].S && B[0].S[0] < 9e8 ? B[0].S : null;
  let lim = 1e9; const put = (n, v, t) => { v /= all; const o = out.get(n); if (!o || v < o.v) out.set(n, { n, v, t }); lim = Math.min(lim, v * all * 1.35); }, rest = e => e === G.n ? 0 : B[e].S && G.gap(e) > H * .035 ? B[e].S[0] + (G.gap(e)<H*.2?H*.08:0) : 1e9;
  if (S) put("", S[0], 0);
  for (const x of whole) for (let e = Math.max(1, Math.ceil(x.k * .7)); e <= Math.min(G.n, Math.floor(x.k * 1.3)); e++) { const s = rest(e); if (s >= 1e9) continue; const f = G["w" + e] || (G["w" + e] = inkFeat(G.S.slice(0, e).map(q => q.s))); put(x.n, (inkDist(f, x.f) * .8 + Math.abs(e - x.k) / x.k * .15) * G.pre[e] + H * INKP * 2 + s, e === G.n ? "" : e); }
  for (const [w, n, z] of words) { const r = inkWord(G, w, lim); if (!r) continue; for (let e = 1; e <= G.n; e++) { if (r.D[e] >= 1e9) continue; const s = rest(e); if (s < 1e9) put(n, r.D[e] * (1.27 - (z || 0)) + s, e === G.n ? "" : e); } }
  const xs = [...out.values()].sort((a, b) => a.v - b.v).slice(0, top); xs.forEach(x => { if (typeof x.t === "number") { x.start41 = x.t; x.t = inkSetText(B, x.t); } }); return { xs:inkRanks73(xs,G,B,top), G };
}

// 拡大ノート専用。種目名や「×」を探さず、重量と回数を別々の数字列として比較する。
// 各区切りに複数候補を残し、重なった画や本人が登録した字にも対応する。
function inkNumberOptions(st,weight){
 if(!st.length||st.length>18)return [];
 const ys=st.flat().map(p=>p[1]),h=Math.max(...ys)-Math.min(...ys);
 if(h<9)return [];
 // Ignore very small accidental taps near the top, never a decimal at the baseline.
 const top=Math.min(...ys);
 st=st.filter(s=>s.length>1||s[0][1]>top+h*.45);
 if(!st.length)return [];
 const G=inkFit(inkSpans(st,h)),paths=Array.from({length:G.n+1},()=>[]);
 paths[0].push({text:"",cost:0});
 const chars=weight?[...INKDG,"."]:INKDG;
 for(let i=0;i<G.n;i++){
   const prefixes=paths[i].sort((a,b)=>a.cost-b.cost).slice(0,12);
   for(let j=i+1;j<=Math.min(i+3,G.n);j++){
     if(!G.sp[i]?.[j-i-1])continue;
     for(const c of chars){
       const cost=inkCost(G,i,j,c);
       if(cost>=1e8)continue;
       for(const p of prefixes){
         const text=p.text+c;
         if(!(weight?/^(?:0|[1-9]\d{0,2})(?:\.\d{0,2})?$/:/^[1-9]\d{0,2}$/).test(text))continue;
         paths[j].push({text,cost:p.cost+cost});
       }
     }
   }
 }
 const sorted=paths[G.n].sort((a,b)=>a.cost-b.cost);
 // A narrow, nearly vertical stroke often has no head or foot on a phone.
 if(st.length===1&&st[0].length>1){
   const x=st[0].map(p=>p[0]);
   if(Math.max(...x)-Math.min(...x)<h*.15)return ['1',...new Set(sorted.filter(z=>z.text!=='1').map(z=>z.text))].slice(0,3);
 }
 if(!sorted.length||sorted[0].cost>G.pre[G.n]*.62)return [];
 return [...new Set(sorted.filter(x=>x.cost<=sorted[0].cost+h*.72&&+x.text<=(weight?600:999)&&!x.text.endsWith('.')).map(x=>x.text))].slice(0,3);
}

// 確認欄専用。表示候補を増やしても自動読み取りや文字学習の優先順位は変えない。
  function inkChoices41(st){
    if(!Array.isArray(st)||!st.length||st.length>28)return [];
    const G=inkSpans(st,186);if(!G.n)return [];
    inkFit(G);
    if(G.lh<62)return [];
    // 一番似た1通りだけでなく、分け方・数字が異なる経路を状態ごとに残す。
    const rows=Array.from({length:G.n+1},()=>new Map());
    rows[0].set("S",[{cost:0,t:""}]);
    const extra={
      B:[...INKG.B],A2:[...inkTo(INKDG,"B"),[".","F"],...INKKX],
      T:[...INKG.T,...inkTo(INKDG,"R3")],R3:[["回","Z"],["×","Q"]],
      O:[...INKG.O,...inkTo(INKDG,"P3")],P3:[["回","Z"]]
    };
    const narrow=xs=>{
      xs.sort((a,b)=>a.cost-b.cost);
      const seen=new Set();
      return xs.filter(v=>!seen.has(v.t)&&seen.add(v.t)).slice(0,7);
    };
    for(let i=0;i<G.n;i++){
      for(const [state,list] of rows[i]){
        const entries=narrow(list);
        for(const [c,to] of extra[state]||INKG[state]){
          for(let j=i+1;j<=Math.min(G.n,i+inkMax(c));j++){
            const e=G.sp[i]?.[j-i-1];if(!e)continue;
            let cost=inkCost(G,i,j,c);if(cost>=1e8)continue;
            const h=e.u-e.t;
            if(c==="1"&&j===i+1&&h>G.lh*.64&&e.b-e.a<h*.16)cost*=.67;
            const dest=rows[j];
            if(!dest.has(to))dest.set(to,[]);
            const next=dest.get(to);
            for(const p of entries)next.push({cost:p.cost+cost,t:p.t+c});
          }
        }
      }
    }
    const result=[];
    for(const [state,list] of rows[G.n]){
      if(!(state in INKEND)&&!["R3","P3"].includes(state))continue;
      for(const p of narrow(list)){
        const cost=(p.cost+(INKEND[state]||0)*G.H)/G.pre[G.n];
        if(cost>.66)continue;
        const t=p.t.replace(/kg/gi,"kg"),a=inkParse(t)[0];
        if(!a||a.w>999.99||a.r<1||a.r>999||a.q<1||a.q>9)continue;
        result.push({w:a.w,r:a.r,q:a.q,cost});
      }
    }
    const seen=new Set();
    return result.sort((a,b)=>a.cost-b.cost).filter(v=>{
      const key=v.w+":"+v.r+":"+v.q;
      if(seen.has(key)||v.cost>result[0].cost+.15)return false;
      seen.add(key);return true;
    }).slice(0,5);
  }
