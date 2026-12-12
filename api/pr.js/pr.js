
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const api_token = String(req.body?.api_token || '').trim();

  if (!api_token.startsWith('prsa_')) {
    return res.status(400).json({
      error: 'api_token_format_invalid'
    });
  }

  try {
    const url = new URL(
      'https://api.pr.social/api/v1/services'
    );

    url.searchParams.set('api_token', api_token);

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    const result = await response.text();

    res.setHeader('Content-Type', 'application/json');

    return res.status(response.status).send(result);

  } catch (error) {
    return res.status(502).json({
      error: 'pr_social_connection_failed',
      message: 'Impossible de joindre PR.social'
    });
  }
}
