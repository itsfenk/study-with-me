// Study Room API (Vercel serverless + Upstash Redis): leaderboard, cloud sync, live rooms.
const crypto = require('crypto');

const find = re => process.env[Object.keys(process.env).find(k => re.test(k))];
const URL_ = find(/(KV_REST_API_URL|UPSTASH_REDIS_REST_URL)$/);
const KEY = find(/(KV_REST_API_TOKEN|UPSTASH_REDIS_REST_TOKEN)$/);

const MAX_BODY = 220000, MAX_STATE = 150000, MAX_USERS = 500, MAX_MEMBERS = 30;
const STATE_KEYS = ['tasks', 'park', 'revs', 'sub', 'subGoals', 'plan', 'exam', 'calTiers', 'goal', 'tech', 'theme', 'mode', 'ui', 'uiLang', 'keys', 'sessions'];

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
  const json = JSON.stringify(Object.fromEntries(STATE_KEYS.filter(k => k in s).map(k => [k, s[k]])));
  return json.length <= MAX_STATE ? json : false;
};
const hash = t => crypto.createHash('sha256').update(String(t)).digest('hex');
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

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

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!URL_ || !KEY) return res.status(503).json({ error: 'قاعدة البيانات مش متوصلة. وصّل Upstash Redis من Storage واعمل Redeploy.' });
    if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    // Vercel sets these headers itself, so clients cannot spoof them there
    const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
    if (await limited(ip, 240, 60)) return res.status(429).json({ error: 'طلبات كتير. استنى دقيقة وجرّب تاني.' });

    if (req.method === 'GET') {
      const code = cleanCode(req.query && req.query.room);
      if (code) return res.json({ room: publicRoom(await readRoom(code)) });
      const users = (await redis('HVALS', 'sr:users')).map(v => { const { name, log, live } = JSON.parse(v); return { name, log, live }; });
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10');
      return res.json({ users });
    }

    if (+req.headers['content-length'] > MAX_BODY) return res.status(413).json({ error: 'البيانات كبيرة أوي.' });
    let body;
    try { body = req.body || {}; } catch { return res.status(400).json({ error: 'طلب غير صالح.' }); }
    if (typeof body !== 'object' || JSON.stringify(body).length > MAX_BODY) return res.status(413).json({ error: 'البيانات كبيرة أوي.' });

    if (body.action === 'room') return await room(body, ip, res);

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
      if (!token || !stored || !same(stored, hash(token))) return taken();
      user.th = stored;
      delete user.token;
      const next = clean(body.log);
      for (const d in next) user.log[d] = Math.max(user.log[d] || 0, next[d]);
      user.log = clean(user.log);
      if (body.live) user.live = Date.now();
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
