import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getGlobalDispatcher, setGlobalDispatcher, MockAgent } from 'undici';
import owner from '../api/owner.js';
import catalogue from '../api/catalogue.js';
import image from '../api/image.js';

const origin = 'https://example.test';
const password = 'qa-fixture-01';
const makeRequest = (path, method = 'GET', body, cookie, requestOrigin = origin) => new Request(`${origin}/api/${path}`, {
  method,
  headers: {
    Origin: requestOrigin,
    ...(cookie ? { Cookie: cookie } : {}),
    ...(body ? { 'Content-Type': 'application/json' } : {}),
  },
  body: body && JSON.stringify(body),
});

const state = {
  products: [{ id: 'pack', name: 'Test pack', category: 'Danut', price: 325, description: 'A test pack', available: true, popular: false, visualType: 'danut-4', customImage: '' }],
  settings: {
    heroHeading: 'Snacks', heroSubheading: 'Try our snacks', heroSlogan: 'Fresh packs', whatsappNumber: '94782083633', email: 'owner@example.test',
    socials: {}, images: {}, offers: [], policies: { terms: [], privacy: [], delivery: [] },
  },
};

test('owner signs in, publishes a photo and catalogue, and a separate visitor reads the update', async t => {
  const blobs = new Map();
  let revision = 0;
  const previousDispatcher = getGlobalDispatcher();
  const agent = new MockAgent();
  agent.disableNetConnect();
  setGlobalDispatcher(agent);
  t.after(async () => { setGlobalDispatcher(previousDispatcher); await agent.close(); });
  agent.get('https://test.private.blob.vercel-storage.com').intercept({ path: /.+/, method: 'GET' })
    .reply(({ path }) => {
      const record = blobs.get(new URL(path, origin).pathname.slice(1));
      return record ? { statusCode: 200, data: record.body, responseOptions: { headers: { etag: `W/${record.etag}`, 'content-type': record.type } } }
        : { statusCode: 404, data: '' };
    }).persist();
  agent.get('https://vercel.com').intercept({ path: /\/api\/blob\?url=/, method: 'GET' }).reply(({ path }) => {
    const pathname = new URL(path, origin).searchParams.get('url');
    const record = blobs.get(pathname);
    return record ? { statusCode: 200, data: { pathname, etag: record.etag } }
      : { statusCode: 404, data: { error: { code: 'not_found' } } };
  }).persist();
  agent.get('https://vercel.com').intercept({ path: /\/api\/blob\//, method: 'PUT' }).reply(({ path, headers, body }) => {
    assert.equal(headers['x-vercel-blob-access'], 'private');
    const pathname = new URL(path, origin).searchParams.get('pathname');
    const current = blobs.get(pathname);
    if ((headers['x-if-match'] && headers['x-if-match'] !== current?.etag) || (current && headers['x-allow-overwrite'] === '0')) {
      return { statusCode: 412, data: { error: { code: 'precondition_failed' } } };
    }
    const etag = `"blob-${++revision}"`;
    blobs.set(pathname, { body, etag, type: headers['x-content-type'] });
    return { statusCode: 200, data: { url: `https://test.private.blob.vercel-storage.com/${pathname}`, pathname, etag } };
  }).persist();
  const previousPassword = process.env.NUMNUM_OWNER_PASSWORD;
  const previousBlobToken = process.env.BLOB_READ_WRITE_TOKEN;
  process.env.NUMNUM_OWNER_PASSWORD = password;
  process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_test_only';
  t.after(() => {
    for (const [key, value] of [['NUMNUM_OWNER_PASSWORD', previousPassword], ['BLOB_READ_WRITE_TOKEN', previousBlobToken]]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  assert.equal((await owner.fetch(makeRequest('owner', 'POST', { password: 'wrong' }))).status, 401);
  assert.equal((await owner.fetch(makeRequest('owner', 'POST', { password }, null, 'https://other.example'))).status, 403);
  const login = await owner.fetch(makeRequest('owner', 'POST', { password }));
  assert.equal(login.status, 200);
  assert.match(login.headers.get('set-cookie'), /HttpOnly; SameSite=Strict; Max-Age=28800; Secure/);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  assert.deepEqual(await (await owner.fetch(makeRequest('owner', 'GET', null, cookie))).json(), { owner: true, configured: true, setup: 'ready' });
  assert.deepEqual(await (await catalogue.fetch(makeRequest('catalogue'))).json(), { state: null, version: null });

  const update = { state: structuredClone(state), version: null };
  update.state.products[0].customImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jQSsAAAAASUVORK5CYII=';
  assert.equal((await catalogue.fetch(makeRequest('catalogue', 'PUT', update))).status, 401);
  assert.equal((await catalogue.fetch(makeRequest('catalogue', 'PUT', update, cookie, 'https://other.example'))).status, 403);
  const saved = await catalogue.fetch(makeRequest('catalogue', 'PUT', update, cookie));
  assert.equal(saved.status, 200);
  const published = await saved.json();
  assert.deepEqual(await (await catalogue.fetch(makeRequest('catalogue'))).json(), published);
  assert.match(published.state.products[0].customImage, /^\/api\/image\?id=[a-f0-9]{64}$/);
  const photo = await image.fetch(new Request(origin + published.state.products[0].customImage));
  assert.equal(photo.status, 200);
  assert.equal(photo.headers.get('content-type'), 'image/png');
  assert.equal((await catalogue.fetch(makeRequest('catalogue', 'PUT', update, cookie))).status, 409);
  const competing = [400, 425].map(price => {
    const candidate = structuredClone(published);
    candidate.state.products[0].price = price;
    return catalogue.fetch(makeRequest('catalogue', 'PUT', candidate, cookie));
  });
  assert.deepEqual((await Promise.all(competing)).map(response => response.status).sort(), [200, 409]);
  const logout = await owner.fetch(makeRequest('owner', 'DELETE', null, cookie));
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
});
