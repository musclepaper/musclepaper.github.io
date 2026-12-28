// 比較に使うのは保存済みの実測だけ。補完や修正で条件が似てしまうのを避け、
// 既存ログの記録形式のまま照合する。メモ・IDは戻り値に含めない。
const source65 = (() => {
  const cap = 12, maxPairs = 30;
  const int = Number.isSafeInteger;
  // 十進で保存された値を整数化。規定の桁を超える値は丸めて照合しない。
  function scaled(n, scale) {
    if (!Number.isFinite(n) || n <= 0) return 0;
    const x = Math.round(n * scale);
    return int(x) && Math.abs(n * scale - x) < 1e-7 ? x : 0;
  }

  // 各比較条件で最新2日分のみ保持。同日複数のときも1件の記録単位で選ぶ。
  function pick(map, key, entry) {
    let days = map.get(key);
    if (!days) { map.set(key, [entry]); return; }
    for (let j = 0; j < days.length; j++) {
      if (entry.d === days[j].d) {
        if (entry.rank < days[j].rank) days[j] = entry;
        days[j].multi = true;
        return;
      }
      if (entry.d > days[j].d) {
        days.splice(j, 0, entry);
        if (days.length > 2) days.pop();
        return;
      }
    }
    if (days.length < 2) days.push(entry);
  }

  function gym(l, map) {
    if (!Array.isArray(l.x) || !l.n) return;
    const session = new Map();
    for (const row of l.x) {
      if (!Array.isArray(row)) continue;
      const [term, sets] = row;
      if (typeof term !== 'string' || !term.trim() || term.length > 60 ||
          !Array.isArray(sets) || unitOf(term) !== '回') continue;
      for (const s of sets) {
        // 通常セットは現行の2要素と、種別を0・空で残す従来形式の両方。
        if (!Array.isArray(s) || (s[2] != null && s[2] !== '' && s[2] !== 0) ||
            !int(s[1]) || s[1] <= 0 || s[1] >= 1000) continue;
        const w = scaled(s[0], 100);
        if (!w || w >= 100000) continue;
        const key = w + '/' + term;
        let a = session.get(key);
        if (!a) {
          a = { d:l.d, term, name:term+' '+(w/100)+'kg', rank:0, values:[] };
          session.set(key, a);
        }
        a.rank--;
        if (a.values.length < cap) a.values.push(s[1]);
      }
    }
    for (const [key, a] of session) pick(map, key, a);
  }

  function swim(l, map) {
    if (!l.n || !Array.isArray(l.tm)) return;
    for (const e of swTm(l)) {
      const t = Math.round(e[3] * 100);
      if (!int(t) || t <= 0) continue;
      pick(map, e.slice(0,3).join('/'), {
        d:l.d, term:SWST[e[0]], name:swName(e), values:[t], rank:t,
        labels:['タイム'], condition:'同じ泳法・距離・プール長の各日ベスト'
      });
    }
  }

  // 通常の計時は hySteps、大会は hyForm の順序そのものを確認。
  // 移動を分けない計時、毎回の移動、最後に移動合計を入れた大会は別条件。
  function standard(l, separate) {
    const race = l.k === 'r', n = l.s.filter(e => e[0] === 'r').length;
    if (race ? n !== 8 || l.m !== 1000 : ![2,4,8].includes(n) || ![200,400,600,1000].includes(l.m)) return;
    let p = 0;
    function match(tag, i) {
      const row = l.s[p++];
      return row && row[0] === tag && row[1] === i;
    }
    for (let j = 0; j < n; j++) {
      if (!match('r', j)) return;
      if (separate && !race && !match('x', j * 2)) return;
      if (!match('s', j)) return;
      if (separate && !race && j+1 < n && !match('x', j * 2 + 1)) return;
    }
    if (separate && race && !match('x', 0)) return;
    if (p !== l.s.length) return;
    return {
      key:n + '/' + Number(separate),
      title:(race ? '大会' : '練習') + ' ' + l.m + 'm×' + n,
      detail:separate ? (race ? '移動は合計入力' : '移動を別計時') : '移動の別計時なし'
    };
  }

  function repeated(l) {
    if (typeof l.n !== 'string' || l.n.length > 200) return;
    const a = window.hy37?.readOwn(l);
    if (!a) return;
    return {
      key:'rep/' + JSON.stringify(a),
      title:'反復 ' + HYS[a.i].n + ' ' + l.m + 'm×' + a.rounds,
      detail:(a.order === 'r' ? 'ラン先' : '種目先') + '・同じ反復設定・休み除外'
    };
  }

  function hyrox(l, map) {
    if (!['p','r'].includes(l.k) || !hyDvOk(l.dv) || l.g || l.team40 ||
        ![1,2].includes(l.h) || !int(l.m) || l.m <= 0 ||
        !Array.isArray(l.s) || !l.s.length || l.s.length > 48) return;
    const total = scaled(l.t, 10);
    if (total < 10 || total > 360000) return;
    const sums = { r:0, s:0, x:0 };
    for (const e of l.s) {
      if (!Array.isArray(e) || !['r','s','x'].includes(e[0]) || !int(e[1])) return;
      const t = scaled(e[2], 10);
      if (!t || t > total) return;
      sums[e[0]] += t;
    }
    // 区間の残り時間を移動と仮定しない。大会の入力漏れもここで除外。
    if (!sums.r || !sums.s || sums.r + sums.s + sums.x !== total) return;
    const route = l.h === 1 ? standard(l, !!sums.x) : repeated(l);
    if (!route) return;
    const labels = ['ラン','種目'], values = [sums.r*10, sums.s*10];
    if (sums.x) { labels.push('移動'); values.push(sums.x*10); }
    const key = [l.k, l.dv, l.m, l.h, route.key].join('/');
    pick(map, key, {
      d:l.d, term:'HYROX', name:'HYROX ' + route.title, values, labels, rank:total,
      condition:hyDvName(l.dv) + '・' + route.detail
    });
  }

  function finish(map, isGym) {
    return [...map.values()].filter(ds => ds.length === 2)
      .sort(([b,a],[y,x]) => y.d-b.d || x.d-a.d)
      .slice(0, maxPairs).map(([b,a]) => {
        const n = Math.min(a.values.length, b.values.length);
        const {name,term} = b;
        let {labels,condition} = b;
        if (isGym) {
          labels = Array.from({length:n}, (_,j) => (j+1)+'セット');
          condition = '同じ重量の通常セット';
          if (a.rank !== b.rank || -a.rank > cap)
            condition += '（'+(-a.rank)+'→'+(-b.rank)+'、先頭'+n+'セット）';
          if (a.multi || b.multi) condition += '・同日複数はセット最多の1件';
        } else if (term === 'HYROX' && (a.multi || b.multi)) condition += '・各日最短';
        return {name, unit:isGym?'回':'cs', labels, prev:a.values.slice(0,n),
                now:b.values.slice(0,n), da:a.d, db:b.d, term, condition};
      });
  }

  function read(raw, day, isHy) {
    const xs = JSON.parse(raw || '[]');
    if (!Array.isArray(xs)) return {};
    const m = new Map(), s = new Map(), seen = new Set(), dupe = new Set();
    for (const l of xs) {
      if (seen.has(l?.id)) dupe.add(l?.id);
      else seen.add(l?.id);
    }
    for (const l of xs) {
      if (!l || typeof l.id !== 'string' || !/^[a-z0-9]{6,20}$/.test(l.id) || dupe.has(l.id) ||
          !int(l.d) || l.d < 18000 || l.d > day || l.d > 40000) continue;
      if (isHy) hyrox(l, m);
      else if (l.k === 'g') gym(l, m);
      else if (l.k === 's') swim(l, s);
    }
    return isHy ? {hyrox:finish(m, false)} : {gym:finish(m, true), swim:finish(s, false)};
  }

  // 同一内容ならホームの再描画で再集計しない。編集・削除や日替わり時は直ちに再読込。
  const cache = new Map();
  function pairs(k) {
    if (!['gym','swim','hyrox'].includes(k)) return [];
    try {
      const isHy = k === 'hyrox', key = isHy ? HYLK : LK;
      const raw = localStorage.getItem(key), day = today();
      let data = cache.get(key);
      if (!data || data.raw !== raw || data.day !== day) {
        data = {raw,day,items:read(raw,day,isHy)};
        cache.set(key, data);
      }
      return (data.items[k] || []).map(a => ({...a, labels:[...a.labels], prev:[...a.prev], now:[...a.now]}));
    } catch { return []; }
  }
  return {pairs};
})();
