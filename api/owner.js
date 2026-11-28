import { storageConfigured } from '../server/catalogue.js';
import { json, ownerConfigured, ownerSession, sameOrigin, sessionCookie, validPassword } from '../server/owner.js';

export default {
  async fetch(request) {
    const configured = ownerConfigured() && storageConfigured();
    if (request.method === 'GET') return json({ configured, owner: configured && ownerSession(request) });
    if (request.method !== 'POST' && request.method !== 'DELETE') return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET, POST, DELETE' });
    if (!sameOrigin(request)) return json({ error: 'Request must come from this site.' }, 403);
    if (request.method === 'DELETE') return json({ owner: false }, 200, { 'Set-Cookie': sessionCookie(request, true) });
    if (!configured) return json({ error: 'Owner editing is awaiting setup.' }, 503);
    let body;
    try { body = await request.json(); }
    catch { return json({ error: 'Enter your owner password.' }, 400); }
    if (!validPassword(body?.password)) return json({ error: 'The owner password is incorrect.' }, 401);
    return json({ owner: true }, 200, { 'Set-Cookie': sessionCookie(request) });
  },
};
