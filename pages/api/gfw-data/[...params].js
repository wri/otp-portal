import { captureException } from 'utils/sentry';

// The requests services/gfw.js makes; a new one there needs its path added here
const ALLOWED_PATHS = /^(dataset\/gfw_integrated_alerts\/latest(\/query)?|analysis\/zonal\/\w+)$/;

export default async function handler(req, res) {
  const { params, ...query } = req.query;
  const path = params.join('/');
  if (req.method !== 'GET' || !ALLOWED_PATHS.test(path)) return res.status(404).end();

  const url = new URL(path, process.env.GFW_API);
  url.search = new URLSearchParams(query);

  try {
    const response = await fetch(url, {
      // GFW can limit a key to certain domains, which it checks against the referer
      headers: { 'x-api-key': process.env.GFW_API_KEY, referer: process.env.APP_URL }
    });
    if (!response.ok) throw new Error(`GFW HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);

    const body = await response.json();
    // same for every visitor and updated daily, so nginx keeps a copy too
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).json(body);
  } catch (err) {
    captureException(err, { extra: { path } });
    return res.status(502).end();
  }
}
