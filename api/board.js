// Study Room API (Vercel serverless + Upstash Redis).
// Supports: Leaderboard, Full Cloud Sync (tasks/reviews/subjects/exam plan/prefs), and Live Study Rooms.
const find = re => process.env[Object.keys(process.env).find(k => re.test(k))];
const URL_ = find(/(KV_REST_API_URL|UPSTASH_REDIS_REST_URL)$/);
const KEY = find(/(KV_REST_API_TOKEN|UPSTASH_REDIS_REST_TOKEN)$/);
const redis = async (...cmd) => {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
};
const clean = log => Object.fromEntries(Object.entries(log || {})
  .filter(([d]) => /^\d{4}-\d\d-\d\d$/.test(d)).sort().slice(-90)
  .map(([d, m]) => [d, Math.max(0, Math.min(960, Math.round(+m) || 0))]));

const cleanRoomCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!URL_ || !KEY) return res.status(503).json({ error: 'قاعدة البيانات مش متوصلة. وصّل Upstash Redis من Storage واعمل Redeploy.' });

    // per-IP rate limit (240/min to support live room polling)
    const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'x').split(',')[0].trim();
    let hits = 1;
    try {
      const bucket = 'sr:rl:' + ip + ':' + Math.floor(Date.now() / 60000);
      const pr = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: JSON.stringify([['INCR', bucket], ['EXPIRE', bucket, 120]]) });
      const p = await pr.json();
      hits = (p && p[0] && p[0].result) || 1;
    } catch (e) {}
    if (hits > 240) return res.status(429).json({ error: 'طلبات كتير. استنى دقيقة وجرّب تاني.' });

    // Live Study Rooms via GET ?room=CODE
    if (req.method === 'GET') {
      const qRoom = cleanRoomCode(req.query && req.query.room);
      if (qRoom) {
        const raw = await redis('GET', 'sr:room:' + qRoom);
        if (!raw) return res.json({ room: null });
        const rm = JSON.parse(raw);
        const now = Date.now();
        rm.members = Object.fromEntries(Object.entries(rm.members || {}).filter(([, v]) => now - (v.seen || 0) < 90000));
        return res.json({ room: rm });
      }
      const all = (await redis('HVALS', 'sr:users')).map(v => JSON.parse(v));
      return res.json({ users: all.map(({ name, log, live }) => ({ name, log, live })) });
    }

    if ((req.headers['content-length'] || 0) > 220000) return res.status(413).json({ error: 'البيانات كبيرة أوي.' });

    const body = req.body || {};

    // Live Study Rooms via POST { action: 'room', ... }
    if (body.action === 'room') {
      const code = cleanRoomCode(body.code);
      if (code.length < 2) return res.status(400).json({ error: 'كود الغرفة من حرفين لـ 12 حرف.' });
      const memberName = String(body.name || 'Guest').trim().slice(0, 20) || 'Guest';
      const now = Date.now();
      const raw = await redis('GET', 'sr:room:' + code);
      const rm = raw ? JSON.parse(raw) : { code, run: false, len: 1500, used: 0, t0: now, brk: false, host: memberName, members: {} };
      rm.members = Object.fromEntries(Object.entries(rm.members || {}).filter(([, v]) => now - (v.seen || 0) < 90000));
      rm.members[memberName] = { seen: now, studying: !!rm.run && !rm.brk };
      if (body.op === 'setTimer' && typeof body.run === 'boolean') {
        rm.run = body.run;
        rm.brk = !!body.brk;
        rm.len = Math.max(60, Math.min(7200, Math.round(+body.len || 1500)));
        rm.used = Math.max(0, Math.min(7200, +body.used || 0));
        rm.t0 = now;
        rm.host = memberName;
      }
      if (body.op === 'leave') delete rm.members[memberName];
      await redis('SET', 'sr:room:' + code, JSON.stringify(rm), 'EX', 43200);
      return res.json({ room: rm });
    }

    const { name, token, log, live, state } = body;
    const n = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 20);
    if (n.length < 2 || n.includes('#')) return res.status(400).json({ error: 'الاسم من 2 لـ 20 حرف ومن غير #.' });
    const id = n.toLowerCase();
    let user = JSON.parse(await redis('HGET', 'sr:users', id) || 'null');
    if (!user) {
      if (await redis('HLEN', 'sr:users') >= 500) return res.status(403).json({ error: 'The board is full.' });
      user = { name: n, token: crypto.randomUUID(), log: clean(log), state: (state && typeof state === 'object') ? state : null, stateAt: state ? Date.now() : 0 };
      if (!await redis('HSETNX', 'sr:users', id, JSON.stringify(user))) return res.status(409).json({ error: 'الاسم ده محجوز، جرّب اسم تاني.' });
      return res.json(user);
    }
    if (user.token !== token) return res.status(409).json({ error: 'الاسم ده محجوز، جرّب اسم تاني.' });
    const next = clean(log);
    for (const d in next) user.log[d] = Math.max(user.log[d] || 0, next[d]);
    user.log = clean(user.log);
    if (live) user.live = Date.now();
    // Full cloud sync (tasks, reviews, subjects, exam plan, preferences)
    if (state && typeof state === 'object') {
      user.state = state;
      user.stateAt = Date.now();
    }
    await redis('HSET', 'sr:users', id, JSON.stringify(user));
    res.json(user);
  } catch (e) {
    console.error('board error:', e);
    res.status(500).json({ error: 'مشكلة في قاعدة البيانات. راجع Logs في Vercel.' });
  }
};
