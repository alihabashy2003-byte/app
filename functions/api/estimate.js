// Cloudflare Pages Function: POST /api/estimate  {q, g}
// Needs secret ANTHROPIC_API_KEY. Optional: KV binding RL (daily limit per IP), var MODEL, var DAILY_LIMIT.
export async function onRequestPost({ request, env }) {
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  try {
    if (env.RL) {
      const ip = request.headers.get('CF-Connecting-IP') || 'x';
      const key = ip + ':' + new Date().toISOString().slice(0, 10);
      const n = +(await env.RL.get(key)) || 0;
      if (n >= (+env.DAILY_LIMIT || 30)) return J({ error: 'limit' }, 429);
      await env.RL.put(key, String(n + 1), { expirationTtl: 90000 });
    }
    const b = await request.json();
    const q = String(b.q || '').slice(0, 200).trim();
    const g = Math.min(5000, Math.max(0, +b.g || 0));
    if (!q) return J({ error: 'empty' }, 400);
    const prompt = 'Look up accurate nutrition data online for this food or meal: "' + q + '"' +
      (g ? '. Amount eaten: ' + g + ' g' : '. No amount given: assume one typical serving') +
      '. Egyptian and international foods are both common. Reply ONLY with JSON {"items":[{"name":"short name with amount","kcal":0,"p":0,"c":0,"f":0}]} giving totals for the amount eaten; p, c, f in grams, numbers only.';
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: env.MODEL || 'claude-haiku-5-5', max_tokens: 700,
        tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 2 }],
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!r.ok) return J({ error: 'upstream' }, 502);
    const d = await r.json();
    const text = (d.content || []).filter(x => x.type === 'text').map(x => x.text).join('');
    const m = text.match(/\{[\s\S]*\}/);
    const o = JSON.parse(m[0]);
    const items = (o.items || []).slice(0, 8).map(i => ({ name: String(i.name).slice(0, 80), kcal: +i.kcal || 0, p: +i.p || 0, c: +i.c || 0, f: +i.f || 0 }));
    return J({ items });
  } catch (e) { return J({ error: 'fail' }, 500); }
}
