export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  const { path, ...rest } = req.query;
  const target = 'https://api.pr.social/api/v1/' + (path || 'services');
  const qs = new URLSearchParams(rest).toString();
  const url = qs ? target + '?' + qs : target;
  try {
    const r = await fetch(url, { method: req.method, headers: { 'Content-Type': 'application/json' } });
    const text = await r.text();
    res.status(r.status).send(text);
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
}
