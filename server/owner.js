import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const cookieName = 'numnum_owner';
const sessionSeconds = 8 * 60 * 60;
export function ownerConfigured() {
  const password = process.env.NUMNUM_OWNER_PASSWORD;
  return typeof password === 'string' && password.length >= 20 && password.length <= 512;
}

const digest = value => createHash('sha256').update(value).digest();
const sign = value => createHmac('sha256', process.env.NUMNUM_OWNER_PASSWORD).update(`numnum-owner-session:${value}`).digest();

export function validPassword(password) {
  return ownerConfigured() && typeof password === 'string' && password.length <= 512 &&
    timingSafeEqual(digest(password), digest(process.env.NUMNUM_OWNER_PASSWORD));
}

export function ownerSession(request) {
  if (!ownerConfigured()) return false;
  const cookie = request.headers.get('cookie')?.split(';').map(part => part.trim())
    .find(part => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  if (!cookie || !/^\d{10}\.[A-Za-z0-9_-]{24}\.[A-Za-z0-9_-]{43}$/.test(cookie)) return false;
  const [expiry, nonce, signature] = cookie.split('.');
  const now = Math.floor(Date.now() / 1000);
  if (+expiry <= now || +expiry > now + sessionSeconds) return false;
  return timingSafeEqual(sign(`${expiry}.${nonce}`), Buffer.from(signature, 'base64url'));
}

export function sessionCookie(request, clear = false) {
  const expiry = Math.floor(Date.now() / 1000) + sessionSeconds;
  const nonce = randomBytes(18).toString('base64url');
  const body = `${expiry}.${nonce}`;
  const value = clear ? '' : `${body}.${sign(body).toString('base64url')}`;
  const secure = new URL(request.url).protocol === 'https:' || process.env.VERCEL === '1';
  return `${cookieName}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${clear ? 0 : sessionSeconds}${secure ? '; Secure' : ''}`;
}

export const sameOrigin = request => request.headers.get('origin') === new URL(request.url).origin;
export function json(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}
