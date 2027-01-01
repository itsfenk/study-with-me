const ALLOWED_AVATARS = new Set(['m1','m2','m3','m4','f1','f2','f3','f4','s1','s2','s3','s4','is_m1','is_m2','is_m3','is_m4','is_f1','is_f2','is_f3','is_f4']);
// Study Room API (Vercel serverless + Upstash Redis): leaderboard, cloud sync, live rooms.
const crypto = require('crypto');

const find = re => process.env[Object.keys(process.env).find(k => re.test(k))];
const URL_ = find(/(KV_REST_API_URL|UPSTASH_REDIS_REST_URL)$/);
const KEY = find(/(KV_REST_API_TOKEN|UPSTASH_REDIS_REST_TOKEN)$/);

const MAX_BODY = 220000, MAX_STATE = 150000, MAX_USERS = 500, MAX_MEMBERS = 30;
const STATE_KEYS = ['tasks', 'park', 'revs', 'sub', 'subGoals', 'plan', 'plans', 'exam', 'exams', 'calTiers', 'goal', 'tech', 'cf', 'cb', 'cl', 'cn', 'theme', 'treeStyle', 'mode', 'ui', 'uiLang', 'keys', 'sessions', 'resources', 'breakLinks', 'rewards', 'wirdUrl', 'wirdDoneDay', 'breakLog', 'trophies', 'tourCode', 'tourUnit', 'tourTokens', 'cur', 'scene', 'intent', 'auto', 'away', 'bi', 'buddy', 'calcDays', 'calcHrs', 'clock', 'featCheckin', 'followRoom', 'font', 'fx', 'lang', 'lastEnergy', 'lbRange', 'notif', 'nudgeTab', 'revMastered', 'room', 'trees', 'calMode', 'groupCode', 'groups', 'groupTokens', 'tours', 'tourArchive', 'telemetry', 'subjects', 'awayUpdated', 'avatar', 'activeMode', 'activities', 'activeActs', 'actLog', 'playCfg', 'featHeatmap'];

async function call(path, body) {
  const r = await fetch(URL_ + path, { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: JSON.stringify(body) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j;
}
const redis = async (...cmd) => (await call('', cmd)).result;
const pipeline = async cmds => (await call('/pipeline', cmds)).map(x => { if (x.error) throw new Error(x.error); return x.result; });

// fixed-window counter; returns true when the limit is exceeded
async function limited(key, max, seconds) {
  const k = `sr:rl:${key}:${Math.floor(Date.now() / (seconds * 1000))}`;
  const [hits] = await pipeline([['INCR', k], ['EXPIRE', k, seconds * 2]]);
  return hits > max;
}

const dayStr = offset => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
const clean = log => {
  const min = dayStr(-120), max = dayStr(1); // no far-future or ancient dates
  return Object.fromEntries(Object.entries(log && typeof log === 'object' ? log : {})
    .filter(([d]) => /^\d{4}-\d\d-\d\d$/.test(d) && d >= min && d <= max).sort().slice(-90)
    .map(([d, m]) => [d, Math.max(0, Math.min(960, Math.round(+m) || 0))]));
};
// strips control and invisible/bidi characters used to impersonate other names
const cleanName = s => String(s || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
const cleanState = s => {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
  const picked = {};
  for (const k of STATE_KEYS) if (Object.prototype.hasOwnProperty.call(s, k) && s[k] !== undefined) picked[k] = s[k];
  const json = JSON.stringify(picked);
  return json.length <= MAX_STATE ? json : false;
};
const hash = t => crypto.createHash('sha256').update(String(t)).digest('hex');
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

// A registered name can only be used to create or newly join with that account's token.
async function ownsName(uid, body) {
  if (!await redis('HGET', 'sr:users', uid)) return true;
  return verifyAccountToken(uid, body.accountToken || body.token);
}
const NAME_TAKEN = { error: 'الاسم ده مسجّل لحساب تاني. ادخل بكود الاسترجاع بتاعك أو اختار اسم غيره.' };

async function readRoom(code) {
  const [raw, flat] = await pipeline([['GET', 'sr:room:' + code], ['HGETALL', 'sr:roomm:' + code]]);
  if (!raw) return null;
  const { run, len, used, t0, brk, host } = JSON.parse(raw);
  const now = Date.now(), members = [], stale = [];
  for (let i = 0; i < (flat || []).length; i += 2) {
    const m = JSON.parse(flat[i + 1]);
    if (now - m.seen < 90000) members.push([flat[i], m]); else stale.push(flat[i]);
  }
  if (stale.length) await redis('HDEL', 'sr:roomm:' + code, ...stale);
  return { code, run, len, used, t0, brk, host, now, members: Object.fromEntries(members.map(([, m]) => [m.name, m])), ids: members.map(([id]) => id) };
}
const publicRoom = r => { if (r) delete r.ids; return r; };

async function room(body, ip, res) {
  const code = cleanCode(body.code);
  if (code.length < 2) return res.status(400).json({ error: 'كود الغرفة من حرفين لـ 12 حرف.' });
  const name = cleanName(body.name) || 'Guest';
  const id = String(body.cid || name).replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 40) || 'guest';
  const key = 'sr:room:' + code, mkey = 'sr:roomm:' + code;

  if (body.op === 'leave') {
    await redis('HDEL', mkey, id);
    return res.json({ room: publicRoom(await readRoom(code)) });
  }
  let rm = await readRoom(code);
  if (!rm) {
    if (await limited('newroom:' + ip, 20, 3600)) return res.status(429).json({ error: 'أنشأت غرف كتير. استنى شوية.' });
    await redis('SET', key, JSON.stringify({ run: false, len: 1500, used: 0, t0: Date.now(), brk: false, host: name }), 'EX', 43200, 'NX');
  } else if (!rm.ids.includes(id) && rm.ids.length >= MAX_MEMBERS) {
    return res.status(403).json({ error: 'الغرفة مليانة.' });
  }
  if (body.op === 'setTimer' && typeof body.run === 'boolean') {
    await redis('SET', key, JSON.stringify({
      run: body.run, brk: !!body.brk, host: name, t0: Date.now(),
      len: Math.max(60, Math.min(7200, Math.round(+body.len || 1500))),
      used: Math.max(0, Math.min(7200, +body.used || 0)),
    }), 'EX', 43200);
  }
  await pipeline([
    ['HSET', mkey, id, JSON.stringify({ name, seen: Date.now(), studying: !!body.studying })],
    ['EXPIRE', mkey, 43200], ['EXPIRE', key, 43200],
  ]);
  return res.json({ room: publicRoom(await readRoom(code)) });
}


const TOUR_TTL = 86400 * 180;
const genTourCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) out += chars[bytes[i] % chars.length];
  return out;
};
const sumAll = log => Object.values(log && typeof log === 'object' ? log : {})
  .reduce((s, m) => s + (Math.max(0, +m) || 0), 0);

// minutes studied since the tournament started; backdated days before it don't count
const tourMins = (meta, info, log) => {
  const total = meta.startDay
    ? sumAll(Object.fromEntries(Object.entries(log).filter(([d]) => d >= meta.startDay)))
    : sumAll(log);
  const base = Number.isFinite(+info.baseline) ? +info.baseline : total;
  return Math.max(0, Math.round(total - base));
};


async function verifyAccountToken(uid, token) {
  if (!token) return false;
  const raw = await redis('HGET', 'sr:users', uid);
  if (!raw) return false;
  const u = JSON.parse(raw);
  const stored = u.th || (u.token && hash(u.token));
  return !!(stored && same(stored, hash(token)));
}
const verifyHash = (storedHash, token) => !!(storedHash && token && same(storedHash, hash(token)));
const parseEndDate = (str) => {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return 0;
  const ms = Date.parse(str + 'T23:59:59.999Z');
  return Number.isFinite(ms) ? ms : 0;
};
const cleanGoalMin = (val, fallback = 2000, allowZero = false) => {
  if (allowZero && (val === 0 || val === '0')) return 0;
  const n = Math.round(+val);
  if (!Number.isFinite(n) || n <= 0) return allowZero ? 0 : fallback;
  return Math.max(10, Math.min(525600, n));
};
const cleanEndsAt = (val, now = Date.now()) => {
  const ms = Math.round(+val || 0);
  if (!ms || ms < now + 60000 || ms > now + 367 * 86400000) return 0;
  return ms;
};

async function readTour(code) {
  const [raw, flat] = await pipeline([['GET', 'sr:tour:' + code], ['HGETALL', 'sr:tourm:' + code]]);
  if (!raw) return null;
  const meta = JSON.parse(raw);
  const now = Date.now();
  const status = meta.status === 'waiting'
    ? 'waiting'
    : (meta.endsAt && now >= meta.endsAt ? 'finished' : 'active');
  const entries = [];
  for (let i = 0; i < (flat || []).length; i += 2) {
    entries.push([flat[i], JSON.parse(flat[i + 1])]);
  }
  const userRaws = entries.length ? await pipeline(entries.map(([k]) => ['HGET', 'sr:users', k])) : [];
  const final = meta.final || {};
  const members = entries.map(([id, info], idx) => {
    const u = userRaws[idx] ? JSON.parse(userRaws[idx]) : null;
    const log = u && u.log ? u.log : (info.log || {});
    let mins = 0;
    if (status === 'finished' && meta.final) mins = +final[id] || 0;
    else if (status !== 'waiting') mins = tourMins(meta, info, log);
    const pct = meta.goalMin > 0 ? Math.min(100, Math.round(mins / meta.goalMin * 1000) / 10) : 0;
    return {
      id,
      name: (u && u.name) || info.name,
      mins,
      pct,
      done: status !== 'waiting' && meta.goalMin > 0 && mins >= meta.goalMin,
      live: !!(u && u.live && now - u.live < 90000),
      avatar: (u && ALLOWED_AVATARS.has(u.avatar)) ? u.avatar : undefined,
    };
  }).sort((a, b) => b.mins - a.mins || a.name.localeCompare(b.name));
  // Mark champion when finished (highest score > 0) or first to hit goal
  if (status === 'finished' && members.length && members[0].mins > 0) members[0].winner = true;
  if (status === 'finished' && !meta.final) {
    meta.final = Object.fromEntries(members.map(m => [m.id, m.mins]));
    await redis('SET', 'sr:tour:' + code, JSON.stringify(meta), 'EX', TOUR_TTL);
  }
  members.forEach(m => delete m.id);
  const { final: _, hostTokenHash: _h, hostId: _hi, ...pub } = meta;
  return { ...pub, status, now, members };
}

async function tournament(body, ip, res) {
  const op = String(body.op || 'get');
  const rawName = cleanName(body.name) || 'Guest';
  const uid = rawName.toLowerCase();
  const userLog = clean(body.log);
  // existing members are untouched, so nobody gets signed out by this check
  if ((op === 'create' || (op === 'join' && !await redis('HGET', 'sr:tourm:' + cleanCode(body.code), uid))) && !await ownsName(uid, body)) return res.status(403).json(NAME_TAKEN);

  if (op === 'create') {
    if (await limited('newtour:' + ip, 15, 3600)) return res.status(429).json({ error: 'أنشأت مسابقات كتير. استنى شوية.' });
    const tname = cleanName(body.title || body.tname) || 'مسابقة المذاكرة';
    const nowCreate = Date.now();
    const isOpenGoal = !!body.openGoal || body.goalMin === 0 || body.goalMin === '0';
    const goalMin = isOpenGoal ? 0 : cleanGoalMin(body.goalMin, 2000, false);
    const endDate = typeof body.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.endDate) ? body.endDate : '';
    const targetEndsAt = cleanEndsAt(body.endsAt, nowCreate) || (endDate ? parseEndDate(endDate) : 0);
    const durationDays = targetEndsAt > nowCreate
      ? Math.max(1, Math.min(365, Math.ceil((targetEndsAt - nowCreate) / 86400000)))
      : Math.max(0, Math.min(365, Math.round(+body.durationDays || 0)));
    let code = '';
    for (let i = 0; i < 6; i++) {
      const tryCode = genTourCode();
      const hostToken = crypto.randomUUID();
      const meta = {
        code: tryCode,
        name: tname,
        goalMin,
        durationDays,
        endDate: endDate || undefined,
        targetEndsAt: targetEndsAt > nowCreate ? targetEndsAt : 0,
        status: 'waiting',
        startedAt: 0,
        endsAt: 0,
        host: rawName,
        hostId: uid,
        hostTokenHash: hash(hostToken),
        createdAt: nowCreate
      };
      var createdHostToken = hostToken;
      const ok = await redis('SET', 'sr:tour:' + tryCode, JSON.stringify(meta), 'EX', TOUR_TTL, 'NX');
      if (ok) { code = tryCode; break; }
    }
    if (!code) return res.status(500).json({ error: 'تعذّر توليد كود المسابقة، جرّب تاني.' });
    const base = Math.round(sumAll(userLog));
    await pipeline([
      ['HSET', 'sr:tourm:' + code, uid, JSON.stringify({ name: rawName, authHash: hash(createdHostToken), log: userLog, baseline: base, joinedAt: Date.now() })],
      ['EXPIRE', 'sr:tourm:' + code, TOUR_TTL],
      ['HSET', 'sr:utour:' + uid, code, '1'],
      ['EXPIRE', 'sr:utour:' + uid, TOUR_TTL],
    ]);
    return res.json({ tournament: await readTour(code), hostToken: createdHostToken, memberToken: createdHostToken });
  }

  const code = cleanCode(body.code);
  if (code.length < 2) return res.status(400).json({ error: 'كود المسابقة غير صحيح.' });

  if (op === 'get') {
    const t = await readTour(code);
    if (!t) return res.status(404).json({ error: 'مفيش مسابقة بالكود ده.' });
    return res.json({ tournament: t });
  }

  if (op === 'start') {
    const raw = await redis('GET', 'sr:tour:' + code);
    if (!raw) return res.status(404).json({ error: 'مفيش مسابقة بالكود ده.' });
    const meta = JSON.parse(raw);
    if (meta.hostId) {
      const isHostId = uid === meta.hostId;
      const okTok = verifyHash(meta.hostTokenHash, body.token) || await verifyAccountToken(meta.hostId, body.token);
      if (!isHostId || !okTok) return res.status(403).json({ error: 'المضيف بس يقدر يبدأ المسابقة.' });
    }
    if (meta.status !== 'waiting') return res.json({ tournament: await readTour(code) });
    const flat = await redis('HGETALL', 'sr:tourm:' + code);
    const entries = [];
    for (let i = 0; i < (flat || []).length; i += 2) entries.push([flat[i], JSON.parse(flat[i + 1])]);
    const userRaws = entries.length ? await pipeline(entries.map(([k]) => ['HGET', 'sr:users', k])) : [];
    // the host's local date, accepted only within a day of the server's
    const startDay = /^\d{4}-\d\d-\d\d$/.test(body.today) && body.today >= dayStr(-1) && body.today <= dayStr(1) ? body.today : dayStr(0);
    meta.startDay = startDay;
    const hsets = entries.map(([k, info], idx) => {
      const u = userRaws[idx] ? JSON.parse(userRaws[idx]) : null;
      const log = u && u.log ? u.log : (info.log || {});
      const base = Math.round(sumAll(log));
      return ['HSET', 'sr:tourm:' + code, k, JSON.stringify({ ...info, log, baseline: startDay ? Math.round(+log[startDay] || 0) : base })];
    });
    const now = Date.now();
    meta.status = 'active';
    meta.startedAt = now;
    const presetEnd = (meta.targetEndsAt && meta.targetEndsAt > now)
      ? meta.targetEndsAt
      : (meta.endDate && parseEndDate(meta.endDate) > now ? parseEndDate(meta.endDate) : 0);
    if (presetEnd) {
      meta.endsAt = presetEnd;
      meta.durationDays = Math.max(1, Math.min(365, Math.ceil((presetEnd - now) / 86400000)));
    } else {
      meta.endsAt = meta.durationDays > 0 ? now + meta.durationDays * 86400000 : 0;
    }
    await pipeline([
      ['SET', 'sr:tour:' + code, JSON.stringify(meta), 'EX', TOUR_TTL],
      ...hsets,
      ['EXPIRE', 'sr:tourm:' + code, TOUR_TTL],
    ]);
    return res.json({ tournament: await readTour(code) });
  }

  // Host-only helper
  const requireHost = async (tCode) => {
    const raw = await redis('GET', 'sr:tour:' + tCode);
    if (!raw) return { err: [404, 'مفيش مسابقة بالكود ده.'] };
    const meta = JSON.parse(raw);
    if (meta.hostId) {
      const isHostId = uid === meta.hostId;
      const okTok = verifyHash(meta.hostTokenHash, body.token) || await verifyAccountToken(meta.hostId, body.token);
      if (!isHostId || !okTok) return { err: [403, 'المضيف بس يقدر يعدّل المسابقة.'] };
    }
    return { meta };
  };

  if (op === 'edit') {
    const { meta, err } = await requireHost(code);
    if (err) return res.status(err[0]).json({ error: err[1] });
    const now = Date.now();
    if (body.title !== undefined) meta.name = cleanName(body.title) || meta.name;
    if (body.openGoal === true || body.goalMin === 0 || body.goalMin === '0') {
      meta.goalMin = 0;
    } else if (body.goalMin !== undefined) {
      meta.goalMin = cleanGoalMin(body.goalMin, meta.goalMin || 2000, false);
    }
    const newEndTs = body.endsAt ? cleanEndsAt(body.endsAt, now) : (body.endDate ? parseEndDate(body.endDate) : 0);
    if (body.endDate === '') {
      delete meta.endDate;
      meta.targetEndsAt = 0;
    }
    if (newEndTs > now) {
      meta.endDate = typeof body.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.endDate) ? body.endDate : meta.endDate;
      meta.targetEndsAt = newEndTs;
      const baseStart = meta.startedAt > 0 ? meta.startedAt : now;
      meta.durationDays = Math.max(1, Math.min(365, Math.ceil((newEndTs - baseStart) / 86400000)));
      if (meta.startedAt > 0) {
        meta.endsAt = newEndTs;
        meta.status = 'active';
        delete meta.final;
      }
    } else if (body.durationDays !== undefined) {
      const dd = Math.max(0, Math.min(365, Math.round(+body.durationDays || 0)));
      meta.durationDays = dd;
      if (dd === 0) { delete meta.endDate; meta.targetEndsAt = 0; }
      if (meta.startedAt > 0) {
        meta.endsAt = dd > 0 ? meta.startedAt + dd * 86400000 : 0;
        if (!meta.endsAt || meta.endsAt > now) { meta.status = 'active'; delete meta.final; }
      }
    }
    await redis('SET', 'sr:tour:' + code, JSON.stringify(meta), 'EX', TOUR_TTL);
    return res.json({ tournament: await readTour(code) });
  }

  if (op === 'extend') {
    const { meta, err } = await requireHost(code);
    if (err) return res.status(err[0]).json({ error: err[1] });
    const addGoal = Math.max(0, Math.min(525600, Math.round(+body.addGoalMin || 0)));
    const addDays = Math.max(0, Math.min(365, Math.round(+body.addDays || 0)));
    if (body.openGoal === true || body.goalMin === 0 || body.goalMin === '0') meta.goalMin = 0;
    else if (body.goalMin !== undefined) meta.goalMin = cleanGoalMin(body.goalMin, meta.goalMin || 2000, true);
    else if (addGoal > 0) meta.goalMin = Math.min(525600, (meta.goalMin || 0) + addGoal);
    const now = Date.now();
    if (!meta.startedAt) meta.startedAt = now;
    const extEndTs = body.endsAt ? cleanEndsAt(body.endsAt, now) : (body.endDate ? parseEndDate(body.endDate) : 0);
    if (extEndTs > now) {
      meta.endsAt = extEndTs;
      if (typeof body.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.endDate)) meta.endDate = body.endDate;
      meta.durationDays = Math.max(1, Math.min(365, Math.ceil((meta.endsAt - meta.startedAt) / 86400000)));
    } else if (addDays > 0) {
      const baseEnd = meta.endsAt && meta.endsAt > now ? meta.endsAt : now;
      meta.endsAt = baseEnd + addDays * 86400000;
      meta.durationDays = Math.max(meta.durationDays || 0, Math.ceil((meta.endsAt - meta.startedAt) / 86400000));
    } else if (body.openEnded) {
      meta.endsAt = 0;
      meta.durationDays = 0;
      delete meta.endDate;
    }
    meta.status = 'active';
    delete meta.final;
    await redis('SET', 'sr:tour:' + code, JSON.stringify(meta), 'EX', TOUR_TTL);
    return res.json({ tournament: await readTour(code) });
  }

  if (op === 'rematch') {
    const { meta, err } = await requireHost(code);
    if (err) return res.status(err[0]).json({ error: err[1] });
    if (await limited('newtour:' + ip, 15, 3600)) return res.status(429).json({ error: 'أنشأت مسابقات كتير. استنى شوية.' });
    const flat = await redis('HGETALL', 'sr:tourm:' + code);
    const entries = [];
    for (let i = 0; i < (flat || []).length; i += 2) entries.push([flat[i], JSON.parse(flat[i + 1])]);
    const userRaws = entries.length ? await pipeline(entries.map(([k]) => ['HGET', 'sr:users', k])) : [];
    const newTitle = cleanName(body.title) || (meta.name + ' #2').slice(0, 20);
    const newOpenGoal = body.openGoal === true || body.goalMin === 0 || body.goalMin === '0' || (body.goalMin === undefined && meta.goalMin === 0);
    const newGoal = newOpenGoal ? 0 : cleanGoalMin(body.goalMin !== undefined ? body.goalMin : meta.goalMin, 2000, false);
    const newDays = Math.max(0, Math.min(365, Math.round(body.durationDays !== undefined ? +body.durationDays : (meta.durationDays || 7))));
    const startNow = body.startNow !== false;
    const startDay = /^\d{4}-\d\d-\d\d$/.test(body.today) && body.today >= dayStr(-1) && body.today <= dayStr(1) ? body.today : dayStr(0);
    const now = Date.now();
    let newCode = '';
    const newHostToken = crypto.randomUUID();
    for (let i = 0; i < 6; i++) {
      const tryCode = genTourCode();
      const newMeta = {
        code: tryCode,
        name: newTitle,
        goalMin: newGoal,
        durationDays: newDays,
        status: startNow ? 'active' : 'waiting',
        startDay: startNow ? startDay : undefined,
        startedAt: startNow ? now : 0,
        endsAt: startNow && newDays > 0 ? now + newDays * 86400000 : 0,
        host: meta.host || rawName,
        hostId: meta.hostId || uid,
        hostTokenHash: hash(newHostToken),
        prevCode: code,
        createdAt: now
      };
      const ok = await redis('SET', 'sr:tour:' + tryCode, JSON.stringify(newMeta), 'EX', TOUR_TTL, 'NX');
      if (ok) { newCode = tryCode; break; }
    }
    if (!newCode) return res.status(500).json({ error: 'تعذّر توليد كود المسابقة الجديدة.' });
    const cmds = [];
    entries.forEach(([k, info], idx) => {
      const u = userRaws[idx] ? JSON.parse(userRaws[idx]) : null;
      const log = u && u.log ? u.log : (info.log || {});
      const base = startNow ? Math.round(+log[startDay] || 0) : Math.round(sumAll(log));
      cmds.push(['HSET', 'sr:tourm:' + newCode, k, JSON.stringify({
        name: (u && u.name) || info.name,
        authHash: k === (meta.hostId || uid) ? hash(newHostToken) : info.authHash,
        log,
        baseline: base,
        joinedAt: now
      })]);
      cmds.push(['HSET', 'sr:utour:' + k, newCode, '1']);
      cmds.push(['EXPIRE', 'sr:utour:' + k, TOUR_TTL]);
    });
    cmds.push(['EXPIRE', 'sr:tourm:' + newCode, TOUR_TTL]);
    if (cmds.length) await pipeline(cmds);
    return res.json({ tournament: await readTour(newCode), hostToken: newHostToken, memberToken: newHostToken });
  }

  if (op === 'leave') {
    const mRaw = await redis('HGET', 'sr:tourm:' + code, uid);
    if (!mRaw) return res.status(404).json({ error: 'العضو مش موجود في المسابقة.' });
    const mInfo = JSON.parse(mRaw);
    const okTok = verifyHash(mInfo.authHash, body.token) || await verifyAccountToken(uid, body.token);
    if (!okTok) return res.status(403).json({ error: 'مش مسموح تخرّج عضو تاني.' });
    await redis('HDEL', 'sr:tourm:' + code, uid);
    return res.json({ tournament: await readTour(code) });
  }

  if (op === 'join') {
    const raw = await redis('GET', 'sr:tour:' + code);
    if (!raw) return res.status(404).json({ error: 'مفيش مسابقة بالكود ده.' });
    const meta = JSON.parse(raw);
    const exists = await redis('HGET', 'sr:tourm:' + code, uid);
    const cur = await readTour(code);
    if (!exists && (cur.members || []).length >= MAX_MEMBERS) return res.status(403).json({ error: 'المسابقة مليانة.' });
    if (exists) {
      // Keep existing baseline when re-joining/refreshing
      return res.json({ tournament: cur });
    }
    const uRaw = await redis('HGET', 'sr:users', uid);
    const u = uRaw ? JSON.parse(uRaw) : null;
    const baseLog = u && u.log ? u.log : userLog;
    const base = meta.startDay
      ? Math.round(sumAll(Object.fromEntries(Object.entries(baseLog).filter(([d]) => d >= meta.startDay))))
      : Math.round(sumAll(baseLog));
    const memberToken = crypto.randomUUID();
    await pipeline([
      ['HSET', 'sr:tourm:' + code, uid, JSON.stringify({ name: rawName, authHash: hash(memberToken), log: userLog, baseline: base, joinedAt: Date.now() })],
      ['EXPIRE', 'sr:tourm:' + code, TOUR_TTL],
      ['EXPIRE', 'sr:tour:' + code, TOUR_TTL],
      ['HSET', 'sr:utour:' + uid, code, '1'],
      ['EXPIRE', 'sr:utour:' + uid, TOUR_TTL],
    ]);
    return res.json({ tournament: await readTour(code), memberToken });
  }

  return res.status(400).json({ error: 'عملية مسابقة غير معروفة.' });
}


const GROUP_TTL = 86400 * 180;
async function readGroup(code) {
  const [raw, flat] = await pipeline([['GET', 'sr:grp:' + code], ['HGETALL', 'sr:grpm:' + code]]);
  if (!raw) return null;
  const meta = JSON.parse(raw);
  const now = Date.now();
  const entries = [];
  for (let i = 0; i < (flat || []).length; i += 2) entries.push([flat[i], JSON.parse(flat[i + 1])]);
  const userRaws = entries.length ? await pipeline(entries.map(([k]) => ['HGET', 'sr:users', k])) : [];
  const members = entries.map(([id, info], idx) => {
    const u = userRaws[idx] ? JSON.parse(userRaws[idx]) : null;
    return {
      name: (u && u.name) || info.name,
      log: (u && u.log) || info.log || {},
      live: !!(u && u.live && now - u.live < 90000),
      avatar: (u && ALLOWED_AVATARS.has(u.avatar)) ? u.avatar : undefined,
    };
  });
  const { hostTokenHash: _h, hostId: _hi, ...pub } = meta;
  return { ...pub, now, members };
}

async function groupBoard(body, ip, res) {
  const op = String(body.op || 'get');
  const rawName = cleanName(body.name) || 'Guest';
  const uid = rawName.toLowerCase();
  const userLog = clean(body.log);
  // existing members are untouched, so nobody gets signed out by this check
  if ((op === 'create' || (op === 'join' && !await redis('HGET', 'sr:grpm:' + cleanCode(body.code), uid))) && !await ownsName(uid, body)) return res.status(403).json(NAME_TAKEN);

  if (op === 'create') {
    if (await limited('newgrp:' + ip, 15, 3600)) return res.status(429).json({ error: 'أنشأت جروبات كتير. استنى شوية.' });
    const gname = cleanName(body.title || body.gname) || 'ليدر بورد خاص';
    const memberToken = crypto.randomUUID();
    let code = '';
    for (let i = 0; i < 6; i++) {
      const tryCode = genTourCode();
      const meta = { code: tryCode, name: gname, host: rawName, hostId: uid, hostTokenHash: hash(memberToken), createdAt: Date.now() };
      const ok = await redis('SET', 'sr:grp:' + tryCode, JSON.stringify(meta), 'EX', GROUP_TTL, 'NX');
      if (ok) { code = tryCode; break; }
    }
    if (!code) return res.status(500).json({ error: 'تعذّر توليد كود الجروب.' });
    await pipeline([
      ['HSET', 'sr:grpm:' + code, uid, JSON.stringify({ name: rawName, authHash: hash(memberToken), log: userLog, joinedAt: Date.now() })],
      ['EXPIRE', 'sr:grpm:' + code, GROUP_TTL],
    ]);
    return res.json({ group: await readGroup(code), memberToken });
  }

  const code = cleanCode(body.code);
  if (code.length < 2) return res.status(400).json({ error: 'كود الجروب غير صحيح.' });

  if (op === 'get') {
    const g = await readGroup(code);
    if (!g) return res.status(404).json({ error: 'مفيش جروب بالكود ده.' });
    return res.json({ group: g });
  }

  if (op === 'join') {
    const raw = await redis('GET', 'sr:grp:' + code);
    if (!raw) return res.status(404).json({ error: 'مفيش جروب بالكود ده.' });
    const cur = await readGroup(code);
    const exists = await redis('HGET', 'sr:grpm:' + code, uid);
    if (!exists && (cur.members || []).length >= MAX_MEMBERS) return res.status(403).json({ error: 'الجروب مليان.' });
    if (exists) {
      const mInfo = JSON.parse(exists);
      const okTok = verifyHash(mInfo.authHash, body.token) || await verifyAccountToken(uid, body.token);
      if (!okTok) return res.status(403).json({ error: 'الاسم ده موجود بالفعل في الجروب.' });
      // Update guest member log if they aren't using global account
      await redis('HSET', 'sr:grpm:' + code, uid, JSON.stringify({ ...mInfo, log: userLog }));
      return res.json({ group: await readGroup(code) });
    }
    const memberToken = crypto.randomUUID();
    await pipeline([
      ['HSET', 'sr:grpm:' + code, uid, JSON.stringify({ name: rawName, authHash: hash(memberToken), log: userLog, joinedAt: Date.now() })],
      ['EXPIRE', 'sr:grpm:' + code, GROUP_TTL],
      ['EXPIRE', 'sr:grp:' + code, GROUP_TTL],
    ]);
    return res.json({ group: await readGroup(code), memberToken });
  }

  if (op === 'leave') {
    const mRaw = await redis('HGET', 'sr:grpm:' + code, uid);
    if (!mRaw) return res.status(404).json({ error: 'العضو مش موجود في الجروب.' });
    const mInfo = JSON.parse(mRaw);
    const okTok = verifyHash(mInfo.authHash, body.token) || await verifyAccountToken(uid, body.token);
    if (!okTok) return res.status(403).json({ error: 'مش مسموح تخرّج عضو تاني.' });
    await redis('HDEL', 'sr:grpm:' + code, uid);
    return res.json({ group: await readGroup(code) });
  }

  return res.status(400).json({ error: 'عملية جروب غير معروفة.' });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  try {
    if (!URL_ || !KEY) return res.status(503).json({ error: 'قاعدة البيانات مش متوصلة. وصّل Upstash Redis من Storage واعمل Redeploy.' });
    if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    // Vercel sets these headers itself, so clients cannot spoof them there
    const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
    if (await limited(ip, 120, 60)) return res.status(429).json({ error: 'طلبات كتير. استنى دقيقة وجرّب تاني.' });

    if (req.method === 'GET') {
      const gcode = cleanCode(req.query && req.query.group);
      if (gcode) {
        const g = await readGroup(gcode);
        if (!g) {
          if (await limited('miss:' + ip, 30, 600)) return res.status(429).json({ error: 'محاولات كتير غلط. استنى شوية.' });
          return res.status(404).json({ error: 'مفيش جروب بالكود ده.' });
        }
        return res.json({ group: g });
      }
      const tcode = cleanCode(req.query && req.query.tour);
      if (tcode) {
        const t = await readTour(tcode);
        if (!t) {
          if (await limited('miss:' + ip, 30, 600)) return res.status(429).json({ error: 'محاولات كتير غلط. استنى شوية.' });
          return res.status(404).json({ error: 'مفيش مسابقة بالكود ده.' });
        }
        return res.json({ tournament: t });
      }
      const code = cleanCode(req.query && req.query.room);
      if (code) return res.json({ room: publicRoom(await readRoom(code)) });
      // v12.0 Privacy-first: NO public global user list dump! Users join Private Groups by code.
      return res.json({ users: [], private: true });
    }

    // Same-origin CSRF check for browser POST requests
    const origin = req.headers['origin'];
    const host = req.headers['x-forwarded-host'] || req.headers['host'];
    if (origin && host) {
      try {
        if (new URL(origin).host !== String(host).split(',')[0].trim()) {
          return res.status(403).json({ error: 'طلب غير مصرح به.' });
        }
      } catch {
        return res.status(403).json({ error: 'طلب غير مصرح به.' });
      }
    }

    if (+req.headers['content-length'] > MAX_BODY) return res.status(413).json({ error: 'البيانات كبيرة أوي.' });
    let body;
    try { body = req.body || {}; } catch { return res.status(400).json({ error: 'طلب غير صالح.' }); }
    if (!body || typeof body !== 'object' || Array.isArray(body) || JSON.stringify(body).length > MAX_BODY) return res.status(413).json({ error: 'البيانات كبيرة أوي.' });

    if (body.action === 'reset-code') {
      if (await limited('admin:' + ip, 5, 900)) return res.status(429).json({ error: 'استنى شوية.' });
      const k = process.env.SR_ADMIN_KEY || '';
      if (k.length < 16 || !same(hash(k), hash(body.adminKey || ''))) return res.status(403).json({ error: 'طلب غير مصرح به.' });
      const id = cleanName(body.name).toLowerCase(), u = JSON.parse(await redis('HGET', 'sr:users', id) || 'null');
      if (!u) return res.status(404).json({ error: 'مفيش حساب بالاسم ده.' });
      const token = crypto.randomUUID();
      u.th = hash(token); delete u.token;
      await redis('HSET', 'sr:users', id, JSON.stringify(u));
      return res.json({ code: u.name + '#' + token });
    }
    if (body.action === 'room') return await room(body, ip, res);
    if (body.action === 'group') return await groupBoard(body, ip, res);
    if (body.action === 'tournament') return await tournament(body, ip, res);

    const n = cleanName(body.name);
    if (n.length < 2 || n.includes('#')) return res.status(400).json({ error: 'الاسم من 2 لـ 20 حرف ومن غير #.' });
    const id = n.toLowerCase(), skey = 'sr:state:' + id;
    const state = cleanState(body.state);
    const at = Date.now(), wrap = (s, t = at) => `{"at":${t},"s":${s}}`;
    if (state === false) return res.status(413).json({ error: 'بيانات المزامنة كبيرة أوي.' });
    const taken = () => res.status(409).json({ error: 'الاسم ده محجوز، جرّب اسم تاني.' });

    let user = JSON.parse(await redis('HGET', 'sr:users', id) || 'null');
    let token = body.token;
    if (!user) {
      if (token) return res.status(404).json({ error: 'كود الاسترجاع غلط: مفيش حساب بالاسم ده.' });
      if (await redis('HLEN', 'sr:users') >= MAX_USERS) return res.status(403).json({ error: 'The board is full.' });
      if (await limited('signup:' + ip, 10, 86400)) return res.status(429).json({ error: 'عملت حسابات كتير النهارده.' });
      token = crypto.randomUUID();
      user = { name: n, th: hash(token), log: clean(body.log) };
      if (!await redis('HSETNX', 'sr:users', id, JSON.stringify(user))) return taken();
      if (state) await redis('SET', skey, wrap(state));
    } else {
      // accounts created by the old version kept the raw token; upgrade them to a hash
      const stored = user.th || (user.token && hash(user.token));
      if (!token || !stored || !same(stored, hash(token))) { if (await limited('authfail:' + ip, 20, 900)) return res.status(429).json({ error: 'محاولات دخول غلط كتير. استنى 15 دقيقة.' }); return taken(); }
      user.th = stored;
      delete user.token;
      // freeze any tournament that already ended before taking in newer minutes
      const mine = await redis('HGETALL', 'sr:utour:' + id) || [];
      for (let i = 0; i < mine.length; i += 2) await readTour(mine[i]);
      const next = clean(body.log);
      for (const d in next) user.log[d] = Math.max(user.log[d] || 0, next[d]);
      user.log = clean(user.log);
      if (body.live) user.live = Date.now();
      const reqAv = (body.state && body.state.avatar) || body.avatar;
      if (ALLOWED_AVATARS.has(reqAv)) user.avatar = reqAv;
      // state lives in its own key so the leaderboard never loads it
      if (user.state && !state) await redis('SET', skey, wrap(JSON.stringify(user.state), user.stateAt || 1), 'NX');
      delete user.state;
      delete user.stateAt;
      if (state) await redis('SET', skey, wrap(state));
      await redis('HSET', 'sr:users', id, JSON.stringify(user));
    }
    const out = { name: user.name, token, log: user.log };
    if (state) out.stateAt = at;
    if (body.pull) {
      const saved = JSON.parse(await redis('GET', skey) || 'null');
      out.state = saved && saved.s;
      out.stateAt = saved ? saved.at : 0;
    }
    res.json(out);
  } catch (e) {
    console.error('board error:', e);
    res.status(500).json({ error: 'مشكلة في قاعدة البيانات. راجع Logs في Vercel.' });
  }
};
