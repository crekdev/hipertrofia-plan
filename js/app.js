/* =========================================================
   Plan de hipertrofia · 26 semanas — lógica del sitio
   Todo se guarda en el navegador (localStorage).
   ========================================================= */
(() => {
  'use strict';
  const P = window.PLAN;
  const EX = P.EX;
  const LS_KEY = 'plan-hipertrofia-26s-v1';
  const DAY = 86400000;

  /* ---------- Estado ---------- */
  const defaults = () => ({
    settings: { startDate: P.START_DATE, bodyStart: null, gainGoal: 4, travel: P.TRAVEL_DEFAULT.map((t) => ({ ...t })) },
    sessions: {}, body: [], habits: {},
  });
  let S = loadState();
  const ui = { route: 'hoy', planWeek: null, regW: null, regS: null };

  function merge(d) {
    const base = defaults();
    return normalize({ ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) } });
  }
  // Las series se guardan como prefijo: si había una serie marcada, cuentan todas las anteriores
  function normalize(st) {
    for (const ses of Object.values(st.sessions || {})) {
      for (const it of Object.values(ses.items || {})) {
        if (Array.isArray(it.sets)) { const last = it.sets.lastIndexOf(true); it.sets = last >= 0 ? Array(last + 1).fill(true) : []; }
      }
    }
    return st;
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return merge(JSON.parse(raw));
      if (window.PLAN_SEED) { const st = merge(JSON.parse(JSON.stringify(window.PLAN_SEED))); localStorage.setItem(LS_KEY, JSON.stringify(st)); return st; }
    } catch (e) { /* almacenamiento no disponible */ }
    return window.PLAN_SEED ? merge(JSON.parse(JSON.stringify(window.PLAN_SEED))) : defaults();
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(S)); }
    catch (e) { toast('No se pudo guardar en este navegador'); }
  }

  /* ---------- Utilidades ---------- */
  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const todayISO = () => iso(new Date());
  const fmtShort = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  const fmtDateISO = (s) => fmtShort(parseD(s));
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / DAY);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => { if (v === '' || v == null) return null; const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const fmtKg = (x) => (x == null ? '—' : Number(x).toLocaleString('es-CL', { maximumFractionDigits: 2 }));
  const roundTo = (x, inc) => Math.round(Math.round(x / inc) * inc * 100) / 100;
  // Redondea x a un múltiplo de inc contado desde base (así 22 kg con saltos de 2,5 da 24,5, 27…)
  const roundRel = (x, base, inc) => Math.round((base + Math.round((x - base) / inc) * inc) * 100) / 100;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  const weekStart = (w) => addDays(parseD(S.settings.startDate), (w - 1) * 7);
  const weekRange = (w) => `${fmtShort(weekStart(w))} – ${fmtShort(addDays(weekStart(w), 6))}`;
  const weekOfISO = (s) => Math.floor(daysBetween(S.settings.startDate, s) / 7) + 1;
  function currentWeek() {
    const w = weekOfISO(todayISO());
    return { w: clamp(w, 1, P.TOTAL_WEEKS), before: w < 1, after: w > P.TOTAL_WEEKS };
  }

  /* ---------- Modelo del plan ---------- */
  function weekInfo(w) {
    if (w <= 2) return { w, kind: 'reentrada', meso: 0, k: w, sessions: P.SESSIONS.reentry };
    const meso = Math.floor((w - 3) / 4) + 1;
    const k = ((w - 3) % 4) + 1;
    let kind = k === 4 ? 'descarga' : 'carga';
    if (meso === 6 && k === 3) kind = 'marcas';
    return { w, kind, meso, k, n: k < 4 ? (meso - 1) * 3 + k : null, sessions: P.SESSIONS.main };
  }
  const KIND_LABEL = { reentrada: 'Reentrada', carga: 'Carga', descarga: 'Descarga', marcas: 'Marcas' };
  function weekTitle(wi) {
    if (wi.kind === 'reentrada') return `Reentrada · semana ${wi.k} de 2`;
    const m = P.MESOS[wi.meso];
    if (wi.kind === 'descarga') return `Bloque ${wi.meso} · ${m.name} · descarga`;
    if (wi.kind === 'marcas') return `Bloque ${wi.meso} · semana de marcas`;
    return `Bloque ${wi.meso} · ${m.name} · semana ${wi.k} de 3`;
  }
  function weekTip(wi) {
    if (wi.kind === 'reentrada') return wi.k === 1
      ? 'Vuelves tras 4 semanas sin entrenar: cargas al 70–80 % y 3–4 repeticiones en reserva. La meta es moverte bien y sin dolor, no terminar agotado. Es normal sentir agujetas.'
      : 'Segunda semana de reentrada: cargas al 85–90 % de tu último registro y RIR 3. La próxima semana empiezan los 4 días.';
    if (wi.kind === 'descarga') return 'Semana de descarga: mismas rutinas, 2 series por ejercicio, ~10 % menos peso y RIR 4. Sales con más energía para el siguiente bloque. No la saltes.';
    if (wi.kind === 'marcas') return 'Semana de marcas: compara con tus metas. Calienta bien, busca la carga meta en el primer ejercicio de cada rutina con técnica limpia (RIR 0–1).';
    const tips = {
      1: 'Primera semana del bloque: carga de partida, técnica limpia y RIR alto.',
      2: 'Sube la carga mínima donde completaste el tope de repeticiones. Si no, suma una repetición.',
      3: 'La semana más exigente del bloque: más series y cerca del fallo técnico. La próxima toca descarga.',
    };
    return `${P.MESOS[wi.meso].focus} ${tips[wi.k]}`;
  }
  const DAY_IDX = { Lunes: 0, Martes: 1, Miércoles: 2, Jueves: 3, Viernes: 4, Sábado: 5 };
  const plannedISO = (w, s) => iso(addDays(weekStart(w), DAY_IDX[s.day] ?? 0));
  const travelOn = (d) => (S.settings.travel || []).find((t) => t.from && t.to && d >= t.from && d <= t.to) || null;
  // Sesiones de la semana; las que caen en un periodo sin implementos se cambian por cuerpo completo
  function sessionsOf(w) {
    return weekInfo(w).sessions.map((s) => {
      const t = travelOn(plannedISO(w, s));
      if (!t) return s;
      const r = P.TRAVEL_MAP[s.id];
      if (r === 'cardio') return { ...s, ex: ['cardioViaje'], travel: true, travelLabel: t.label };
      return { ...s, name: `Cuerpo completo ${r}`, ex: P.TRAVEL_ROUTINES[r], travel: true, travelLabel: t.label };
    });
  }
  const tabLabel = (s) => (s.travel && !s.optional ? `${s.name.replace('Cuerpo completo', 'Cuerpo')} · ${s.day.slice(0, 3).toLowerCase()}` : s.name);
  const levelsOf = (ex) => ex.levels || (ex.band ? P.BANDS : null);
  const defLevel = (ex) => { const lv = levelsOf(ex); return lv ? lv[ex.startLevel || 0] : null; };
  const fmtLevel = (ex, x) => (ex.band && !/^(Sin banda|Lastre)/.test(x) ? `Banda ${String(x).toLowerCase()}` : x);
  function travelNote(w) {
    const tr = sessionsOf(w).filter((s) => s.travel && !s.optional);
    if (!tr.length) return '';
    const all = tr.length === requiredCount(w);
    const label = tr[0].travelLabel || 'Sin implementos';
    return `<div class="travel-note"><span class="chip">Sin implementos</span> <b>${esc(label)}:</b> ${all ? 'esta semana' : 'las sesiones del ' + tr.map((s) => s.day.toLowerCase()).join(' y ')} van solo con peso corporal, cuerpo completo A y B. Sin pesas, la dificultad la pone la variante: llega más cerca del fallo (RIR 1–2) y sube de variante cuando pases el tope de reps. Al volver al gimnasio, el peso sugerido parte de tu último registro con implementos.</div>`;
  }
  const requiredCount = (w) => sessionsOf(w).filter((s) => !s.optional).length;
  const sessKey = (w, sid) => `${w}|${sid}`;
  const getSess = (w, sid) => S.sessions[sessKey(w, sid)];
  function ensureSess(w, sid) {
    const k = sessKey(w, sid);
    if (!S.sessions[k]) S.sessions[k] = { date: defaultDate(w, sid), done: false, items: {}, notes: '' };
    return S.sessions[k];
  }
  function defaultDate(w, sid) {
    const t = todayISO();
    if (weekOfISO(t) === w) return t;
    const s = sessionsOf(w).find((x) => x.id === sid);
    return s ? plannedISO(w, s) : iso(weekStart(w));
  }

  // Prescripción de series, reps, RIR y descanso para un ejercicio en una semana
  function rx(exId, w) {
    const ex = EX[exId];
    const wi = weekInfo(w);
    if (ex.type === 'prep') return { text: '5–8 min', simple: true };
    if (ex.type === 'cardio') return { text: wi.kind === 'descarga' ? '20 min muy suaves' : '20–30 min a ritmo de conversación', simple: true };
    const heavy = ex.type === 'comp' || ex.type === 'acc' || !!ex.big;
    let sets; let reps; let rir;
    if (wi.kind === 'reentrada') {
      sets = wi.k === 1 ? (heavy ? 3 : 2) : 3;
      reps = ex.reps ? ex.reps : heavy ? [10, 12] : [12, 15];
      rir = wi.k === 1 ? '4' : '3';
    } else {
      const m = P.MESOS[wi.meso];
      reps = ex.reps ? ex.reps : m[ex.type === 'bw' ? 'iso' : ex.type];
      if (wi.kind === 'descarga') { sets = 2; rir = '4'; } else {
        sets = (heavy ? m.setsComp : m.setsIso)[wi.k - 1];
        rir = ex.travel ? ['2', '1–2', '1'][wi.k - 1] : m.rir[wi.k - 1];
      }
    }
    const rest = ex.type === 'comp' ? 120 : ex.travel ? (ex.big ? 90 : 60) : 90;
    return { sets, reps, rir, rest, text: `${sets} × ${reps[0]}–${reps[1]} · RIR ${rir} · descanso ${rest} s` };
  }

  // Carga planificada (kg) para la semana w
  function planLoad(exId, w) {
    const ex = EX[exId];
    if (ex.start == null || ex.goal == null) return null;
    const wi = weekInfo(w);
    if (wi.kind === 'reentrada') {
      const f = ex.legs ? (wi.k === 1 ? 0.7 : 0.85) : (wi.k === 1 ? 0.8 : 0.9);
      return roundRel(ex.start * f, ex.start, ex.inc);
    }
    if (wi.kind === 'descarga') { const prev = planLoad(exId, w - 1); return roundRel(prev * 0.9, prev, ex.inc); }
    return roundRel(ex.start + ((ex.goal - ex.start) * (wi.n - 1)) / 17, ex.start, ex.inc);
  }

  // Todos los registros reales de un ejercicio (sesiones guardadas en el sitio)
  function logsOf(exId, excludeKey) {
    const out = [];
    for (const [k, s] of Object.entries(S.sessions)) {
      if (k === excludeKey) continue;
      const it = s.items?.[exId];
      if (!it || it.skip) continue;
      const w = Number(k.split('|')[0]);
      if (EX[exId].type === 'bw') { if (it.reps != null) out.push({ key: k, w, date: s.date, reps: it.reps, band: it.band, rir: it.rir }); continue; }
      if (it.kg == null) continue;
      out.push({ key: k, w, date: s.date, kg: it.kg, reps: it.reps, rir: it.rir, deload: weekInfo(w).kind === 'descarga' });
    }
    return out.sort((a, b) => (a.date === b.date ? a.w - b.w : a.date < b.date ? -1 : 1));
  }
  const lastLog = (exId, excludeKey) => logsOf(exId, excludeKey).filter((l) => !l.deload).pop() || null;

  // Sugerencia de carga: progresión doble sobre tu último registro
  function suggest(exId, w) {
    const ex = EX[exId];
    const r = rx(exId, w);
    const plan = planLoad(exId, w);
    const key = sessKey(w, ui.regS);
    if (ex.type === 'bw') {
      const lv = levelsOf(ex);
      const last = lastLog(exId, key);
      if (!last) return { text: lv ? `${fmtLevel(ex, defLevel(ex))} · ${r.reps[0]}–${r.reps[1]} reps` : `${r.reps[0]}–${r.reps[1]} reps`, last: null, level: defLevel(ex) };
      if (lv) {
        const cur = last.band || defLevel(ex);
        const bi = lv.indexOf(cur);
        if (last.reps >= r.reps[1] && bi >= 0 && bi < lv.length - 1) return { text: `Sube a: ${fmtLevel(ex, lv[bi + 1])}`, last, level: lv[bi + 1] };
        return { text: `${fmtLevel(ex, cur)} · busca ${Math.min((last.reps || 0) + 1, r.reps[1])} reps`, last, level: cur };
      }
      return { text: `Busca ${Math.min((last.reps || 0) + 1, r.reps[1] + 3)} reps`, last };
    }
    const last = lastLog(exId, key);
    if (!last) return { kg: plan, plan, last: null, source: 'plan' };
    let kg = last.kg;
    const reps = last.reps;
    if (reps != null && reps >= r.reps[1] && (last.rir == null || last.rir >= 1)) kg = last.kg + ex.inc;
    else if (reps != null && reps < r.reps[0] - 2) kg = Math.max(last.kg - ex.inc, ex.inc);
    if (weekInfo(w).kind === 'descarga') kg = roundRel(kg * 0.9, kg, ex.inc);
    kg = Math.round(kg * 100) / 100;
    if (plan != null) kg = Math.min(kg, Math.round((plan + 2 * ex.inc) * 100) / 100);
    let status = '';
    if (plan != null) status = kg > plan ? 'up' : kg < plan - ex.inc / 2 ? 'down' : 'ok';
    return { kg, plan, last, source: 'log', status };
  }

  function bestOf(exId) {
    const logs = logsOf(exId).filter((l) => l.kg != null && (l.reps == null || l.reps >= 6));
    const histBest = Math.max(...P.HISTORY.filter((h) => h.ex === exId && h.kg != null).map((h) => h.kg), -Infinity);
    const siteBest = logs.length ? Math.max(...logs.map((l) => l.kg)) : null;
    return { site: siteBest, hist: Number.isFinite(histBest) ? histBest : null };
  }
  const domScore = (level, reps) => P.BANDS.indexOf(level) * 10 + Math.min(reps, 12);
  function dominadasScore() {
    const logs = logsOf('dominadas');
    if (!logs.length) return { score: domScore(P.DOM_START.level, P.DOM_START.reps), label: `${P.DOM_START.level} × ${P.DOM_START.reps} (punto de partida)` };
    let best = null;
    for (const l of logs) {
      const sc = domScore(l.band || 'Morada', l.reps || 0);
      if (!best || sc > best.score) best = { score: sc, label: `${fmtLevel(EX.dominadas, l.band || 'Morada')} × ${l.reps}` };
    }
    return best;
  }
  function goalProgress(exId) {
    const ex = EX[exId];
    if (exId === 'dominadas') {
      const d = dominadasScore();
      const a = domScore(P.DOM_START.level, P.DOM_START.reps); const b = domScore(P.DOM_GOAL.level, P.DOM_GOAL.reps);
      const pct = clamp((d.score - a) / (b - a), 0, 1);
      return { pct, nowLabel: d.label, startLabel: `${P.DOM_START.level} × ${P.DOM_START.reps}`, goalLabel: `${P.DOM_GOAL.level} × ${P.DOM_GOAL.reps}`, done: pct >= 1 };
    }
    const b = bestOf(exId);
    const now = b.site ?? ex.start;
    const pct = clamp((now - ex.start) / (ex.goal - ex.start), 0, 1);
    return { pct, now, site: b.site, hist: b.hist, done: b.site != null && b.site >= ex.goal };
  }

  function adherence() {
    const cw = currentWeek();
    let req = 0; let done = 0; let reqAll = 0; let doneAll = 0; let cardio = 0;
    for (let w = 1; w <= P.TOTAL_WEEKS; w++) {
      for (const s of sessionsOf(w)) {
        const d = getSess(w, s.id)?.done;
        if (s.optional) { if (d) cardio++; continue; }
        reqAll++; if (d) doneAll++;
        if (!cw.before && w < cw.w) { req++; if (d) done++; }
      }
    }
    return { req, done, reqAll, doneAll, cardio, pct: req ? done / req : null };
  }

  /* ---------- Componentes ---------- */
  function ring(pct, label, sub) {
    const r = 34; const c = 2 * Math.PI * r;
    const p = pct == null ? 0 : clamp(pct, 0, 1);
    return `<div class="ring">
      <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${r}" class="ring-bg"/>
      <circle cx="40" cy="40" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 40 40)"/></svg>
      <div class="ring-val">${pct == null ? '—' : Math.round(p * 100) + '%'}</div>
      <div class="ring-label">${label}</div><div class="ring-sub">${sub || ''}</div></div>`;
  }
  function bar(pct) { return `<div class="bar"><span style="width:${Math.round(clamp(pct, 0, 1) * 100)}%"></span></div>`; }

  function timeline(selected) {
    const cw = currentWeek();
    const cell = (w) => {
      const wi = weekInfo(w);
      const done = sessionsOf(w).filter((s) => !s.optional && getSess(w, s.id)?.done).length;
      const req = requiredCount(w);
      const cls = ['tl-cell', `k-${wi.kind}`, w === selected ? 'sel' : '', !cw.before && w === cw.w ? 'now' : '', done >= req ? 'full' : ''].join(' ');
      const dots = Array.from({ length: req }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('');
      return `<button class="${cls}" data-action="pick-week" data-w="${w}" title="Semana ${w} · ${KIND_LABEL[wi.kind]} · ${weekRange(w)}">
        <span class="tl-n">S${w}</span><span class="tl-dots">${dots}</span></button>`;
    };
    const groups = [{ label: 'Reentrada', weeks: [1, 2] }];
    for (let m = 1; m <= 6; m++) groups.push({ label: `Bloque ${m}`, weeks: [0, 1, 2, 3].map((i) => 3 + (m - 1) * 4 + i) });
    return `<div class="timeline">${groups.map((g) => `<div class="tl-group"><div class="tl-glabel">${g.label}</div><div class="tl-cells">${g.weeks.map(cell).join('')}</div></div>`).join('')}</div>
      <div class="legend"><span class="lg k-reentrada"></span>Reentrada <span class="lg k-carga"></span>Carga <span class="lg k-descarga"></span>Descarga <span class="lg k-marcas"></span>Marcas</div>`;
  }

  // Gráfico de líneas SVG (x = semana del plan)
  function chart({ series, goal, yUnit = 'kg', xMin = 0, xMax = P.TOTAL_WEEKS }) {
    const W = 480; const H = 210; const pl = 38; const pr = 12; const pt = 12; const pb = 26;
    const ys = series.flatMap((s) => s.points.map((p) => p.y)).concat(goal != null ? [goal] : []);
    if (!ys.length) return '<div class="empty">Sin datos todavía.</div>';
    let yMin = Math.min(...ys); let yMax = Math.max(...ys);
    const pad = Math.max((yMax - yMin) * 0.12, 1);
    yMin = Math.max(0, Math.floor(yMin - pad)); yMax = Math.ceil(yMax + pad);
    const X = (x) => pl + ((x - xMin) / (xMax - xMin)) * (W - pl - pr);
    const Y = (y) => pt + (1 - (y - yMin) / (yMax - yMin)) * (H - pt - pb);
    let g = '';
    for (let i = 0; i <= 4; i++) {
      const v = yMin + ((yMax - yMin) * i) / 4;
      g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${pl - 6}" y="${Y(v) + 4}" class="axis" text-anchor="end">${fmtKg(Math.round(v * 10) / 10)}</text>`;
    }
    for (let x = 1; x <= xMax; x += 4) g += `<text x="${X(x)}" y="${H - 6}" class="axis" text-anchor="middle">S${x}</text>`;
    if (xMin < 1) g += `<text x="${X(xMin)}" y="${H - 6}" class="axis" text-anchor="start">antes</text>`;
    if (goal != null) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(goal)}" y2="${Y(goal)}" class="goal-line"/><text x="${W - pr}" y="${Y(goal) - 5}" class="goal-txt" text-anchor="end">meta ${fmtKg(goal)} ${yUnit}</text>`;
    for (const s of series) {
      if (!s.points.length) continue;
      const d = s.points.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
      g += `<path d="${d}" class="line ${s.cls}"/>`;
      if (s.dots) g += s.points.map((p) => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3.5" class="dot ${s.cls}"><title>${esc(p.t || '')}</title></circle>`).join('');
    }
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
  }
  function liftChart(exId) {
    const ex = EX[exId];
    const plan = []; for (let w = 1; w <= P.TOTAL_WEEKS; w++) { const v = planLoad(exId, w); if (v != null) plan.push({ x: w, y: v }); }
    const hist = P.HISTORY.filter((h) => h.ex === exId && h.kg != null);
    const lastH = hist[hist.length - 1];
    const real = logsOf(exId).map((l) => ({ x: l.w, y: l.kg, t: `${fmtDateISO(l.date)} · ${fmtKg(l.kg)} kg × ${l.reps ?? '?'}` }));
    if (lastH) real.unshift({ x: 0, y: lastH.kg, t: `Último registro previo ${fmtDateISO(lastH.date)}: ${fmtKg(lastH.kg)} kg` });
    return chart({ series: [{ points: plan, cls: 'plan' }, { points: real, cls: 'real', dots: true }], goal: ex.goal });
  }

  /* ---------- Vistas ---------- */
  function viewHoy() {
    const cw = currentWeek();
    const w = cw.w; const wi = weekInfo(w);
    const ad = adherence();
    const keys = Object.keys(EX).filter((k) => EX[k].key);
    const goalsDone = keys.filter((k) => goalProgress(k).done).length;
    const avgGoal = keys.reduce((a, k) => a + goalProgress(k).pct, 0) / keys.length;
    const sess = sessionsOf(w);
    const next = sess.find((s) => !s.optional && !getSess(w, s.id)?.done);
    const pre = cw.before ? `<div class="notice">El plan arranca el <b>lunes ${fmtShort(parseD(S.settings.startDate))}</b>. Puedes revisar la semana 1 desde ya o cambiar la fecha en Guía → Ajustes.</div>` : '';
    const post = cw.after ? '<div class="notice">Terminaste las 26 semanas. Revisa tus metas y exporta tus datos.</div>' : '';
    return `${pre}${post}
    <section class="hero k-${wi.kind}">
      <div class="hero-top"><span class="chip">${KIND_LABEL[wi.kind]}</span><span class="muted">${weekRange(w)}</span></div>
      <h1>Semana ${w} <span>de ${P.TOTAL_WEEKS}</span></h1>
      <p class="hero-sub">${weekTitle(wi)}</p>
      <p class="hero-tip">${weekTip(wi)}</p>
      ${travelNote(w)}
      ${next ? `<button class="btn primary" data-action="go-reg" data-w="${w}" data-s="${next.id}">Registrar ${esc(next.name)} →</button>` : '<p class="ok-msg">✓ Semana completa. Buen trabajo.</p>'}
    </section>
    <section class="rings">
      ${ring(ad.pct, 'Adherencia', ad.req ? `${ad.done}/${ad.req} sesiones` : 'desde la semana 2')}
      ${ring((cw.before ? 0 : w - 1) / P.TOTAL_WEEKS, 'Plan avanzado', `${cw.before ? 0 : w - 1} de 26 semanas`)}
      ${ring(avgGoal, 'Hacia las metas', `${goalsDone} de ${keys.length} logradas`)}
    </section>
    <section class="card">
      <div class="card-h"><h2>Esta semana</h2><span class="muted">${requiredCount(w)} sesiones + cardio opcional</span></div>
      <div class="sess-list">${sess.map((s) => {
        const st = getSess(w, s.id);
        const n = s.ex.filter((e) => EX[e].type !== 'prep').length;
        return `<button class="sess-row ${st?.done ? 'done' : ''}" data-action="go-reg" data-w="${w}" data-s="${s.id}">
          <span class="check">${st?.done ? '✓' : ''}</span>
          <span class="sr-main"><b>${esc(s.name)}</b><small>${s.day}${s.optional ? ' · opcional' : ''} · ${n} ejercicio${n > 1 ? 's' : ''}</small></span>
          <span class="sr-go">${st?.done ? fmtDateISO(st.date) : 'Registrar'}</span></button>`;
      }).join('')}</div>
    </section>
    <section class="card"><div class="card-h"><h2>Las 26 semanas</h2><button class="link" data-action="route" data-r="plan">Ver plan completo</button></div>${timeline(w)}</section>`;
  }

  function viewPlan() {
    const cw = currentWeek();
    const w = ui.planWeek || cw.w;
    const wi = weekInfo(w);
    const keys = Object.keys(EX).filter((k) => EX[k].start != null && EX[k].goal != null);
    const cols = [1, 3, 7, 11, 15, 19, 23, 25];
    return `<section class="card">
      <div class="card-h"><h2>Plan de 26 semanas</h2><span class="muted">${fmtShort(weekStart(1))} – ${fmtShort(addDays(weekStart(26), 6))}</span></div>
      <p class="muted small">2 semanas de reentrada y luego 6 bloques de 4 semanas: 3 de carga creciente y 1 de descarga. Toca una semana para ver el detalle.</p>
      ${timeline(w)}
    </section>
    <section class="card week-detail k-${wi.kind}">
      <div class="card-h"><div><span class="chip">${KIND_LABEL[wi.kind]}</span><h2>Semana ${w} · ${weekRange(w)}</h2></div>
        <div class="nav-w"><button class="btn sm" data-action="pick-week" data-w="${Math.max(1, w - 1)}" ${w === 1 ? 'disabled' : ''}>←</button><button class="btn sm" data-action="pick-week" data-w="${Math.min(26, w + 1)}" ${w === 26 ? 'disabled' : ''}>→</button></div></div>
      <p class="hero-sub">${weekTitle(wi)}</p><p class="small">${weekTip(wi)}</p>${travelNote(w)}
      ${sessionsOf(w).map((s) => `<div class="plan-sess"><div class="ps-h"><h3>${esc(s.name)} <small>${s.day}${s.optional ? ' · opcional' : ''}</small></h3>
        <button class="btn sm" data-action="go-reg" data-w="${w}" data-s="${s.id}">${getSess(w, s.id)?.done ? '✓ Ver registro' : 'Registrar'}</button></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ejercicio</th><th>Series × reps</th><th>RIR</th><th>Carga plan</th></tr></thead><tbody>
        ${s.ex.map((e) => { const r = rx(e, w); const pl = planLoad(e, w); const ex = EX[e];
          if (r.simple) return `<tr class="dim"><td>${esc(ex.name)}</td><td colspan="3">${r.text}</td></tr>`;
          const load = pl != null ? `${fmtKg(pl)} kg` : ex.type === 'bw' ? (ex.band ? 'banda' : ex.travel && levelsOf(ex) ? `<small>${esc(defLevel(ex))}</small>` : 'peso corporal') : '<span class="new">elige carga</span>';
          return `<tr><td>${esc(ex.name)}${ex.isNew ? ' <span class="new">nuevo</span>' : ''}${ex.video ? ` <a class="vid-link" href="https://www.youtube.com/watch?v=${esc(ex.video)}" target="_blank" rel="noopener" title="Ver video de ejemplo">▶ video</a>` : ''}</td><td>${r.sets} × ${r.reps[0]}–${r.reps[1]}</td><td>${r.rir}</td><td>${load}</td></tr>`; }).join('')}
        </tbody></table></div></div>`).join('')}
    </section>
    <section class="card">
      <div class="card-h"><h2>Proyección de cargas</h2><span class="muted">kg · primera semana de cada fase</span></div>
      <div class="tbl-wrap"><table class="tbl proj"><thead><tr><th>Ejercicio</th>${cols.map((c) => `<th>S${c}${c === 25 ? ' 🎯' : ''}</th>`).join('')}</tr></thead><tbody>
      ${keys.map((k) => `<tr><td>${esc(EX[k].name)}</td>${cols.map((c) => `<td>${fmtKg(planLoad(k, c))}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>
      <p class="muted small">La proyección es la guía. La carga sugerida al registrar se ajusta a lo que realmente lograste (progresión doble) y no se adelanta más de dos saltos al plan.</p>
    </section>`;
  }

  function viewRegistrar() {
    const cw = currentWeek();
    const w = ui.regW || cw.w;
    const sess = sessionsOf(w);
    if (!sess.find((s) => s.id === ui.regS)) ui.regS = (sess.find((s) => !s.optional && !getSess(w, s.id)?.done) || sess[0]).id;
    ui.regW = w;
    const s = sess.find((x) => x.id === ui.regS);
    const st = getSess(w, s.id) || { date: defaultDate(w, s.id), done: false, items: {}, notes: '' };
    const wi = weekInfo(w);
    const work = s.ex.filter((e) => !['prep'].includes(EX[e].type));
    const doneCount = s.ex.filter((e) => itemDone(e, w, st.items[e])).length;
    return `<section class="card reg-head k-${wi.kind}">
      <div class="reg-sel">
        <label>Semana<select data-action="sel-week">${Array.from({ length: 26 }, (_, i) => i + 1).map((i) => `<option value="${i}" ${i === w ? 'selected' : ''}>S${i} · ${KIND_LABEL[weekInfo(i).kind]}</option>`).join('')}</select></label>
        <label>Fecha<input type="date" data-action="sess-date" value="${esc(st.date)}"></label>
      </div>
      <div class="tabs">${sess.map((x) => `<button class="tab ${x.id === s.id ? 'on' : ''} ${getSess(w, x.id)?.done ? 'done' : ''}" data-action="sel-sess" data-s="${x.id}">${getSess(w, x.id)?.done ? '✓ ' : ''}${esc(tabLabel(x))}</button>`).join('')}</div>
      <p class="small"><span class="chip">${KIND_LABEL[wi.kind]}</span> ${weekTitle(wi)}</p>${s.travel && !s.optional ? travelNote(w) : ''}
      <div class="prog-line">${bar(doneCount / s.ex.length)}<span>${doneCount}/${s.ex.length} listos</span></div>
    </section>
    ${s.ex.map((e) => exCard(e, w, st)).join('')}
    <section class="card">
      <label class="full">Notas de la sesión<textarea data-action="sess-notes" rows="2" placeholder="Energía, molestias, cambios de ejercicio…">${esc(st.notes)}</textarea></label>
      <div class="reg-actions">${st.done
        ? `<span class="ok-msg">✓ Sesión terminada el ${fmtDateISO(st.date)}</span><button class="btn" data-action="reopen">Reabrir</button>`
        : `<button class="btn primary big" data-action="finish">Terminar sesión</button>`}</div>
      <p class="muted small">Al terminar, los ejercicios con series marcadas y sin peso escrito se guardan con la carga sugerida. ${work.length} ejercicios en esta rutina.</p>
    </section>`;
  }
  function itemDone(e, w, it) {
    if (!it || it.skip) return !!it?.skip;
    const r = rx(e, w);
    if (r.simple) return !!it.check;
    return (it.sets || []).filter(Boolean).length >= r.sets;
  }
  function exCard(e, w, st) {
    const ex = EX[e]; const r = rx(e, w); const it = st.items[e] || {};
    const done = itemDone(e, w, it);
    if (r.simple) {
      return `<article class="ex-card simple ${done ? 'done' : ''}" data-ex="${e}">
        <button class="bigcheck ${it.check ? 'on' : ''}" data-action="toggle-check" aria-label="Marcar">${it.check ? '✓' : ''}</button>
        <div class="ex-body"><div class="ex-cat">${esc(ex.cat)}</div><h4>${esc(ex.name)}</h4><div class="ex-rx">${r.text}</div>
        ${ex.type === 'cardio' ? `<label class="inl">Minutos<input type="number" inputmode="numeric" min="0" data-field="min" value="${it.min ?? ''}" placeholder="25"></label>` : ''}</div></article>`;
    }
    const sg = suggest(e, w);
    const setsArr = Array.from({ length: r.sets }, (_, i) => !!(it.sets || [])[i]);
    let sugHtml = '';
    if (ex.type === 'bw') {
      sugHtml = `<div class="ex-sug">Objetivo: <b>${esc(sg.text)}</b>${sg.last ? ` · Última: ${sg.last.band ? esc(sg.last.band) + ' × ' : ''}${sg.last.reps} reps` : ''}</div>`;
      var lvHtml = levelsOf(ex) ? `<label class="span-all">${ex.band ? 'Banda o lastre' : 'Variante'}<select data-field="band">${levelsOf(ex).map((b) => `<option ${((it.band || sg.level || defLevel(ex)) === b) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>` : '';
    } else {
      const tag = sg.status === 'up' ? '<span class="tag up">adelantado</span>' : sg.status === 'down' ? '<span class="tag down">bajo el plan</span>' : sg.status === 'ok' ? '<span class="tag ok">en plan</span>' : '';
      sugHtml = `<div class="ex-sug">${sg.kg != null ? `Sugerido: <b>${fmtKg(sg.kg)} kg</b> ${tag}` : '<b>Elige una carga</b> con la que llegues al rango con RIR 3'}${sg.plan != null && sg.source === 'log' ? ` · plan ${fmtKg(sg.plan)} kg` : ''}${sg.last ? ` · última ${fmtKg(sg.last.kg)} kg × ${sg.last.reps ?? '?'}${sg.last.rir != null ? ` (RIR ${sg.last.rir})` : ''}` : histLine(e)}${ex.unit ? ` · <i>${ex.unit}</i>` : ''}</div>`;
    }
    return `<article class="ex-card ${done ? 'done' : ''} ${it.skip ? 'skipped' : ''}" data-ex="${e}">
      <div class="ex-head"><div><div class="ex-cat">${esc(ex.cat)}${ex.isNew ? ' · <span class="new">nuevo</span>' : ''}</div><h4>${esc(ex.name)}</h4></div>
        <button class="link" data-action="toggle-skip">${it.skip ? 'Retomar' : 'Omitir'}</button></div>
      <div class="ex-rx">${r.text}</div>
      ${ex.how ? `<p class="ex-how">${esc(ex.how)}</p>` : ''}
      ${videoHtml(ex)}
      ${sugHtml}
      ${it.skip ? '' : `<div class="sets" role="group" aria-label="Series">${setsArr.map((on, i) => `<button class="set ${on ? 'on' : ''}" data-action="toggle-set" data-i="${i}">${on ? '✓' : i + 1}</button>`).join('')}</div>
      <div class="ex-inputs">
        ${ex.type === 'bw'
          ? lvHtml
          : `<label>Peso kg<input type="text" inputmode="decimal" data-field="kg" value="${it.kg != null ? fmtKg(it.kg) : ''}" placeholder="${sg.kg != null ? fmtKg(sg.kg) : 'kg'}"></label>`}
        <label>Reps (serie más baja)<input type="number" inputmode="numeric" min="0" data-field="reps" value="${it.reps ?? ''}" placeholder="${r.reps[0]}–${r.reps[1]}"></label>
        <label>RIR real<input type="number" inputmode="numeric" min="0" max="6" data-field="rir" value="${it.rir ?? ''}" placeholder="${r.rir}"></label>
      </div>`}
    </article>`;
  }
  function videoHtml(ex) {
    if (!ex.video) return '';
    const q = encodeURIComponent(ex.name.replace(/\(.*?\)/g, '') + ' técnica');
    return `<div class="ex-video"><a class="vid" href="https://www.youtube.com/watch?v=${esc(ex.video)}" target="_blank" rel="noopener">
      <img src="https://i.ytimg.com/vi/${esc(ex.video)}/mqdefault.jpg" alt="" loading="lazy" width="112" height="63" onerror="this.remove()"><span class="play">▶</span></a>
      <div><a href="https://www.youtube.com/watch?v=${esc(ex.video)}" target="_blank" rel="noopener"><b>Ver video de ejemplo</b></a>${ex.videoLang === 'en' ? ' <span class="muted">(en inglés)</span>' : ''}<br>
      <a class="muted" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">más videos en YouTube</a></div></div>`;
  }
  function histLine(e) {
    const h = P.HISTORY.filter((x) => x.ex === e && x.kg != null).pop();
    return h ? ` · último en el sheet ${fmtKg(h.kg)} kg × ${h.reps} (${fmtDateISO(h.date)})` : '';
  }

  function viewMetas() {
    const ad = adherence();
    const keys = Object.keys(EX).filter((k) => EX[k].key);
    const others = Object.keys(EX).filter((k) => !EX[k].key && EX[k].goal != null);
    const goalsDone = keys.filter((k) => goalProgress(k).done).length;
    const cw = currentWeek();
    const hw = S.habits[cw.w] || {};
    return `<section class="rings">
      ${ring(ad.pct, 'Adherencia', ad.req ? `${ad.done}/${ad.req} hasta la semana pasada` : 'aún sin semanas cerradas')}
      ${ring(ad.doneAll / ad.reqAll, 'Sesiones del plan', `${ad.doneAll} de ${ad.reqAll} · ${ad.cardio} cardio`)}
      ${ring(goalsDone / keys.length, 'Metas logradas', `${goalsDone} de ${keys.length} ejercicios clave`)}
    </section>
    <section class="card"><div class="card-h"><h2>Metas de fuerza a 6 meses</h2><span class="muted">la fuerza en 8–12 reps es tu mejor indicador de músculo ganado</span></div>
      <div class="goals">${keys.map((k) => goalCard(k)).join('')}</div>
    </section>
    <section class="card"><div class="card-h"><h2>Accesorios</h2></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ejercicio</th><th>Partida</th><th>Mejor ahora</th><th>Meta</th><th>Avance</th></tr></thead><tbody>
      ${others.map((k) => { const g = goalProgress(k); return `<tr><td>${esc(EX[k].name)}</td><td>${fmtKg(EX[k].start)}</td><td>${fmtKg(g.site)}</td><td>${fmtKg(EX[k].goal)}</td><td class="w-bar">${bar(g.pct)}</td></tr>`; }).join('')}
      </tbody></table></div></section>
    ${bodySection()}
    <section class="card"><div class="card-h"><h2>Hábitos · semana ${cw.w}</h2><span class="muted">sin esto el músculo no crece</span></div>
      <div class="habits">${P.HABITS.map((h) => `<label class="habit"><input type="checkbox" data-action="habit" data-h="${h.id}" data-w="${cw.w}" ${hw[h.id] ? 'checked' : ''}><span>${h.label}</span></label>`).join('')}</div>
      <div class="heat">${Array.from({ length: 26 }, (_, i) => { const n = P.HABITS.filter((h) => S.habits[i + 1]?.[h.id]).length; return `<i class="h${n}" title="S${i + 1}: ${n}/3"></i>`; }).join('')}</div>
      <p class="muted small">Cada cuadro es una semana; más oscuro = más hábitos cumplidos.</p>
    </section>`;
  }
  function goalCard(k) {
    const ex = EX[k]; const g = goalProgress(k);
    if (k === 'dominadas') {
      return `<div class="goal ${g.done ? 'done' : ''}"><div class="goal-h"><h4>${esc(ex.name)}</h4><span class="pct">${Math.round(g.pct * 100)}%</span></div>
        ${bar(g.pct)}<div class="goal-nums"><span>Partida <b>${g.startLabel}</b></span><span>Mejor <b>${esc(g.nowLabel)}</b></span><span>Meta <b>${g.goalLabel}</b></span></div>
        <p class="muted small">Progresa así: cuando completes ${EX.dominadas.reps[1]} reps en tu nivel actual, pasa al siguiente: sin banda → lastre 2,5 kg → 5 kg (mochila con discos o cinturón de lastre).</p></div>`;
    }
    return `<div class="goal ${g.done ? 'done' : ''}"><div class="goal-h"><h4>${esc(ex.name)}</h4><span class="pct">${g.done ? '🎯 ' : ''}${Math.round(g.pct * 100)}%</span></div>
      ${bar(g.pct)}<div class="goal-nums"><span>Partida <b>${fmtKg(ex.start)} kg</b></span><span>Mejor <b>${g.site != null ? fmtKg(g.site) + ' kg' : '—'}</b></span><span>Meta <b>${fmtKg(ex.goal)} kg</b></span></div>
      ${g.hist != null && g.hist > ex.start ? `<p class="muted small">Tu mejor marca antes de la pausa fue ${fmtKg(g.hist)} kg: deberías recuperarla rápido.</p>` : ''}
      ${liftChart(k)}</div>`;
  }
  function bodySection() {
    const b = [...S.body].sort((a, c) => (a.date < c.date ? -1 : 1));
    const start = S.settings.bodyStart ?? b[0]?.weight ?? null;
    const target = start != null ? start + Number(S.settings.gainGoal || 0) : null;
    const last = b.filter((x) => x.weight != null).pop();
    let rateMsg = '';
    const ws = b.filter((x) => x.weight != null);
    if (ws.length >= 2) {
      const a = ws.find((x) => daysBetween(x.date, last.date) <= 35) || ws[0];
      const days = daysBetween(a.date, last.date);
      if (days >= 10) {
        const perWeek = ((last.weight - a.weight) / a.weight) * 100 / (days / 7);
        const r = perWeek.toLocaleString('es-CL', { maximumFractionDigits: 2 });
        rateMsg = perWeek < 0.15 ? `Ritmo ${r} % por semana: algo bajo. Si las cargas se estancan, suma una porción más al día.`
          : perWeek > 0.6 ? `Ritmo ${r} % por semana: alto. Parte de eso puede ser grasa; ajusta un poco la comida.`
          : `Ritmo ${r} % por semana: dentro del rango sugerido (0,25–0,5 %).`;
      }
    }
    const waists = b.filter((x) => x.waist != null);
    const waistMsg = waists.length >= 2 && waists[waists.length - 1].waist - waists[0].waist > 3 ? '<p class="warn small">La cintura subió más de 3 cm desde la primera medición: el superávit puede estar alto.</p>' : '';
    const pts = ws.map((x) => ({ x: weekOfISO(x.date) + (daysBetween(iso(weekStart(weekOfISO(x.date))), x.date) / 7), y: x.weight, t: `${fmtDateISO(x.date)} · ${fmtKg(x.weight)} kg` }));
    const pctBody = start != null && last && target !== start ? clamp((last.weight - start) / (target - start), 0, 1) : null;
    return `<section class="card"><div class="card-h"><h2>Cuerpo</h2><span class="muted">pésate 1 vez por semana · medidas cada 4 semanas</span></div>
      <div class="body-goal">
        <label>Peso inicial (kg)<input type="text" inputmode="decimal" data-action="set-bodystart" value="${S.settings.bodyStart != null ? fmtKg(S.settings.bodyStart) : ''}" placeholder="${b[0]?.weight != null ? fmtKg(b[0].weight) : 'ej. 72'}"></label>
        <label>Meta de aumento en 6 meses (kg)<input type="text" inputmode="decimal" data-action="set-gain" value="${fmtKg(S.settings.gainGoal)}"></label>
        <div class="bg-sum">${target != null ? `Meta: <b>${fmtKg(target)} kg</b> · actual <b>${last ? fmtKg(last.weight) + ' kg' : '—'}</b>${pctBody != null ? bar(pctBody) : ''}` : 'Escribe tu peso inicial para calcular la meta. Un aumento de 2–4 kg en 6 meses es un buen ritmo para ganar músculo con poca grasa.'}</div>
      </div>
      ${rateMsg ? `<p class="small">${rateMsg}</p>` : ''}${waistMsg}
      ${pts.length ? chart({ series: [{ points: pts, cls: 'real', dots: true }], goal: target, xMin: 1 }) : ''}
      <form class="body-form" data-action="body-add">
        <label>Fecha<input type="date" name="date" value="${todayISO()}" required></label>
        <label>Peso kg<input name="weight" inputmode="decimal" placeholder="72,5"></label>
        <label>Cintura cm<input name="waist" inputmode="decimal"></label>
        <label>Brazo cm<input name="arm" inputmode="decimal"></label>
        <label>Pecho cm<input name="chest" inputmode="decimal"></label>
        <label>Muslo cm<input name="thigh" inputmode="decimal"></label>
        <button class="btn primary" type="submit">Agregar</button>
      </form>
      ${b.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Peso</th><th>Cintura</th><th>Brazo</th><th>Pecho</th><th>Muslo</th><th></th></tr></thead><tbody>
        ${b.slice().reverse().map((x) => `<tr><td>${fmtDateISO(x.date)}</td><td>${fmtKg(x.weight)}</td><td>${fmtKg(x.waist)}</td><td>${fmtKg(x.arm)}</td><td>${fmtKg(x.chest)}</td><td>${fmtKg(x.thigh)}</td><td><button class="link" data-action="body-del" data-id="${x.id}">borrar</button></td></tr>`).join('')}
      </tbody></table></div>` : ''}
    </section>`;
  }

  function viewGuia() {
    return `<section class="card prose">
      <h2>Cómo funciona el plan</h2>
      <p><b>Estructura.</b> 2 semanas de reentrada y 6 bloques de 4 semanas. En cada bloque, 3 semanas suben poco a poco el esfuerzo (más series, menos repeticiones en reserva) y la cuarta es de descarga. La semana 25 es de marcas y la 26 cierra con descarga y medición final.</p>
      <p><b>Por qué la reentrada.</b> Después de unas 4 semanas sin entrenar, la fuerza vuelve rápido, pero tendones y articulaciones tardan más en readaptarse. Empezar al 70–80 % de tu último registro (piernas al 70 %, porque no las entrenas desde septiembre) evita molestias y agujetas fuertes. Desde la semana 3 vuelves a tus cargas y pasas a 4 días.</p>
      <p><b>Rutinas.</b> Mantienes tu Superior A (empuje) y Superior B (tracción). Las piernas pasan a 2 días: Inferior A (sentadilla) e Inferior B (cadera: peso muerto rumano e hip thrust). Se suman remo con mancuerna, zancada atrás y sentadilla búlgara para más volumen. El cardio queda como sesión suave opcional, lejos de las piernas.</p>
      <h3>Progresión doble</h3>
      <ol><li>Cada ejercicio tiene un rango de repeticiones (por ejemplo 8–12).</li>
      <li>Cuando todas las series llegan al tope del rango con el RIR indicado, la próxima vez sube el salto mínimo: 2,5 kg en barra, 1,25 kg en press militar, 2 kg en polea, 1 kg en mancuernas.</li>
      <li>Si no llegas al tope, mantén el peso e intenta sumar 1 repetición.</li>
      <li>Si quedas 3 o más repeticiones bajo el rango, baja un salto.</li></ol>
      <p>El sitio hace esta cuenta por ti a partir de lo que registras en <i>Peso</i>, <i>Reps (serie más baja)</i> y <i>RIR real</i>.</p>
      <h3>RIR: repeticiones en reserva</h3>
      <p>Cuántas repeticiones más podrías haber hecho con buena técnica. RIR 3 = podías hacer 3 más. Trabajar con RIR 1–3 genera casi el mismo estímulo que ir al fallo, con mucha menos fatiga.</p>
      <h3>Semana de descarga</h3>
      <p>Mismos ejercicios, 2 series, ~10 % menos peso y RIR 4. Adelántala si durante 2 sesiones seguidas no llegas a las repeticiones, duermes mal varios días o aparece dolor articular.</p>
      <h3>Si faltas</h3>
      <ul><li><b>Una sesión:</b> hazla al día siguiente o sigue con la próxima.</li>
      <li><b>Una semana:</b> repite esa semana.</li>
      <li><b>Dos semanas o más:</b> baja 10 % las cargas y haz una semana como la semana 2 de reentrada. Puedes mover la fecha de inicio en Ajustes.</li></ul>
      <h3>Días sin implementos</h3>
      <p>En los periodos que marques en Ajustes (por ejemplo un viaje), cada sesión pasa a cuerpo completo solo con peso corporal: <b>A</b> (búlgara, flexiones, remo en marco de puerta, puente de glúteo a una pierna, pike, superman, crunch inverso) y <b>B</b> (sentadilla lenta, remo bajo una mesa firme, fondos en silla, peso muerto rumano a una pierna, Y-T-W, talones a una pierna, dead bug). Sin pesas, el estímulo viene de acercarse más al fallo (RIR 1–2), bajar lento y subir de variante cuando pasas el tope de repeticiones. Una o dos semanas así mantienen el músculo sin problema; al volver, retomas tus cargas donde las dejaste.</p>
      <h3>Comida, sueño y peso</h3>
      <p>Para ganar músculo con poca grasa: un superávit ligero (unas 200–300 kcal sobre lo que mantienes), proteína de 1,6 a 2,2 g por kg de peso al día repartida en 3–4 comidas, y 7–9 horas de sueño. Un ritmo de 0,25–0,5 % de tu peso por semana es razonable. Si la cintura sube rápido mientras las cargas no, el superávit está alto. Es una guía general, no una pauta médica ni nutricional.</p>
      <h3>Calentamiento</h3>
      <p>5–8 min de movilidad y 2 series de aproximación en el primer básico (50 % × 8 y 75 % × 4). Si un ejercicio te duele en la articulación, cámbialo por una variante y anótalo; si el dolor sigue, consulta a un profesional.</p>
    </section>
    <section class="card">
      <h2>Ajustes</h2>
      <div class="settings">
        <label>Lunes de inicio (semana 1)<input type="date" data-action="set-start" value="${S.settings.startDate}"></label>
      </div>
      <p class="muted small">Cambiar la fecha mueve el calendario completo; tus registros quedan asociados a su número de semana.</p>
      <h2>Periodos sin implementos</h2>
      <p class="small">Las sesiones planificadas entre estas fechas se cambian por rutinas de cuerpo completo solo con peso corporal (sin barra para colgarse). Útil para viajes o vacaciones.</p>
      <div class="travel-list">${(S.settings.travel || []).map((t, i) => `<div class="travel-row"><span><b>${esc(t.label || 'Sin implementos')}</b> · ${fmtDateISO(t.from)} – ${fmtDateISO(t.to)} · semana${weekOfISO(t.from) === weekOfISO(t.to) ? ' ' + weekOfISO(t.from) : 's ' + weekOfISO(t.from) + '–' + weekOfISO(t.to)}</span><button class="link" data-action="travel-del" data-i="${i}">quitar</button></div>`).join('') || '<p class="muted small">Ninguno.</p>'}</div>
      <form class="travel-form" data-action="travel-add">
        <label>Desde<input type="date" name="from" required></label>
        <label>Hasta<input type="date" name="to" required></label>
        <label>Nombre<input name="label" placeholder="Viaje"></label>
        <button class="btn" type="submit">Agregar</button>
      </form>
      <h2>Tus datos</h2>
      <p class="small">Todo se guarda solo en este navegador. Exporta un respaldo de vez en cuando, sobre todo antes de cambiar de teléfono o borrar datos del navegador.</p>
      <div class="data-btns">
        <button class="btn" data-action="export-json">Descargar respaldo (.json)</button>
        <label class="btn file">Restaurar respaldo<input type="file" accept="application/json,.json" data-action="import-json" hidden></label>
        <button class="btn" data-action="export-csv">Exportar para Base-Ejercicios (.csv)</button>
        <button class="btn danger" data-action="reset">Borrar todo</button>
      </div>
      <p class="muted small">El CSV tiene las mismas columnas que tu hoja Base-Ejercicios (Tipo de rutina, Semana, Fecha de Sesión, Categoría, Ejercicio, Peso KG, Series, Repeticiones, Tiempo de descanso, RIR) y solo incluye sesiones terminadas. Ábrelo y pega las filas al final de la Hoja 1.</p>
    </section>`;
  }

  /* ---------- Render ---------- */
  const VIEWS = { hoy: viewHoy, plan: viewPlan, registrar: viewRegistrar, metas: viewMetas, guia: viewGuia };
  const $view = document.getElementById('view');
  function render(keepScroll) {
    const y = window.scrollY;
    $view.innerHTML = VIEWS[ui.route]();
    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === ui.route));
    const cw = currentWeek();
    document.getElementById('wk-chip').textContent = cw.before ? 'Empieza ' + fmtShort(parseD(S.settings.startDate)) : `Semana ${cw.w}/26`;
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  function go(route) { ui.route = route; if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route); render(); }

  /* ---------- Eventos ---------- */
  document.addEventListener('click', (ev) => {
    const nav = ev.target.closest('[data-nav]');
    if (nav) { ev.preventDefault(); go(nav.dataset.nav); return; }
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    const card = el.closest('[data-ex]');
    if (a === 'route') go(el.dataset.r);
    else if (a === 'pick-week') { ui.planWeek = Number(el.dataset.w); if (ui.route !== 'plan') go('plan'); else render(true); }
    else if (a === 'go-reg') { ui.regW = Number(el.dataset.w); ui.regS = el.dataset.s; go('registrar'); }
    else if (a === 'sel-sess') { ui.regS = el.dataset.s; render(true); }
    else if (a === 'toggle-set' && card) {
      const st = ensureSess(ui.regW, ui.regS); const it = (st.items[card.dataset.ex] ||= {});
      const i = Number(el.dataset.i); const done = (it.sets || []).filter(Boolean).length;
      it.sets = Array(done === i + 1 ? i : i + 1).fill(true);
      save(); render(true);
    } else if (a === 'toggle-check' && card) {
      const st = ensureSess(ui.regW, ui.regS); const it = (st.items[card.dataset.ex] ||= {});
      it.check = !it.check; save(); render(true);
    } else if (a === 'toggle-skip' && card) {
      const st = ensureSess(ui.regW, ui.regS); const it = (st.items[card.dataset.ex] ||= {});
      it.skip = !it.skip; save(); render(true);
    } else if (a === 'finish') finishSession();
    else if (a === 'reopen') { const st = ensureSess(ui.regW, ui.regS); st.done = false; save(); render(true); }
    else if (a === 'travel-del') { S.settings.travel.splice(Number(el.dataset.i), 1); save(); render(true); toast('Periodo quitado'); }
    else if (a === 'body-del') { S.body = S.body.filter((x) => String(x.id) !== el.dataset.id); save(); render(true); }
    else if (a === 'export-json') download(`plan-hipertrofia-respaldo-${todayISO()}.json`, JSON.stringify(S, null, 2), 'application/json');
    else if (a === 'export-csv') exportCSV();
    else if (a === 'reset') { if (window.confirm('¿Borrar todos tus registros de este navegador? No se puede deshacer.')) { S = defaults(); save(); render(); toast('Datos borrados'); } }
  });

  document.addEventListener('change', (ev) => {
    const el = ev.target;
    const a = el.dataset.action;
    const card = el.closest('[data-ex]');
    if (el.dataset.field && card) {
      const st = ensureSess(ui.regW, ui.regS); const it = (st.items[card.dataset.ex] ||= {});
      const f = el.dataset.field;
      it[f] = f === 'band' ? el.value : num(el.value);
      const lvSel = card.querySelector('select[data-field="band"]');
      if (lvSel && it.band == null) it.band = lvSel.value;
      save(); render(true); return;
    }
    if (a === 'sel-week') { ui.regW = Number(el.value); ui.regS = null; render(true); }
    else if (a === 'sess-date') { const st = ensureSess(ui.regW, ui.regS); st.date = el.value || st.date; save(); }
    else if (a === 'sess-notes') { const st = ensureSess(ui.regW, ui.regS); st.notes = el.value; save(); }
    else if (a === 'habit') { const w = el.dataset.w; (S.habits[w] ||= {})[el.dataset.h] = el.checked; save(); render(true); }
    else if (a === 'set-bodystart') { S.settings.bodyStart = num(el.value); save(); render(true); }
    else if (a === 'set-gain') { S.settings.gainGoal = num(el.value) ?? 0; save(); render(true); }
    else if (a === 'set-start') {
      if (!el.value) return;
      const d = parseD(el.value);
      if (d.getDay() !== 1) toast('Ojo: la fecha no es lunes. Las semanas empezarán ese día.');
      S.settings.startDate = el.value; save(); render(true);
    } else if (a === 'import-json') importJSON(el.files[0]);
  });

  document.addEventListener('submit', (ev) => {
    const f = ev.target;
    if (f.dataset.action === 'travel-add') {
      ev.preventDefault();
      const fd = new FormData(f);
      const t = { from: fd.get('from'), to: fd.get('to'), label: String(fd.get('label') || '').trim() || 'Sin implementos' };
      if (!t.from || !t.to || t.to < t.from) { toast('Revisa las fechas'); return; }
      (S.settings.travel ||= []).push(t); save(); render(true); toast('Periodo agregado');
      return;
    }
    if (f.dataset.action !== 'body-add') return;
    ev.preventDefault();
    const fd = new FormData(f);
    const row = { id: Date.now(), date: fd.get('date') };
    for (const k of ['weight', 'waist', 'arm', 'chest', 'thigh']) row[k] = num(fd.get(k));
    if (['weight', 'waist', 'arm', 'chest', 'thigh'].every((k) => row[k] == null)) { toast('Escribe al menos un valor'); return; }
    S.body.push(row);
    if (S.settings.bodyStart == null && row.weight != null) S.settings.bodyStart = row.weight;
    save(); render(true); toast('Medición guardada');
  });

  function finishSession() {
    const w = ui.regW; const sid = ui.regS;
    const st = ensureSess(w, sid);
    const s = sessionsOf(w).find((x) => x.id === sid);
    let touched = 0;
    for (const e of s.ex) {
      const it = st.items[e] || {};
      const r = rx(e, w);
      if (r.simple || it.skip) continue;
      const setsDone = (it.sets || []).filter(Boolean).length;
      if (setsDone || it.reps != null) touched++;
      if (EX[e].type !== 'bw' && it.kg == null && setsDone) { const sg = suggest(e, w); if (sg.kg != null) { it.kg = sg.kg; st.items[e] = it; } }
      if (EX[e].type === 'bw' && levelsOf(EX[e]) && it.band == null && (setsDone || it.reps != null)) { it.band = suggest(e, w).level || defLevel(EX[e]); st.items[e] = it; }
    }
    if (!touched && !s.ex.some((e) => st.items[e]?.check)) { toast('Marca al menos una serie antes de terminar'); return; }
    st.done = true; save(); render(true); toast('Sesión guardada ✓');
  }

  function exportCSV() {
    const head = ['Tipo de rutina', 'Semana', 'Fecha de Sesión', 'Categoría', 'Ejercicio', 'Peso KG', 'Series', 'Repeticiones', 'Tiempo de descanso', 'RIR'];
    const rows = [head];
    const keys = Object.keys(S.sessions).filter((k) => S.sessions[k].done).sort((a, b) => (S.sessions[a].date < S.sessions[b].date ? -1 : 1));
    for (const k of keys) {
      const [wS, sid] = k.split('|'); const w = Number(wS);
      const st = S.sessions[k]; const s = sessionsOf(w).find((x) => x.id === sid); if (!s) continue;
      const d = parseD(st.date); const date = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
      for (const e of s.ex) {
        const it = st.items[e] || {}; const r = rx(e, w); const ex = EX[e];
        if (it.skip) continue;
        if (r.simple) { if (it.check) rows.push([s.name, w, date, ex.cat, ex.sheet + (it.min ? ` ${it.min} min` : ''), '', '', '', '', '']); continue; }
        const setsDone = (it.sets || []).filter(Boolean).length;
        if (!setsDone && it.reps == null) continue;
        rows.push([s.name, w, date, ex.cat, ex.sheet + (it.band && it.band !== defLevel(ex) ? ` (${fmtLevel(ex, it.band).toLowerCase()})` : ''), it.kg != null ? String(it.kg).replace('.', ',') : '', setsDone || r.sets, it.reps ?? '', `${r.rest} sg`, it.rir ?? r.rir]);
      }
    }
    if (rows.length === 1) { toast('Aún no hay sesiones terminadas'); return; }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    download(`base-ejercicios-export-${todayISO()}.csv`, '﻿' + csv, 'text/csv');
  }
  function importJSON(file) {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const d = JSON.parse(rd.result);
        if (!d || typeof d.sessions !== 'object') throw new Error('formato');
        S = merge(d);
        save(); render(); toast('Respaldo restaurado');
      } catch (e) { toast('El archivo no es un respaldo válido'); }
    };
    rd.readAsText(file);
  }
  function download(name, content, type) {
    const blob = new Blob([content], { type });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  let toastT;
  function toast(msg) {
    const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400);
  }

  window.addEventListener('hashchange', () => { const r = location.hash.slice(1); if (VIEWS[r] && r !== ui.route) { ui.route = r; render(); } });
  const initial = location.hash.slice(1);
  if (VIEWS[initial]) ui.route = initial;
  render();
})();
