import { describe, it, expect, beforeEach, vi } from 'vitest';

import API from '../api';

const response = ({ ok = true, status = 200, contentType, body }) => ({
  ok,
  status,
  statusText: ok ? 'OK' : 'Server Error',
  headers: { get: (name) => (name.toLowerCase() === 'content-type' ? contentType : null) },
  json: async () => JSON.parse(body)
});

const respond = (res) => { global.fetch = vi.fn(async () => res); };

describe('API response bodies', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('deserializes a JSON:API list', async () => {
    respond(response({
      contentType: 'application/vnd.api+json; charset=utf-8',
      body: JSON.stringify({ data: [{ id: '1', type: 'operators', attributes: { name: 'A' } }] })
    }));

    const { data } = await API.get('operators');

    expect(data).toEqual([expect.objectContaining({ id: '1', name: 'A' })]);
  });

  it('rejects a JSON success whose body is cut off, instead of resolving without data', async () => {
    respond(response({ contentType: 'application/vnd.api+json', body: '{"data":[{"id":"1","ty' }));

    await expect(API.get('operators')).rejects.toThrow();
  });

  it('still resolves an empty or non-JSON success, e.g. logout', async () => {
    respond(response({ contentType: 'text/html', body: '' }));
    await expect(API.delete('logout', { deserialize: false })).resolves.toEqual({ data: {}, response: {} });

    respond(response({ status: 204, contentType: 'application/json', body: '' }));
    await expect(API.delete('documents/1', { deserialize: false })).resolves.toEqual({ data: {}, response: {} });
  });

  it('keeps an error response an APIError, even with an unreadable body', async () => {
    respond(response({ ok: false, status: 500, contentType: 'application/json', body: '<html>' }));

    await expect(API.get('operators')).rejects.toMatchObject({ status: 500 });
  });
});
