let owner = false;
let configured = false;
let version = null;
let onOwnerChange;

async function request(path, method = 'GET', body) {
  const response = await fetch(`/api/${path}`, {
    method, cache: 'no-store',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (response.status === 413) throw new Error('This update is too large. Try a smaller image.');
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Owner editing is unavailable on this host.');
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error || 'The store could not complete the request.');
    error.status = response.status;
    throw error;
  }
  return result;
}

export function friendlyError(error) {
  return error instanceof TypeError ? 'Could not reach the store. Check your connection and try again.'
    : error?.message || 'The update could not be saved. Please try again.';
}

export const cloud = {
  isOwner: () => owner,
  async initialize(callback) {
    onOwnerChange = callback;
    const status = await request('owner');
    configured = status.configured;
    owner = status.owner;
    onOwnerChange(owner);
    return configured;
  },
  async login(password) {
    const status = await request('owner', 'POST', { password });
    owner = status.owner;
    configured = true;
    onOwnerChange?.(owner);
  },
  async logout() {
    await request('owner', 'DELETE');
    owner = false;
    onOwnerChange?.(owner);
  },
  async load() {
    const result = await request('catalogue');
    version = result.version;
    return result.state;
  },
  async save(state) {
    if (!configured || !owner) throw new Error('Sign in as the owner to publish changes.');
    try {
      const result = await request('catalogue', 'PUT', { state, version });
      version = result.version;
      return result.state;
    } catch (error) {
      if (error.status === 401) { owner = false; onOwnerChange?.(owner); }
      throw error;
    }
  },
};
