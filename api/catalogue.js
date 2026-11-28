import { EditConflict, InputError, readCatalogue, storageConfigured, writeCatalogue } from '../server/catalogue.js';
import { json, ownerSession, sameOrigin } from '../server/owner.js';

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'PUT') return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET, PUT' });
    if (request.method === 'PUT') {
      if (!sameOrigin(request)) return json({ error: 'Request must come from this site.' }, 403);
      if (!ownerSession(request)) return json({ error: 'Sign in as the owner to publish changes.' }, 401);
    }
    if (!storageConfigured()) return request.method === 'GET'
      ? json({ state: null, version: null }) : json({ error: 'Store storage is unavailable.' }, 503);
    try {
      if (request.method === 'GET') return json(await readCatalogue());
      let payload;
      try { payload = await request.json(); }
      catch { return json({ error: 'The catalogue update could not be read.' }, 400); }
      return json(await writeCatalogue(payload?.state, payload?.version));
    } catch (error) {
      if (error instanceof InputError) return json({ error: error.message }, 400);
      if (error instanceof EditConflict) return json({ error: error.message }, 409);
      console.error('Catalogue storage error:', error.name);
      return json({ error: 'The catalogue is temporarily unavailable. Try again shortly.' }, 503);
    }
  },
};
