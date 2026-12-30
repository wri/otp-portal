import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { captureException } from 'utils/sentry';
import handler from '~/pages/api/gfw-data/[...params]';

vi.mock('utils/sentry', () => ({ captureException: vi.fn() }));

const ALERTS = 'dataset/gfw_integrated_alerts/latest';

async function callProxy(path, { method = 'GET', query } = {}) {
  const res = { status: vi.fn(() => res), setHeader: vi.fn(), json: vi.fn(), end: vi.fn() };
  await handler({ method, headers: { cookie: 'session=secret' }, query: { params: path.split('/'), ...query } }, res);
  return res;
}

describe('gfw proxy', () => {
  let fetchMock;

  beforeEach(() => {
    vi.stubEnv('GFW_API', 'https://gfw.example.org');
    vi.stubEnv('GFW_API_KEY', 'the-key');
    vi.stubEnv('APP_URL', 'https://portal.example.org');
    fetchMock = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ data: [] }) });
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it.each([ALERTS, `${ALERTS}/query`, 'analysis/zonal/cdf44fe5'])('passes on %s without the browser headers', async (path) => {
    const res = await callProxy(path, { query: { geostore_origin: 'rw' } });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url.toString()).toBe(`https://gfw.example.org/${path}?geostore_origin=rw`);
    expect(options).toEqual({ headers: { 'x-api-key': 'the-key', referer: 'https://portal.example.org' } });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'public, max-age=3600');
    expect(res.json).toHaveBeenCalledWith({ data: [] });
  });

  it.each([
    ['DELETE', ALERTS],
    ['POST', `${ALERTS}/query`],
    ['GET', 'datasets'],
    ['GET', 'dataset/umd_tree_cover_loss/latest'],
    ['GET', 'analysis/zonal/../../auth/apikeys']
  ])('refuses %s %s', async (method, path) => {
    const res = await callProxy(path, { method });

    expect(res.status).toHaveBeenCalledWith(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['cannot be reached', () => Promise.reject(new TypeError('fetch failed')), 'fetch failed'],
    ['answers with an error', () => Promise.resolve(new Response('No valid API Key', { status: 403 })), 'GFW HTTP 403: No valid API Key']
  ])('reports to Sentry and answers an uncached 502 when GFW %s', async (_, respond, message) => {
    fetchMock.mockImplementation(respond);

    const res = await callProxy(ALERTS);

    expect(res.status).toHaveBeenCalledWith(502);
    expect(res.setHeader).not.toHaveBeenCalled();
    expect(captureException).toHaveBeenCalledWith(expect.objectContaining({ message }), { extra: { path: ALERTS } });
  });
});
