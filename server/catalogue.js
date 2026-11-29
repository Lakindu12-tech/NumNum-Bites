import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { validateStore } from '../src/validation.js';

const cataloguePath = 'catalogue/store.json';
const privateAccess = { access: 'private' };
export const storageConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
export const imagePath = id => `catalogue/images/${id}`;
export const imageIdPattern = /^[a-f0-9]{64}$/;
export const imageTypes = ['image/webp', 'image/png', 'image/jpeg'];
const catalogueVersion = contents => createHash('sha256').update(contents).digest('hex');

export async function readCatalogue() {
  const blob = await get(cataloguePath, { ...privateAccess, useCache: false });
  if (!blob) return { state: null, version: null };
  if (blob.statusCode !== 200) throw new Error('Catalogue read failed.');
  const contents = await new Response(blob.stream).text();
  const state = validateStore(JSON.parse(contents));
  // Correct the original campus offer on already-published catalogues too.
  const campusOffer = state.settings.offers.find(offer => offer.title === 'Free Wayamba Campus Delivery' &&
    offer.subtitle === 'Zero delivery fee for students & staff at Wayamba University.');
  if (campusOffer) {
    campusOffer.title = 'Ratmalana Campus Delivery';
    campusOffer.subtitle = 'Ask on WhatsApp about campus delivery and pickup in Ratmalana.';
  }
  return { state, version: catalogueVersion(contents) };
}

async function saveImage(value) {
  if (!value?.startsWith('data:')) return value || '';
  const comma = value.indexOf(',');
  const type = value.slice(5, value.indexOf(';'));
  const data = Buffer.from(value.slice(comma + 1), 'base64');
  if (data.length > 1_500_000) throw new InputError('Choose a smaller image and try again.');
  const formatMatches = type === 'image/webp' ? data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP'
    : type === 'image/png' ? data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
    : type === 'image/jpeg' && data.subarray(0, 3).toString('hex') === 'ffd8ff';
  if (!formatMatches) throw new InputError('The uploaded photo could not be read. Choose a JPG, PNG or WebP image.');
  const id = createHash('sha256').update(data).digest('hex');
  // Identical images share a URL. The bytes at that URL never change.
  await put(imagePath(id), data, { ...privateAccess, contentType: type, allowOverwrite: true });
  return `/api/image?id=${id}`;
}

export class InputError extends Error {}
export class EditConflict extends Error {}

export async function writeCatalogue(candidate, expectedVersion) {
  let state;
  try {
    validateStore(candidate);
    // Store only the public catalogue fields, including known keys within settings.
    const s = candidate.settings;
    const pick = (object, keys) => Object.fromEntries(keys.map(key => [key, object[key]]));
    state = {
      products: candidate.products.map(p => pick(p, ['id', 'name', 'category', 'price', 'description', 'visualType', 'customImage', 'available', 'popular'])),
      settings: {
        ...pick(s, ['heroHeading', 'heroSubheading', 'heroSlogan', 'whatsappNumber', 'displayPhone', 'email']),
        socials: pick(s.socials, ['instagram', 'facebook', 'youtube', 'tiktok']),
        images: pick(s.images, ['logo', 'hero', 'about']),
        offers: s.offers.map(o => pick(o, ['badge', 'title', 'subtitle'])),
        policies: pick(s.policies, ['terms', 'privacy', 'delivery']),
      },
    };
  } catch (error) {
    throw new InputError(error.message);
  }
  if (expectedVersion !== null && (typeof expectedVersion !== 'string' || expectedVersion.length > 160)) {
    throw new InputError('Refresh the catalogue and try again.');
  }
  // Read the write token from Blob metadata before reading the catalogue. The download
  // response can carry a weak ETag, which Blob rejects for conditional overwrites.
  let currentETag;
  try { currentETag = (await head(cataloguePath)).etag; }
  catch (error) { if (!(error instanceof BlobNotFoundError)) throw error; }
  const current = await readCatalogue();
  if (current.version !== expectedVersion) throw new EditConflict('The catalogue changed. Refresh it before saving again.');
  if (Boolean(currentETag) !== Boolean(current.version)) throw new EditConflict('The catalogue changed. Refresh it before saving again.');
  for (const product of state.products) product.customImage = await saveImage(product.customImage);
  for (const key of Object.keys(state.settings.images)) state.settings.images[key] = await saveImage(state.settings.images[key]);
  const json = JSON.stringify(state);
  if (Buffer.byteLength(json) > 700_000) throw new InputError('The catalogue is too large. Shorten product descriptions and try again.');
  try {
    await put(cataloguePath, json, {
      ...privateAccess, contentType: 'application/json',
      ...(currentETag ? { ifMatch: currentETag } : { allowOverwrite: false }),
    });
    return { state, version: catalogueVersion(json) };
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError || (!expectedVersion && (await readCatalogue()).version)) {
      throw new EditConflict('The catalogue changed. Refresh it before saving again.');
    }
    throw error;
  }
}
