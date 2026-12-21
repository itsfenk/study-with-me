// Study Room leaderboard API (Vercel serverless + Upstash Redis).
// Vercel may add a custom prefix to the variable names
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

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!URL_ || !KEY) return res.status(503).json({ error: 'قاعدة البيانات مش متوصلة. وصّل Upstash Redis من Storage واعمل Redeploy.' });

    // light per-IP rate limit, 120 requests/minute (fails open if Redis hiccups)
    const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'x').split(',')[0].trim();
    let hits = 1;
    try {
      const bucket = 'sr:rl:' + ip + ':' + Math.floor(Date.now() / 60000);
      const pr = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: JSON.stringify([['INCR', bucket], ['EXPIRE', bucket, 120]]) });
      const p = await pr.json();
      hits = (p && p[0] && p[0].result) || 1;
    } catch (e) {}
    if (hits > 120) return res.status(429).json({ error: 'طلبات كتير. استنى دقيقة وجرّب تاني.' });

    if (req.method === 'GET') {
      const all = (await redis('HVALS', 'sr:users')).map(v => JSON.parse(v));
      return res.json({ users: all.map(({ name, log, live }) => ({ name, log, live })) });
    }
    if ((req.headers['content-length'] || 0) > 20000) return res.status(413).json({ error: 'البيانات كبيرة أوي.' });

    const { name, token, log, live } = req.body || {};
    const n = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 20);
    if (n.length < 2 || n.includes('#')) return res.status(400).json({ error: 'الاسم من 2 لـ 20 حرف ومن غير #.' });
    const id = n.toLowerCase();
    let user = JSON.parse(await redis('HGET', 'sr:users', id) || 'null');
    if (!user) {
      if (await redis('HLEN', 'sr:users') >= 500) return res.status(403).json({ error: 'The board is full.' });
      user = { name: n, token: crypto.randomUUID(), log: clean(log) };
      if (!await redis('HSETNX', 'sr:users', id, JSON.stringify(user))) return res.status(409).json({ error: 'الاسم ده محجوز، جرّب اسم تاني.' });
      return res.json(user);
    }
    if (user.token !== token) return res.status(409).json({ error: 'الاسم ده محجوز، جرّب اسم تاني.' });
    const next = clean(log);
    for (const d in next) user.log[d] = Math.max(user.log[d] || 0, next[d]);
    user.log = clean(user.log);
    if (live) user.live = Date.now();
    await redis('HSET', 'sr:users', id, JSON.stringify(user));
    res.json(user);
  } catch (e) {
    console.error('board error:', e);
    res.status(500).json({ error: 'مشكلة في قاعدة البيانات. راجع Logs في Vercel.' });
  }
};
