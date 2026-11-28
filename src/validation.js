export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function safeSocialURL(value) {
  if (!value) return '';
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; } catch { return ''; }
}
export function safeImageURL(value) {
  if (!value) return '';
  if (/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(value)) return value;
  return /^\/api\/image\?id=[a-f0-9]{64}$/.test(value) ? value : '';
}
function text(value, max, label) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error(`Enter a valid ${label} (up to ${max} characters).`);
}
export function validateProduct(p) {
  if (!p || !/^[a-zA-Z0-9_-]{1,80}$/.test(p.id)) throw new Error('Invalid product ID.');
  if (typeof p.visualType !== 'undefined' && (typeof p.visualType !== 'string' || !/^[a-z0-9-]{1,80}$/.test(p.visualType))) throw new Error('Invalid product artwork.');
  text(p.name,120,'product name'); text(p.category,80,'category'); text(p.description,1500,'description');
  if (!Number.isFinite(p.price) || p.price <= 0 || p.price > 1000000) throw new Error('Price must be between Rs. 0.01 and Rs. 1,000,000.');
  if (typeof p.available !== 'boolean' || typeof p.popular !== 'boolean') throw new Error('Invalid product availability.');
  if (p.customImage && !safeImageURL(p.customImage)) throw new Error('Invalid image URL.');
  return p;
}
export function validateSettings(s) {
  if (!s || !s.images || !s.socials || !Array.isArray(s.offers) || !s.policies) throw new Error('Invalid store settings.');
  text(s.heroHeading,200,'heading'); text(s.heroSubheading,1000,'subheading'); text(s.heroSlogan,200,'slogan');
  if (!/^[1-9]\d{8,14}$/.test(s.whatsappNumber)) throw new Error('Enter the WhatsApp number with country code, for example 94782083633.');
  if (typeof s.email !== 'string' || s.email.length > 254 || !/^[^\s@<>?#]+@[^\s@<>?#]+\.[^\s@<>?#]+$/.test(s.email)) throw new Error('Enter a valid business email.');
  for (const value of Object.values(s.socials)) if (value && !safeSocialURL(value)) throw new Error('Social links must be complete HTTPS URLs.');
  for (const value of Object.values(s.images)) if (value && !safeImageURL(value)) throw new Error('Invalid store image.');
  if (s.offers.length > 6) throw new Error('Too many offers.');
  for (const offer of s.offers) { text(offer.title,200,'offer title'); text(offer.badge,80,'offer badge'); text(offer.subtitle,1000,'offer description'); }
  for (const type of ['terms','privacy','delivery']) {
    if (!Array.isArray(s.policies[type]) || s.policies[type].some(item => typeof item !== 'string' || item.length > 2000)) throw new Error('Invalid policy.');
  }
  return s;
}
export function validateStore(state) {
  if (!Array.isArray(state?.products) || state.products.length > 100) throw new Error('Invalid catalogue.');
  state.products.forEach(validateProduct);
  if (new Set(state.products.map(p => p.id)).size !== state.products.length) throw new Error('Duplicate product IDs.');
  validateSettings(state.settings);
  return state;
}
export function normalizeCart(cart, products) {
  if (!Array.isArray(cart)) return [];
  const merged = new Map();
  for (const item of cart) {
    if (typeof item?.productId !== 'string' || !Number.isInteger(item.qty) || item.qty < 1) continue;
    if (products && !products.some(p => p.id === item.productId && p.available)) continue;
    merged.set(item.productId, Math.min(99,(merged.get(item.productId) || 0) + item.qty));
  }
  return [...merged].map(([productId,qty]) => ({productId,qty}));
}
export function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
